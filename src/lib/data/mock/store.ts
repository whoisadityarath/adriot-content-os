import { createStore } from 'zustand/vanilla';
import { createJSONStorage, persist } from 'zustand/middleware';
import { buildSeed, type MockDb } from '@/mocks';
import { emitDataChange } from '../events';

interface StoreState {
  db: MockDb;
}

const STORAGE_KEY = 'adriot-content-os:db';
const STORAGE_VERSION = 2;

function createDbStore() {
  return createStore<StoreState>()(
    persist(() => ({ db: buildSeed() }), {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => localStorage),
      // Any schema change: bump STORAGE_VERSION and the demo data is re-seeded.
      migrate: () => ({ db: buildSeed() }),
    }),
  );
}

let store: ReturnType<typeof createDbStore> | undefined;

/** Created lazily so nothing touches localStorage during server rendering. */
function getStore() {
  if (!store) store = createDbStore();
  return store;
}

export function readDb(): MockDb {
  return getStore().getState().db;
}

/** Apply a change to a copy of the db, save it and notify listeners. */
export function mutateDb<T>(fn: (db: MockDb) => T): T {
  const db = structuredClone(readDb());
  const result = fn(db);
  getStore().setState({ db });
  emitDataChange();
  return result;
}

export function resetDb() {
  getStore().setState({ db: buildSeed() });
  emitDataChange();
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
