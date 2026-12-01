// Mock accounts, sign-in session and the list of workspaces.
// Front-end phase only: everything lives in this browser's localStorage.
// Passwords are stored as SHA-256 hashes, never as text, but this is NOT real
// security. Real accounts arrive with the backend (Supabase Auth).
import { createStore } from 'zustand/vanilla';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Workspace } from '@/types';
import { DEMO_WORKSPACE } from '@/mocks';

export interface StoredAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

interface SessionState {
  accounts: StoredAccount[];
  currentUserId?: string;
  workspaces: Workspace[];
  activeWorkspaceId?: string;
}

/** The demo account shown on the sign-in page. */
export const DEMO_ACCOUNT = { name: 'Aditya', email: 'aditya@adriot.demo', password: 'adriot-demo' };
// SHA-256 of DEMO_ACCOUNT.password, so the seed needs no async work.
const DEMO_HASH = 'dad7f484ecbccc043d077bea1a688cfa9262e883cd98264c3da2ab2d4ed200a7';

const STORAGE_KEY = 'adriot-content-os:session';

function initialState(): SessionState {
  return {
    accounts: [{ id: 'aditya', name: DEMO_ACCOUNT.name, email: DEMO_ACCOUNT.email, passwordHash: DEMO_HASH, createdAt: new Date().toISOString() }],
    workspaces: [{ ...DEMO_WORKSPACE, createdBy: 'aditya', createdAt: new Date().toISOString(), description: 'Personal brand: logging everything I try in my 20s.' }],
  };
}

function createSessionStore() {
  const storage = typeof window === 'undefined' ? undefined : createJSONStorage<SessionState>(() => window.localStorage);
  return createStore<SessionState>()(
    persist(() => initialState(), { name: STORAGE_KEY, version: 1, ...(storage ? { storage } : {}) }),
  );
}

let store: ReturnType<typeof createSessionStore> | undefined;

function getSession() {
  if (!store) store = createSessionStore();
  return store;
}

export function readSession(): SessionState {
  return getSession().getState();
}

export function writeSession(patch: Partial<SessionState> | ((s: SessionState) => Partial<SessionState>)) {
  const s = getSession();
  s.setState(typeof patch === 'function' ? patch(s.getState()) : patch);
}

/** Test helper: back to one demo account, signed out. */
export function resetSession() {
  getSession().setState(initialState(), true);
}

/** The workspace whose data the app is showing. Falls back to the demo workspace. */
export function activeWorkspace(): Workspace {
  const s = readSession();
  return s.workspaces.find((w) => w.id === s.activeWorkspaceId) ?? s.workspaces[0];
}

export async function hashPassword(password: string): Promise<string> {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}


