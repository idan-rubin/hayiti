import { cleanTrip, type Trip } from '../domain/core.ts';
import { bindGuestMergeRequest, GuestConflict, prepareGuestMerge, takeGuestMergeRequest, UnreadableDraft } from './guest-draft.ts';
import type { LoadedGuestDraft as GuestDraft } from './guest-storage.ts';
import { journalStorage, SaveRejected, type AccountJournal } from './journal-storage.ts';
import { PortableConflict, PortableRecordMissing, type LoadedPortableDraft } from './portable-storage.ts';
import { JournalSchemaError } from '../domain/journal-schema.ts';

type Mode = 'initial' | 'snapshot' | 'portable-recovery' | 'portable' | 'memory' | 'guest' | 'account';
type LoadResult =
  | { kind: 'portable-missing' | 'portable' | 'guest' | 'signed-out' | 'account' | 'unchanged' | 'merge-conflict' | 'merge-not-sent' | 'unconfirmed' | 'draft-left-out' | 'account-unreadable-draft' }
  | { kind: 'merged'; trips: number; copies: number }
  | { kind: 'refused' | 'unreadable-draft' | 'draft-unavailable' | 'guest-unavailable'; reason: string };
type EditResult = 'saved' | 'saved-after-refresh' | 'ignored' | 'loading' | 'superseded' | 'conflict' | 'storage-error';

class LocalSaveFailed extends Error {}

export function localToday() {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}

export class JournalSession {
  trips: Trip[] = [];
  recoveredTripIds?: ReadonlySet<string>;
  day = localToday();
  mode: Mode = 'initial';
  onJournalChange?: () => void;
  guestPersistence: 'shared' | 'tab' | 'memory' = 'shared';
  private selectedId?: string;
  private accountId = '';
  private rev = '';
  private epoch = 0;
  private savingEpoch: number | null = null;
  // The guest draft as this tab last read or wrote it, and how many times it took over another tab's version.
  private draftSeen = '';
  private adopted = 0;
  private loading: Promise<LoadResult> | null = null;
  private readonly storage: typeof journalStorage;

  constructor(storage = journalStorage) {
    this.storage = storage;
  }

  /** Identifies the stored journal version this tab last read or wrote. */
  get revision() {
    return this.rev + '/' + this.adopted;
  }

  get journalId() {
    return this.accountId || null;
  }

  get trip() {
    return this.trips.find(trip => trip.id === this.selectedId) ?? null;
  }

  select(trip: Trip | null | undefined, day?: string) {
    this.selectedId = trip?.id;
    this.day = trip && day && day >= trip.start && day <= trip.end ? day : trip?.start ?? localToday();
  }

  private replace(mode: Mode, trips: Trip[], rev = '', preferredId = this.selectedId, accountId = '') {
    const changedJournal = this.accountId !== accountId;
    this.epoch++;
    this.mode = mode;
    this.accountId = accountId;
    this.trips = trips;
    this.rev = rev;
    this.select(trips.find(trip => trip.id === preferredId) ?? trips[0], this.day);
    if (changedJournal) this.onJournalChange?.();
  }

  private takeAccount(account: AccountJournal, preferredId = this.selectedId) {
    this.replace('account', account.trips, account.rev, preferredId, account.journalId);
  }

  /** Adopt another tab's draft and change the revision so open forms detect the conflict. */
  async adoptGuestDraft() {
    if (this.mode !== 'guest' || this.savingEpoch !== null) return false;
    const epoch = this.epoch, seen = this.draftSeen;
    const draft = await this.storage.readGuest();
    if (this.mode !== 'guest' || this.savingEpoch !== null || epoch !== this.epoch || seen !== this.draftSeen || draft.version === this.draftSeen) return false;
    this.takeDraft(draft);
    return true;
  }

  private takeDraft(draft: GuestDraft) {
    this.replace('guest', draft.trips);
    this.draftSeen = draft.version;
    this.guestPersistence = draft.persistence ?? 'shared';
    this.adopted++;
  }

  private takePortable(draft: LoadedPortableDraft) {
    this.replace('portable', draft.trips, draft.version);
    this.recoveredTripIds = draft.recoveredTripIds;
  }

  showSnapshot(trip: Trip | null) {
    this.replace('snapshot', trip ? [trip] : []);
    this.select(trip);
  }

  /**
   * A draft in this browser may have been made by someone other than the person now signed in,
   * so `approveMerge` decides whether it joins the account.
   */
  async load(portable: boolean, copyTitle: (title: string) => string, approveMerge: (draft: Trip[], journalId: string) => Promise<boolean>, afterConflict = false): Promise<LoadResult> {
    const revision = this.rev;
    // A read started before the rejected write can still return its old revision.
    if (afterConflict && this.loading) await this.loading.catch(() => {});
    this.loading ??= this.read(portable, copyTitle, approveMerge).catch((error): LoadResult => {
      if (portable && error instanceof PortableRecordMissing) {
        this.replace('portable-recovery', this.trips, this.rev);
        return { kind: 'portable-missing' };
      }
      if (!(error instanceof UnreadableDraft)) throw error;
      this.replace('initial', []);
      return { kind: 'unreadable-draft', reason: error.message };
    }).finally(() => { this.loading = null; });
    const result = await this.loading;
    if (afterConflict && result.kind === 'account' && this.rev === revision) return { kind: 'unchanged' };
    return result;
  }

  private async read(portable: boolean, copyTitle: (title: string) => string, approveMerge: (draft: Trip[], journalId: string) => Promise<boolean>): Promise<LoadResult> {
    if (portable) {
      if (this.savingEpoch !== null && this.mode === 'portable-recovery') return { kind: 'unchanged' };
      if (this.mode !== 'memory') {
        const draft = await this.storage.readPortable();
        if (draft) this.takePortable(draft);
        else this.mode = 'memory';
      }
      return { kind: 'portable' };
    }
    const revisionAtRequest = this.rev;
    // Only this first account read may identify the destination chosen at sign-in.
    const signInDraft = takeGuestMergeRequest();
    const account = await this.storage.readAccount();
    if (!account) {
      const expired = this.mode === 'account';
      if (expired) this.replace('guest', []);
      let draft: GuestDraft;
      try { draft = await this.storage.readGuest(); }
      catch (error) {
        if (error instanceof UnreadableDraft) throw error;
        this.replace('initial', []);
        return { kind: 'guest-unavailable', reason: error instanceof Error ? error.message : String(error) };
      }
      if (this.mode !== 'guest' || draft.version !== this.draftSeen) this.takeDraft(draft);
      return { kind: expired && !this.trips.length ? 'signed-out' : 'guest' };
    }

    bindGuestMergeRequest(signInDraft, account.journalId);
    if (this.mode === 'account' && this.accountId !== account.journalId) {
      // Show the verified destination before consulting device storage or asking for consent.
      // Merge preparation mutates its snapshot, so keep that separate from the displayed trips.
      this.takeAccount(structuredClone(account));
    } else if (this.mode === 'account' && (this.rev !== revisionAtRequest || (this.savingEpoch === this.epoch && account.rev === this.rev))) {
      return { kind: 'unchanged' };
    }
    const revisionAtRead = this.rev;
    const epochAtRead = this.epoch;
    const superseded = () => this.mode === 'account' && (this.rev !== revisionAtRead || this.epoch !== epochAtRead || (this.savingEpoch === this.epoch && account.rev === this.rev));
    let guest: Trip[];
    try {
      const draft = await this.storage.readGuest();
      if (superseded()) return { kind: 'unchanged' };
      guest = draft.trips;
      this.draftSeen = draft.version;
      this.guestPersistence = draft.persistence ?? 'shared';
    }
    catch (error) {
      if (superseded()) return { kind: 'unchanged' };
      this.takeAccount(account);
      if (error instanceof UnreadableDraft) return { kind: 'account-unreadable-draft' };
      return { kind: 'draft-unavailable', reason: error instanceof Error ? error.message : String(error) };
    }
    const approved = !guest.length || await approveMerge(guest, account.journalId);
    if (superseded()) return { kind: 'unchanged' };
    if (!approved) {
      // The draft stays in the browser, untouched, and out of this account.
      this.takeAccount(account);
      return { kind: 'draft-left-out' };
    }
    let started: Trip[] | undefined;
    let copies: number;
    try {
      ({ changed: started, copies } = await prepareGuestMerge(account.trips, guest, copyTitle, account.journalId));
      if (superseded()) return { kind: 'unchanged' };
      if (started.length) account.rev = await this.storage.writeAccount(account);
    } catch (error) {
      if (superseded()) return { kind: 'unchanged' };
      if (error instanceof GuestConflict) {
        this.takeDraft(error.draft);
        return { kind: 'merge-conflict' };
      }
      if (this.mode !== 'guest' || !this.trip) this.replace('guest', guest);
      if (!started) return { kind: 'merge-not-sent' };
      if (!(error instanceof SaveRejected) || error.status >= 500) return { kind: 'unconfirmed' };
      if (error.status === 409) return { kind: 'merge-conflict' };
      return { kind: 'refused', reason: error.message };
    }
    if (superseded()) return { kind: 'unchanged' };
    const preferred = started.find(trip => trip.id === this.selectedId) ?? started[0];
    this.takeAccount(account, preferred?.id);
    try {
      // Only the trips that were shown and uploaded leave the browser.
      if (guest.length) await this.storage.retireGuest(guest);
    } catch { /* An already-merged draft is safe to reconcile on the next load. */ }
    return started.length ? { kind: 'merged', trips: started.length, copies } : { kind: 'account' };
  }

  async change(edit: () => void): Promise<EditResult> {
    if (this.savingEpoch !== null || this.mode === 'snapshot') return 'ignored';
    if ((this.loading && this.mode !== 'account') || this.mode === 'initial') return 'loading';
    this.savingEpoch = this.epoch;
    try {
      return await this.apply(edit);
    } finally {
      this.savingEpoch = null;
    }
  }

  private async apply(edit: () => void): Promise<EditResult> {
    const epoch = this.epoch;
    const previous = structuredClone(this.trips);
    const previousId = this.selectedId;
    const previousDay = this.day;
    try {
      edit();
      this.trips = this.trips.map(cleanTrip);
      if (this.mode === 'account') {
        const rev = await this.storage.writeAccount({ trips: this.trips, rev: this.rev, journalId: this.accountId });
        if (epoch === this.epoch) this.rev = rev;
      } else if (this.mode === 'guest' || this.mode === 'portable' || this.mode === 'portable-recovery') {
        try {
          if (this.mode === 'guest') {
            const saved = await this.storage.writeGuest(this.trips, this.draftSeen);
            this.draftSeen = saved.version;
            this.guestPersistence = saved.persistence ?? 'shared';
          } else if (this.mode === 'portable-recovery') {
            const saved = await this.storage.recoverPortable(this.trips);
            if (epoch !== this.epoch) return 'saved-after-refresh';
            this.takePortable(saved);
            return 'saved';
          } else {
            const saved = await this.storage.writePortable(this.trips, this.rev);
            if (epoch === this.epoch) {
              this.rev = saved.version;
              this.recoveredTripIds = saved.recoveredTripIds;
            }
          }
        } catch (error) {
          if (error instanceof GuestConflict || error instanceof PortableConflict || error instanceof PortableRecordMissing || error instanceof JournalSchemaError) throw error;
          throw new LocalSaveFailed();
        }
      }
      if (epoch !== this.epoch) return 'saved-after-refresh';
      this.select(this.trip ?? this.trips[0], this.day);
      return 'saved';
    } catch (error) {
      if (epoch !== this.epoch) return 'superseded';
      if (error instanceof GuestConflict) {
        this.takeDraft(error.draft);
        return 'conflict';
      }
      if (error instanceof PortableConflict) {
        this.takePortable(error.draft);
        return 'conflict';
      }
      this.trips = previous;
      this.select(previous.find(trip => trip.id === previousId), previousDay);
      if (error instanceof PortableRecordMissing) return 'conflict';
      if (error instanceof LocalSaveFailed) return 'storage-error';
      if (error instanceof SaveRejected && error.status === 409) return 'conflict';
      throw error;
    }
  }
}
