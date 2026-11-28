'use client';

import { nanoid } from 'nanoid';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { TeamMember, TeamRole } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, Input, Select } from '@/components/ui/primitives';

const ROLES: TeamRole[] = ['owner', 'editor', 'viewer'];

export function TeamCard({ team, onChange }: { team: TeamMember[]; onChange: (team: TeamMember[]) => void }) {
  const [name, setName] = useState('');
  const [role, setRole] = useState<TeamRole>('editor');
  return (
    <Card>
      <CardHeader><CardTitle>Team</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        <ul className="divide-y">
          {team.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-2 py-2 text-sm">
              {m.name}
              <div className="flex items-center gap-1">
                <Select
                  aria-label={`${m.name} role`}
                  className="h-8 w-28 capitalize"
                  value={m.role}
                  disabled={m.id === 'aditya'}
                  onChange={(e) => onChange(team.map((x) => (x.id === m.id ? { ...x, role: e.target.value as TeamRole } : x)))}
                >
                  {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                </Select>
                <Button variant="ghost" size="icon" aria-label={`Remove ${m.name}`} disabled={m.id === 'aditya'} onClick={() => onChange(team.filter((x) => x.id !== m.id))}>
                  <Trash2 />
                </Button>
              </div>
            </li>
          ))}
        </ul>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            onChange([...team, { id: `u_${nanoid(6)}`, name: name.trim(), role }]);
            setName('');
          }}
        >
          <Input aria-label="Name" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <Select aria-label="Role" className="w-28 capitalize" value={role} onChange={(e) => setRole(e.target.value as TeamRole)}>
            {ROLES.filter((r) => r !== 'owner').map((r) => <option key={r} value={r}>{r}</option>)}
          </Select>
          <Button type="submit" variant="outline"><Plus /> Invite</Button>
        </form>
      </CardContent>
    </Card>
  );
}
