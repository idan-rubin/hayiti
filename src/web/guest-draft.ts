import { type Trip, isRecord } from '../domain/core.ts';
import { GuestConflict, discardUnreadableGuest, guestKey, guestPersistence, readGuest, readGuestRecord, updateGuest } from './guest-storage.ts';
import type { LoadedGuestDraft } from './guest-storage.ts';
export { guestKey, readGuest, onGuestChange, UnreadableDraft, GuestConflict } from './guest-storage.ts';

const requestKey = 'hayiti-guest-merge-requested';
const mergeFragment = '#guest-merge=';

export function requestGuestMerge(requested: boolean, trips: Trip[] = []) {
  try {
    sessionStorage.removeItem(requestKey);
    if (requested && trips.length) {
      const token = crypto.randomUUID();
      sessionStorage.setItem(requestKey, JSON.stringify({ trips, token, journalId: null }));
      return mergeFragment + token;
    }
  } catch {}
  return '';
}

function readMergeRequest() {
  const saved: unknown = JSON.parse(sessionStorage.getItem(requestKey) ?? 'null');
  // Older tabs stored only the trips, so their intended destination is unknown.
  if (isRecord(saved) && Array.isArray(saved.trips) && (saved.journalId === null || typeof saved.journalId === 'string')) {
    return { trips: saved.trips, token: saved.token, journalId: saved.journalId };
  }
  return undefined;
}

export function takeGuestMergeRequest(): unknown[] | undefined {
  try {
    if (!location.hash.startsWith(mergeFragment)) return;
    const token = location.hash.slice(mergeFragment.length);
    try {
      const request = readMergeRequest();
      if (!token || request?.journalId !== null || request.token !== token) return;
      sessionStorage.removeItem(requestKey);
      return request.trips;
    } finally {
      history.replaceState(history.state, '', location.pathname + location.search);
    }
  } catch { return undefined; }
}

export function bindGuestMergeRequest(trips: unknown[] | undefined, journalId: string) {
  if (!trips) return;
  try {
    if (sessionStorage.getItem(requestKey) === null) sessionStorage.setItem(requestKey, JSON.stringify({ trips, journalId }));
  } catch {}
}

export function guestMergeRequested(trips: Trip[], journalId: string) {
  try {
    const request = readMergeRequest();
    return request?.journalId === journalId && JSON.stringify(request.trips) === JSON.stringify(trips);
  } catch { return false; }
}

export async function writeGuest(trips: Trip[], expectedVersion: string) {
  const saved = await updateGuest(record => {
    if (record.version !== expectedVersion) return { result: { conflict: true, draft: { version: record.version, trips: record.trips }, previous: record.trips } };
    const previous = record.trips;
    record.trips = trips;
    record.version = crypto.randomUUID();
    if (!trips.length) record.attempts = [];
    return { write: true, result: { conflict: false, draft: { version: record.version, trips }, previous } };
  });
  const persistence = guestPersistence();
  const draft: LoadedGuestDraft = { ...saved.draft, ...(persistence !== 'shared' ? { persistence } : {}) };
  if (saved.conflict) throw new GuestConflict(draft);
  try {
    const request = readMergeRequest();
    if (request && JSON.stringify(request.trips) === JSON.stringify(saved.previous)) {
      sessionStorage.setItem(requestKey, JSON.stringify({ ...request, trips }));
    }
  } catch {}
  return draft;
}

export async function discardGuest() {
  await discardUnreadableGuest();
  requestGuestMerge(false);
}

export async function retireGuest(uploaded: Trip[]) {
  const sent = new Set(uploaded.map(trip => JSON.stringify(trip)));
  await updateGuest(record => {
    const trips = record.trips.filter(trip => !sent.has(JSON.stringify(trip)));
    if (trips.length === record.trips.length) return { result: undefined };
    record.trips = trips;
    record.version = crypto.randomUUID();
    if (!trips.length) record.attempts = [];
    return { write: true, result: undefined };
  });
}

export function hasLegacyGuestTrips(source: 'local' | 'tab'): boolean {
  try {
    const raw = (source === 'local' ? localStorage : sessionStorage).getItem(guestKey);
    if (raw === null) return false;
    const value: unknown = JSON.parse(raw);
    return isRecord(value) && Array.isArray(value.trips) && value.trips.length > 0;
  } catch { return false; }
}

export async function checkGuestBackup() {
  await readGuest();
}

async function fingerprint(trip: Trip) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(trip)));
  return Array.from(new Uint8Array(bytes, 0, 12), byte => byte.toString(16).padStart(2, '0')).join('');
}

interface Attempt { guestId: string; targetId: string; before: string; sent: string }

export async function prepareGuestMerge(account: Trip[], guest: Trip[], copyTitle: (title: string) => string, journalId: string) {
  const changed: Trip[] = [];
  let copies = 0;
  if (!guest.length) return { changed, copies };
  const approved = guest.map(trip => JSON.stringify(trip));
  const stillApproved = (trips: Trip[]) => {
    const current = new Set(trips.map(trip => JSON.stringify(trip)));
    return approved.every(trip => current.has(trip));
  };
  const stored = await readGuestRecord();
  // Consent covers the trips shown, not a later trip another tab added to the browser.
  if (!stillApproved(stored.trips)) throw new GuestConflict(stored);
  const previous = stored.attempts;
  if (!Array.isArray(previous)) throw Error('השמירה נכשלה');
  // Unscoped fingerprints from older clients cannot identify a destination journal.
  const prefix = journalId + '.';
  const inJournal = (attempt: unknown): attempt is Record<string, unknown> =>
    isRecord(attempt) && typeof attempt.sent === 'string' && attempt.sent.startsWith(prefix);
  const journalFingerprint = async (trip: Trip) => prefix + await fingerprint(trip);
  const attempts: Attempt[] = [];
  for (const draft of guest) {
    let next = draft;
    const existing = account.find(trip => trip.id === draft.id);
    let replace: Trip | undefined;
    for (const attempt of previous) {
      if (!inJournal(attempt) || attempt.guestId !== draft.id) continue;
      const target = account.find(trip => trip.id === attempt.targetId);
      if (!target) continue;
      const hash = await journalFingerprint(target);
      // Only update the version previously submitted or its unchanged predecessor.
      if (hash === attempt.sent || hash === attempt.before) {
        replace = target;
        break;
      }
    }
    if (replace && replace.id !== draft.id) next = { ...draft, id: replace.id, title: copyTitle(draft.title) };
    if (!replace && existing) {
      if (JSON.stringify(existing) === JSON.stringify(draft)) continue;
      next = { ...draft, id: 'guest-' + await fingerprint(draft), title: copyTitle(draft.title) };
      if (account.some(trip => trip.id === next.id)) continue;
    }
    const sent = await journalFingerprint(next);
    const before = replace ? await journalFingerprint(replace) : '';
    attempts.push({ guestId: draft.id, targetId: next.id, before, sent });
    if (sent === before) continue;
    if (replace) account[account.indexOf(replace)] = next;
    else account.push(next);
    changed.push(next);
    if (next.id !== draft.id) copies++;
  }
  // Save small fingerprints before POST so a dropped reply or reload can be reconciled.
  if (changed.length) {
    const conflict = await updateGuest(record => {
      if (!stillApproved(record.trips)) return { result: { version: record.version, trips: record.trips } };
      if (!Array.isArray(record.attempts)) throw Error('השמירה נכשלה');
      const approvedIds = new Set(guest.map(trip => trip.id));
      record.attempts = [
        ...record.attempts.filter(item => !inJournal(item) || !approvedIds.has(String(item.guestId))),
        ...attempts
      ];
      return { write: true, result: null };
    });
    if (conflict) throw new GuestConflict(conflict);
  }
  return { changed, copies };
}
