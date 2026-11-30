import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanTrip } from '../src/domain/core.ts';
import { readGuest, readGuestRecord, updateGuest } from '../src/web/guest-storage.ts';
import { bindGuestMergeRequest, guestMergeRequested, prepareGuestMerge, requestGuestMerge, takeGuestMergeRequest, writeGuest } from '../src/web/guest-draft.ts';
import { JournalSession } from '../src/web/journal-session.ts';
import { journalStorage } from '../src/web/journal-storage.ts';

await test('missing browser storage permits an isolated memory draft without replacing a saved legacy journal', async () => {
  const keys = ['indexedDB', 'localStorage', 'sessionStorage'] as const;
  const original = keys.map(key => Object.getOwnPropertyDescriptor(globalThis, key));
  const legacy = JSON.stringify({ trips: [{ id: 'old', title: 'Saved legacy trip', start: '2026-06-14', end: '2026-06-14', stops: [] }] });
  let writes = 0;
  Object.defineProperties(globalThis, {
    indexedDB: { configurable: true, value: undefined },
    localStorage: { configurable: true, value: {
      getItem: (key: string) => key === 'hayiti-unsigned-journal' ? legacy : null,
      setItem: () => { writes++; }, removeItem: () => { writes++; }
    } },
    sessionStorage: { configurable: true, get: () => { throw new DOMException('Storage blocked', 'SecurityError'); } }
  });
  try {
    const draft = await readGuest();
    assert.equal(draft.persistence, 'memory');
    assert.deepEqual(draft.trips, []);
    const trip = cleanTrip({ id: 'temporary', title: 'Temporary trip', start: '2026-06-14', end: '2026-06-14', stops: [] });
    await writeGuest([trip], draft.version);
    assert.deepEqual((await readGuest()).trips, [trip]);
    const account: typeof trip[] = [];
    await prepareGuestMerge(account, [trip], title => title, 'test-journal');
    assert.deepEqual(account, [trip]);
    assert.ok(Array.isArray((await readGuestRecord()).attempts));
    assert.equal(writes, 0);
    assert.equal(localStorage.getItem('hayiti-unsigned-journal'), legacy);
  } finally {
    for (const [index, key] of keys.entries()) {
      const descriptor = original[index];
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else Reflect.deleteProperty(globalThis, key);
    }
  }
});

await test('guest merge retries update only the destination that recorded the attempt', async () => {
  const original = cleanTrip({ id: 'route', title: 'Original itinerary', start: '2026-06-14', end: '2026-06-14', stops: [] });
  const copyTitle = (title: string) => title + ' (copy)';
  const stored = await writeGuest([original], (await readGuest()).version);
  const first: typeof original[] = [];
  await prepareGuestMerge(first, [original], copyTitle, 'first-journal');
  const edited = { ...original, title: 'Revised itinerary' };
  await writeGuest([edited], stored.version);

  const fresh = [original];
  await prepareGuestMerge(fresh, [edited], copyTitle, 'second-journal');
  assert.deepEqual(fresh.map(trip => trip.title), ['Original itinerary', 'Revised itinerary (copy)']);
  await prepareGuestMerge(first, [edited], copyTitle, 'first-journal');
  assert.deepEqual(first, [edited]);
  assert.deepEqual(await prepareGuestMerge(first, [edited], copyTitle, 'first-journal'), { changed: [], copies: 0 });

  // An attempt from a client that predated journal IDs cannot authorize an in-place replacement.
  const { attempts } = await readGuestRecord();
  assert.ok(Array.isArray(attempts));
  const previous = attempts.find(item => item.sent.startsWith('first-journal.'));
  const { guestId, targetId, before, sent } = previous;
  await updateGuest(record => {
    record.attempts = [{ guestId, targetId, before: before.split('.').pop(), sent: sent.split('.').pop() }];
    return { write: true, result: null };
  });
  const historical = [original];
  await prepareGuestMerge(historical, [edited], copyTitle, 'first-journal');
  assert.deepEqual(historical.map(trip => trip.title), ['Original itinerary', 'Revised itinerary (copy)']);
});

await test('an explicit sign-in request follows edits in the same journal and ignores older unbound consent', async t => {
  const storage = new Map<string, string>();
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true, value: { setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key), getItem: (key: string) => storage.get(key) ?? null }
  });
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'sessionStorage', descriptor);
    else Reflect.deleteProperty(globalThis, 'sessionStorage');
  });
  const page = new URL('https://journal.example/journal.html');
  const originalHistory = Object.getOwnPropertyDescriptor(globalThis, 'history');
  const originalLocation = Object.getOwnPropertyDescriptor(globalThis, 'location');
  Object.defineProperties(globalThis, {
    location: { configurable: true, value: page },
    history: { configurable: true, value: { replaceState: () => { page.hash = ''; } } }
  });
  t.after(() => {
    for (const [key, original] of [['history', originalHistory], ['location', originalLocation]] as const) {
      if (original) Object.defineProperty(globalThis, key, original);
      else Reflect.deleteProperty(globalThis, key);
    }
  });
  const initial = cleanTrip({ id: 'day-trip', title: 'Initial itinerary', start: '2026-06-14', end: '2026-06-14', stops: [] });
  const draft = await writeGuest([initial], (await readGuest()).version);
  sessionStorage.setItem('hayiti-guest-merge-requested', JSON.stringify(draft.trips));
  const bindReturn = (journalId: string) => bindGuestMergeRequest(takeGuestMergeRequest(), journalId);
  bindReturn('first-journal');
  assert.equal(guestMergeRequested(draft.trips, 'first-journal'), false);
  const returned = requestGuestMerge(true, draft.trips);
  bindReturn('unrelated-journal');
  assert.equal(guestMergeRequested(draft.trips, 'unrelated-journal'), false);
  page.hash = returned;
  const session = new JournalSession({ ...journalStorage,
    readAccount: async () => ({ trips: [], rev: 'r1', journalId: 'first-journal' }),
    readGuest: async () => { throw Error('Device storage is unavailable'); }
  });
  assert.equal((await session.load(false, title => title, async () => true)).kind, 'draft-unavailable');
  bindReturn('second-journal');
  assert.equal(guestMergeRequested(draft.trips, 'second-journal'), false);
  assert.equal(guestMergeRequested(draft.trips, 'first-journal'), true);
  const edited = [{ ...initial, title: 'Updated itinerary' }];
  await writeGuest(edited, draft.version);
  assert.equal(guestMergeRequested(edited, 'second-journal'), false);
  assert.equal(guestMergeRequested(edited, 'first-journal'), true);
  page.hash = requestGuestMerge(true, edited);
  t.mock.method(sessionStorage, 'getItem', () => { throw new Error('Storage unavailable'); }, { times: 1 });
  bindReturn('first-journal');
  bindReturn('second-journal');
  assert.equal(guestMergeRequested(edited, 'second-journal'), false);
});
