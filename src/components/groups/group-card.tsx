'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Lock, UsersRound, Check } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Group } from '@/lib/types';

export function JoinGroupButton({
  groupId,
  privacy,
  initialJoined = false,
  size = 'sm',
}: {
  groupId: string;
  privacy: 'public' | 'private';
  initialJoined?: boolean;
  size?: 'sm' | 'md';
}) {
  const [state, setState] = useState<'idle' | 'joined' | 'requested'>(initialJoined ? 'joined' : 'idle');
  const [busy, setBusy] = useState(false);

  async function join(e: React.MouseEvent) {
    e.preventDefault();
    if (state !== 'idle') return;
    setBusy(true);
    try {
      await fetch('/api/groups', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groupId, action: 'join' }),
      });
      setState(privacy === 'public' ? 'joined' : 'requested');
    } finally {
      setBusy(false);
    }
  }

  if (state === 'joined') return <Button size={size} variant="glass" disabled><Check size={14} /> Member</Button>;
  if (state === 'requested') return <Button size={size} variant="glass" disabled>Requested</Button>;
  return (
    <Button size={size} onClick={join} disabled={busy}>
      {privacy === 'private' ? 'Request to join' : 'Join'}
    </Button>
  );
}

export function GroupCard({ group }: { group: Group }) {
  return (
    <Link href={`/groups/${group.id}`} className="focus-neon block rounded-3xl">
      <article className="glass glass-hover flex h-full flex-col rounded-3xl p-5">
        <div className="flex items-start justify-between gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-volt/15 text-volt-glow">
            <UsersRound size={20} />
          </span>
          {group.privacy === 'private'
            ? <Badge tone="neon"><Lock size={10} /> Private</Badge>
            : <Badge tone="volt">Public</Badge>}
        </div>

        <h3 className="mt-3 font-display text-lg font-semibold leading-snug">{group.name}</h3>
        <p className="text-xs text-mute">{group.city} · {group.member_count ?? 0} members</p>
        {group.description && <p className="mt-2.5 line-clamp-2 text-sm text-mute">{group.description}</p>}

        <div className="mt-3 flex flex-wrap gap-1.5">
          {group.vibe_tags.slice(0, 4).map((t) => <span key={t} className="chip capitalize">{t}</span>)}
        </div>

        <div className="mt-auto pt-4">
          <JoinGroupButton groupId={group.id} privacy={group.privacy} />
        </div>
      </article>
    </Link>
  );
}
