'use client';

import { useMemo, useState } from 'react';
import { Search, UsersRound } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isDemoMode } from '@/lib/demo';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/ui/empty-state';
import { formatRelative } from '@/lib/utils';

export interface AdminUser {
  id: string;
  display_name: string;
  username: string;
  avatar_url: string | null;
  city: string;
  is_verified: boolean;
  is_banned: boolean;
  created_at: string;
}

export function UsersTable({ initial }: { initial: AdminUser[] }) {
  const [users, setUsers] = useState(initial);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.display_name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q),
    );
  }, [users, query]);

  async function toggleBan(user: AdminUser) {
    const next = !user.is_banned;
    setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, is_banned: next } : u)));
    if (!isDemoMode()) {
      const supabase = createClient();
      await supabase.from('profiles').update({ is_banned: next }).eq('id', user.id);
    }
  }

  return (
    <div>
      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-mute" />
        <Input
          className="pl-10"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, username, or city"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={UsersRound} title="No members found" body="Try a different name, username, or city." />
      ) : (
        <div className="glass overflow-hidden rounded-2xl">
          <ul className="divide-y divide-line">
            {filtered.map((u) => (
              <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar src={u.avatar_url ?? undefined} name={u.display_name} size={36} verified={u.is_verified} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{u.display_name}</p>
                    <p className="truncate text-[12px] text-mute">@{u.username} · {u.city}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {u.is_banned && <Badge tone="danger">Banned</Badge>}
                  <span className="hidden text-[11px] text-mute sm:block">Joined {formatRelative(u.created_at)}</span>
                  <Button variant={u.is_banned ? 'glass' : 'danger'} size="sm" onClick={() => toggleBan(u)}>
                    {u.is_banned ? 'Unban' : 'Ban'}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
