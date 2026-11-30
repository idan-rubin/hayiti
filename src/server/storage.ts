import { cleanTrip, isRecord, journalCharacterLimit, type Journal } from '../domain/core.ts';
import { journalSchemaVersion, requireJournalSchema } from '../domain/journal-schema.ts';
export interface ObjectInfo {
  key: string;
  etag: string;
  customMetadata?: Record<string, string>;
}
export interface StoredObject extends ObjectInfo {
  text(): Promise<string>;
}
export interface WriteOptions {
  onlyIf?: {
    etagMatches: string;
  } | {
    etagDoesNotMatch: '*';
  };
  customMetadata?: Record<string, string>;
}
export interface Bucket {
  get(key: string): Promise<StoredObject | null>;
  head(key: string): Promise<ObjectInfo | null>;
  put(key: string, body: string, options?: WriteOptions): Promise<ObjectInfo | null>;
  list(options: {
    prefix: string;
    include: ['customMetadata'];
    cursor?: string;
  }): Promise<{
    objects: ObjectInfo[];
    truncated: boolean;
    cursor?: string;
  }>;
}
export interface Bindings {
  BUCKET: Bucket;
  PUBLISHER_ORIGIN: string;
  RELAY_ORIGIN?: string;
  HAYITI_SHARE_RELAY?: string;
}
const journalKey = (owner: string) => 'journal/' + encodeURIComponent(owner);
async function journalDigest(parts: (string | null)[]) {
  const input = new TextEncoder().encode(JSON.stringify(parts));
  const digest = await crypto.subtle.digest('SHA-256', input);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}
export function journalId(owner: string) {
  return journalDigest([owner]);
}
// Even an unsaved journal needs a revision that belongs to the account that read it.
async function journalRevision(owner: string, object: ObjectInfo | null) {
  return 'v1.' + await journalDigest([owner, object?.etag ?? null]);
}
async function readStoredTrips(object: StoredObject): Promise<unknown[]> {
  const stored: unknown = JSON.parse(await object.text());
  if (!isRecord(stored)) throw Error('Invalid journal');
  requireJournalSchema(stored.schemaVersion, true);
  if (!Array.isArray(stored.trips)) throw Error('Invalid journal');
  return stored.trips;
}
export async function loadState(bucket: Bucket, owner: string): Promise<Journal> {
  const object = await bucket.get(journalKey(owner));
  return {
    trips: object ? (await readStoredTrips(object)).map(cleanTrip) : [],
    rev: await journalRevision(owner, object)
  };
}
export async function storeState(bucket: Bucket, owner: string, trips: unknown, rev: unknown): Promise<string> {
  if (typeof rev !== 'string' || !Array.isArray(trips) || trips.length > 60) throw Error('Invalid journal');
  const existing = await bucket.get(journalKey(owner));
  if (existing) await readStoredTrips(existing);
  if (rev !== await journalRevision(owner, existing)) throw Error('CONFLICT');
  const clean = trips.map(cleanTrip);
  if (new Set(clean.map(t => t.id)).size !== clean.length) throw Error('טיול כפול');
  const body = JSON.stringify({
    schemaVersion: journalSchemaVersion,
    trips: clean
  });
  if (body.length > journalCharacterLimit) throw Error('היומן גדול מדי');
  const object = await bucket.put(journalKey(owner), body, {
    onlyIf: existing ? {
      etagMatches: existing.etag
    } : {
      etagDoesNotMatch: '*'
    }
  });
  if (!object) throw Error('CONFLICT');
  return journalRevision(owner, object);
}
