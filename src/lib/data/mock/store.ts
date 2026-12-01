import { createStore } from 'zustand/vanilla';
import { createJSONStorage, persist } from 'zustand/middleware';
import { buildSeed, type MockDb, type WorkspaceMeta } from '@/mocks';
import { buildBlankDb } from '@/mocks/blank';
import { emitDataChange } from '../events';
import { activeWorkspace } from './session';

interface StoreState {
  db: MockDb;
}

const STORAGE_VERSION = 3;

/** The demo workspace keeps the original key so existing demo edits survive. */
function storageKey(id: string) {
  return id === 'adriot' ? 'adriot-content-os:db' : `adriot-content-os:db:${id}`;
}

function seedFor(meta: WorkspaceMeta): MockDb {
  return meta.kind === 'demo' ? buildSeed() : buildBlankDb(meta);
}

function createDbStore(meta: WorkspaceMeta) {
  return createStore<StoreState>()(
    persist(() => ({ db: seedFor(meta) }), {
      name: storageKey(meta.id),
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => localStorage),
      // Any schema change: bump STORAGE_VERSION and the data is re-seeded.
      migrate: () => ({ db: seedFor(meta) }),
    }),
  );
}

// One store per workspace, created lazily so nothing touches localStorage during server rendering.
const stores = new Map<string, ReturnType<typeof createDbStore>>();

function getStore() {
  const ws = activeWorkspace();
  let store = stores.get(ws.id);
  if (!store) {
    store = createDbStore({ id: ws.id, name: ws.name, kind: ws.kind });
    stores.set(ws.id, store);
  }
  return store;
}

/** The active workspace's database. */
export function readDb(): MockDb {
  return getStore().getState().db;
}

/** Apply a change to a copy of the active workspace's db, save it and notify listeners. */
export function mutateDb<T>(fn: (db: MockDb) => T): T {
  const db = structuredClone(readDb());
  const result = fn(db);
  getStore().setState({ db });
  emitDataChange();
  return result;
}

/** Restores the active workspace: demo data for the demo, empty for the others. */
export function resetDb() {
  const ws = activeWorkspace();
  getStore().setState({ db: seedFor({ id: ws.id, name: ws.name, kind: ws.kind }) });
  emitDataChange();
}

/** Removes a workspace's stored data (used when a workspace is deleted). */
export function dropWorkspaceDb(id: string) {
  stores.delete(id);
  if (typeof window !== 'undefined') localStorage.removeItem(storageKey(id));
}

// ---- Simulated network behaviour ----
let latency: [number, number] = [150, 400];

export function setLatency(min: number, max = min) {
  latency = [min, max];
}

export function delay(): Promise<void> {
  const [min, max] = latency;
  if (max <= 0) return Promise.resolve();
  const ms = min + Math.random() * (max - min);
  return new Promise((r) => setTimeout(r, ms));
}

/** Delay, then fail if "Simulate errors" is on in Settings. Used by reads. */
export async function readDelay(): Promise<MockDb> {
  await delay();
  const db = readDb();
  if (db.settings.simulateErrors) throw new Error('Simulated error: the data source did not respond.');
  return db;
}

export const clone = <T>(v: T): T => structuredClone(v);
