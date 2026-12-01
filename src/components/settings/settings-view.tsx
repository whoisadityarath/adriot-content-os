'use client';

import { RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import type { NotificationKind, Settings } from '@/types';
import { repos } from '@/lib/data';
import { useSettings, useActiveWorkspace } from '@/hooks/use-data';
import { platformMeta, PLATFORMS } from '@/lib/constants';
import { formatRelative } from '@/lib/utils/format';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardContent, CardHeader, CardTitle, Input, PageHeader } from '@/components/ui/primitives';
import { Switch } from '@/components/ui/controls';
import { DataState, GridSkeleton } from '@/components/common/states';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { TeamCard } from './team-card';

const SCOPES = {
  instagram: ['instagram_business_basic', 'instagram_business_manage_insights', 'instagram_business_content_publish', 'instagram_business_manage_comments'],
  youtube: ['youtube.readonly', 'yt-analytics.readonly', 'youtube.upload'],
  linkedin: ['w_member_social', 'r_member_postAnalytics (needs Community Management API approval)'],
  x: ['tweet.read', 'tweet.write', 'users.read', 'offline.access'],
} as const;

const NOTIFY: { id: NotificationKind; label: string }[] = [
  { id: 'approval_needed', label: 'Approval needed' },
  { id: 'agent_failed', label: 'Agent failed' },
  { id: 'post_live', label: 'Post went live' },
  { id: 'milestone', label: 'Milestone hit' },
];

const STATE = { connected: ['success', 'Connected'], expired: ['warning', 'Expired'], not_connected: ['neutral', 'Not connected'] } as const;

/** Demo workspace: restore the example data. Other workspaces: empty everything (asks first). */
function ResetButton() {
  const ws = useActiveWorkspace().data;
  const demo = ws?.kind === 'demo';
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={async () => {
        if (!demo && !window.confirm(`Delete all content in ${ws?.name ?? 'this workspace'}? This empties its Brand Brain, ideas, pipeline and Log, and cannot be undone.`)) return;
        await repos.settings.reset();
        toast.success(demo ? 'Demo data restored' : 'Workspace emptied');
      }}
    >
      <RotateCcw /> {demo ? 'Reset demo data' : 'Empty this workspace'}
    </Button>
  );
}

export function SettingsView() {
  const settings = useSettings();
  const update = async (patch: Partial<Settings>, msg = 'Saved') => {
    await repos.settings.update(patch);
    toast.success(msg);
  };

  return (
    <div>
      <PageHeader title="Settings" />
      <DataState query={settings} skeleton={<GridSkeleton count={4} className="lg:grid-cols-2" />}>
        {(s) => (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="lg:col-span-2">
              <CardHeader><CardTitle>Connected accounts (mock)</CardTitle></CardHeader>
              <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                {s.accounts.map((a) => {
                  const [tone, label] = STATE[a.state];
                  return (
                    <div key={a.platform} className="rounded-md border p-3">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">{platformMeta(a.platform).label}</p>
                        <Badge tone={tone}>{label}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">Last sync: {a.lastSyncAt ? formatRelative(a.lastSyncAt) : 'never'}</p>
                      <p className="mt-2 text-xs font-medium text-muted-foreground">Scopes needed</p>
                      <ul className="mt-1 space-y-0.5 font-mono text-[11px] text-muted-foreground">
                        {SCOPES[a.platform].map((sc) => <li key={sc}>{sc}</li>)}
                      </ul>
                      <Button
                        size="sm"
                        variant={a.state === 'connected' ? 'outline' : 'default'}
                        className="mt-3"
                        onClick={() =>
                          update(
                            { accounts: s.accounts.map((x) => (x.platform === a.platform ? { ...x, state: x.state === 'connected' ? 'not_connected' : 'connected', lastSyncAt: x.state === 'connected' ? x.lastSyncAt : new Date().toISOString() } : x)) },
                            a.state === 'connected' ? 'Disconnected (mock)' : 'Connected (mock). Real OAuth comes later.',
                          )
                        }
                      >
                        {a.state === 'connected' ? 'Disconnect' : a.state === 'expired' ? 'Reconnect' : 'Connect'}
                      </Button>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Integrations (mock)</CardTitle></CardHeader>
              <CardContent>
                <ul className="divide-y">
                  {s.integrations.map((i) => (
                    <li key={i.id} className="flex items-center justify-between py-2 text-sm">
                      {i.name}
                      <Switch checked={i.connected} aria-label={`${i.name} connected`} onCheckedChange={(connected) => update({ integrations: s.integrations.map((x) => (x.id === i.id ? { ...x, connected } : x)) })} />
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <TeamCard team={s.team} onChange={(team) => update({ team })} />

            <Card>
              <CardHeader><CardTitle>Notifications</CardTitle></CardHeader>
              <CardContent>
                <ul className="divide-y">
                  {NOTIFY.map((n) => (
                    <li key={n.id} className="flex items-center justify-between py-2 text-sm">
                      {n.label}
                      <Switch checked={s.notifications[n.id]} aria-label={n.label} onCheckedChange={(v) => update({ notifications: { ...s.notifications, [n.id]: v } })} />
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Weekly targets (posts per week)</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-2 gap-3">
                {PLATFORMS.map((p) => (
                  <label key={p.id} className="space-y-1 text-sm">
                    <span className="text-xs text-muted-foreground">{p.label}</span>
                    <Input
                      type="number"
                      min={0}
                      max={50}
                      defaultValue={s.weeklyTargets[p.id]}
                      onBlur={(e) => Number(e.target.value) !== s.weeklyTargets[p.id] && update({ weeklyTargets: { ...s.weeklyTargets, [p.id]: Number(e.target.value) } })}
                    />
                  </label>
                ))}
                <p className="col-span-2 text-xs text-muted-foreground">Used by the Command Center “Published this week” card.</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Appearance</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-center justify-between">Theme <ThemeToggle /></div>
                <p className="text-xs text-muted-foreground">
                  The whole look comes from one file: <code className="rounded bg-muted px-1">src/styles/tokens.css</code>. Final branding will replace it.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Workspace data</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                <label className="flex items-center justify-between gap-2">
                  Simulate errors (to test error states)
                  <Switch checked={s.simulateErrors} aria-label="Simulate errors" onCheckedChange={(simulateErrors) => update({ simulateErrors })} />
                </label>
                <ResetButton />
              </CardContent>
            </Card>
          </div>
        )}
      </DataState>
    </div>
  );
}
