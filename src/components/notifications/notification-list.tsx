'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Heart,
  MessagesSquare,
  CalendarClock,
  CalendarHeart,
  UsersRound,
  BadgeCheck,
  Megaphone,
  BellOff,
  CheckCheck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { cn, formatRelative } from '@/lib/utils';
import type { AppNotification } from '@/lib/types';

const KIND_META: Record<AppNotification['kind'], { icon: LucideIcon; tint: string }> = {
  match: { icon: Heart, tint: 'bg-pulse/15 text-pulse' },
  message: { icon: MessagesSquare, tint: 'bg-volt/15 text-volt-glow' },
  event_reminder: { icon: CalendarClock, tint: 'bg-neon/15 text-neon-glow' },
  event_invite: { icon: CalendarHeart, tint: 'bg-neon/15 text-neon-glow' },
  group_invite: { icon: UsersRound, tint: 'bg-volt/15 text-volt-glow' },
  group_join: { icon: UsersRound, tint: 'bg-volt/15 text-volt-glow' },
  verification: { icon: BadgeCheck, tint: 'bg-emerald-400/15 text-emerald-300' },
  system: { icon: Megaphone, tint: 'bg-white/10 text-ink' },
};

function linkFor(n: AppNotification): string | null {
  const d = n.data as Record<string, string | undefined>;
  if (d.conversation_id) return `/chat/${d.conversation_id}`;
  if (d.match_id) return '/matches';
  if (d.event_id) return `/events/${d.event_id}`;
  if (d.group_id) return `/groups/${d.group_id}`;
  return null;
}

export function NotificationList({ initial }: { initial: AppNotification[] }) {
  const [items, setItems] = useState(initial);
  const unread = items.filter((n) => !n.read_at).length;

  async function markAllRead() {
    setItems((prev) => prev.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })));
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAllRead: true }),
    }).catch(() => undefined);
  }

  async function markRead(id: string) {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read_at: n.read_at ?? new Date().toISOString() } : n)));
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notificationId: id }),
    }).catch(() => undefined);
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={BellOff}
        title="All quiet for now"
        body="Matches, messages, and event reminders will land here the moment they happen."
      />
    );
  }

  return (
    <div>
      {unread > 0 && (
        <div className="mb-4 flex justify-end">
          <Button variant="ghost" size="sm" onClick={markAllRead}>
            <CheckCheck size={15} /> Mark all read
          </Button>
        </div>
      )}
      <ul className="space-y-2.5">
        {items.map((n, i) => {
          const meta = KIND_META[n.kind] ?? KIND_META.system;
          const Icon = meta.icon;
          const href = linkFor(n);
          const inner = (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className={cn(
                'glass glass-hover flex items-start gap-3.5 rounded-2xl px-4 py-3.5',
                !n.read_at && 'border-neon/30 bg-neon/[0.06]',
              )}
            >
              <span className={cn('mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', meta.tint)}>
                <Icon size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <p className={cn('truncate text-sm font-semibold', n.read_at ? 'text-ink/80' : 'text-ink')}>
                    {n.title}
                  </p>
                  <span className="shrink-0 text-[11px] text-mute">{formatRelative(n.created_at)}</span>
                </div>
                {n.body && <p className="mt-0.5 line-clamp-2 text-[13px] text-mute">{n.body}</p>}
              </div>
              {!n.read_at && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-neon shadow-neon-sm" />}
            </motion.div>
          );
          return (
            <li key={n.id} onClick={() => markRead(n.id)}>
              {href ? <Link href={href}>{inner}</Link> : inner}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
