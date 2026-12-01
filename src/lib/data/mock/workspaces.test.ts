import { beforeEach, describe, expect, it } from 'vitest';
import { repos } from '@/lib/data';
import { resetDb, setLatency } from './store';
import { DEMO_ACCOUNT, resetSession } from './session';
import { setRunLogInterval } from './agents';

beforeEach(() => {
  localStorage.clear();
  setLatency(0);
  setRunLogInterval(0);
  resetSession();
  resetDb();
});

describe('accounts', () => {
  it('signs in with the demo account and rejects a wrong password', async () => {
    expect(await repos.auth.currentUser()).toBeNull();
    await expect(repos.auth.signIn(DEMO_ACCOUNT.email, 'wrong')).rejects.toThrow('Email or password is wrong.');
    const user = await repos.auth.signIn(DEMO_ACCOUNT.email.toUpperCase(), DEMO_ACCOUNT.password);
    expect(user.name).toBe('Aditya');
    expect(await repos.auth.currentUser()).toEqual(user);
    await repos.auth.signOut();
    expect(await repos.auth.currentUser()).toBeNull();
  });

  it('creates an account, never stores the password as text, and blocks duplicate emails', async () => {
    const user = await repos.auth.signUp({ name: 'Riya', email: 'riya@example.com', password: 'longenough1' });
    expect((await repos.auth.currentUser())?.id).toBe(user.id);
    expect(localStorage.getItem('adriot-content-os:session')).not.toContain('longenough1');
    await expect(repos.auth.signUp({ name: 'Riya 2', email: 'RIYA@example.com', password: 'longenough2' })).rejects.toThrow(/already exists/);
  });
});

describe('workspaces', () => {
  it('keeps each workspace’s data separate', async () => {
    await repos.workspaces.open('adriot');
    const demoContent = (await repos.content.list()).length;
    expect(demoContent).toBeGreaterThan(0);

    const ws = await repos.workspaces.create({ name: 'Kalinga Coffee', description: 'Specialty coffee, Bhubaneswar' });
    expect((await repos.workspaces.active())?.id).toBe(ws.id);
    expect(await repos.content.list()).toEqual([]);
    expect(await repos.experiments.list()).toEqual([]);
    const brand = await repos.brand.get();
    expect(brand.placeholder).toBe(true);
    expect(brand.identity.pillars).toEqual([]);
    expect((await repos.agents.list()).every((a) => a.status === 'idle')).toBe(true);

    const idea = await repos.ideas.create({ title: 'First idea for the client' });
    expect((await repos.ideas.list()).map((i) => i.id)).toEqual([idea.id]);

    await repos.workspaces.open('adriot');
    expect((await repos.content.list()).length).toBe(demoContent);
    expect((await repos.ideas.list()).some((i) => i.id === idea.id)).toBe(false);
  });

  it('runs Trend Scout in an empty workspace without demo ideas', async () => {
    await repos.workspaces.create({ name: 'Blank Co' });
    const run = await repos.agents.runNow('trend_scout');
    expect(run.status).toBe('success');
    const ideas = await repos.ideas.list();
    expect(ideas.length).toBeGreaterThan(0);
    expect(ideas.every((i) => !i.experimentId)).toBe(true);
  });

  it('renames a workspace and rejects an empty name', async () => {
    const ws = await repos.workspaces.create({ name: 'Old name' });
    expect((await repos.workspaces.rename(ws.id, '  New name ')).name).toBe('New name');
    await expect(repos.workspaces.rename(ws.id, '  ')).rejects.toThrow();
  });
});
