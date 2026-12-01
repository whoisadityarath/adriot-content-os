import { nanoid } from 'nanoid';
import type { UserAccount, Workspace } from '@/types';
import type { AuthRepo, WorkspacesRepo } from '../repository';
import { emitDataChange } from '../events';
import { delay } from './store';
import { hashPassword, readSession, writeSession, type StoredAccount } from './session';

const publicAccount = ({ id, name, email }: StoredAccount): UserAccount => ({ id, name, email });
const normalise = (email: string) => email.trim().toLowerCase();

export const mockAuthRepo: AuthRepo = {
  async currentUser() {
    const s = readSession();
    const acc = s.accounts.find((a) => a.id === s.currentUserId);
    return acc ? publicAccount(acc) : null;
  },

  async signIn(email, password) {
    await delay();
    const acc = readSession().accounts.find((a) => a.email === normalise(email));
    if (!acc || acc.passwordHash !== (await hashPassword(password))) throw new Error('Email or password is wrong.');
    writeSession({ currentUserId: acc.id });
    emitDataChange();
    return publicAccount(acc);
  },

  async signUp({ name, email, password }) {
    await delay();
    const e = normalise(email);
    if (readSession().accounts.some((a) => a.email === e)) throw new Error('An account with this email already exists. Sign in instead.');
    const acc: StoredAccount = { id: `u_${nanoid(8)}`, name: name.trim(), email: e, passwordHash: await hashPassword(password), createdAt: new Date().toISOString() };
    writeSession((s) => ({ accounts: [...s.accounts, acc], currentUserId: acc.id }));
    emitDataChange();
    return publicAccount(acc);
  },

  async signOut() {
    await delay();
    writeSession({ currentUserId: undefined, activeWorkspaceId: undefined });
    emitDataChange();
  },
};

function find(id: string): Workspace {
  const ws = readSession().workspaces.find((w) => w.id === id);
  if (!ws) throw new Error('Workspace not found');
  return ws;
}

export const mockWorkspacesRepo: WorkspacesRepo = {
  async list() {
    await delay();
    return [...readSession().workspaces];
  },

  async active() {
    const s = readSession();
    return s.workspaces.find((w) => w.id === s.activeWorkspaceId) ?? null;
  },

  async create({ name, description }) {
    await delay();
    const s = readSession();
    const ws: Workspace = {
      id: `ws_${nanoid(8)}`,
      name: name.trim(),
      kind: 'blank',
      description: description?.trim() || undefined,
      createdBy: s.currentUserId ?? 'aditya',
      createdAt: new Date().toISOString(),
    };
    writeSession({ workspaces: [...s.workspaces, ws], activeWorkspaceId: ws.id });
    emitDataChange();
    return ws;
  },

  async open(id) {
    find(id);
    writeSession({ activeWorkspaceId: id });
    emitDataChange();
  },

  async rename(id, name) {
    await delay();
    const trimmed = name.trim();
    if (!trimmed) throw new Error('Give the workspace a name.');
    writeSession((s) => ({ workspaces: s.workspaces.map((w) => (w.id === id ? { ...w, name: trimmed } : w)) }));
    emitDataChange();
    return find(id);
  },
};
