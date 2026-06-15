'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CalendarHeart, MapPin, Ticket, UsersRound, Check } from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { VibeEvent } from '@/lib/types';

export function formatEventDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  });
}

export function RsvpButton({
  eventId,
  initialGoing = false,
  size = 'sm',
  className,
}: {
  eventId: string;
  initialGoing?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const [going, setGoing] = useState(initialGoing);
  const [busy, setBusy] = useState(false);

  async function toggle(e: React.MouseEvent) {
    e.preventDefault(); // cards are wrapped in links
    setBusy(true);
    const next = !going;
    setGoing(next);
    try {
      await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId, status: next ? 'going' : 'declined' }),
      });
    } catch {
      setGoing(!next); // roll back on failure
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      size={size}
      variant={going ? 'glass' : 'primary'}
      onClick={toggle}
      disabled={busy}
      className={className}
      aria-pressed={going}
    >
      {going ? (<><Check size={14} /> Going</>) : (<><Ticket size={14} /> RSVP</>)}
    </Button>
  );
}

export function EventCard({ event }: { event: VibeEvent }) {
  return (
    <Link href={`/events/${event.id}`} className="focus-neon block rounded-3xl">
      <article className="glass glass-hover flex h-full flex-col overflow-hidden rounded-3xl">
        {/* Date ribbon header */}
        <div className="relative flex items-center justify-between bg-gradient-to-r from-neon-deep/40 to-volt-deep/30 px-5 py-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">
            <CalendarHeart size={14} className="text-neon-glow" />
            {formatEventDate(event.starts_at)}
          </p>
          {!event.is_public && <Badge tone="neon">Invite only</Badge>}
        </div>

        <div className="flex flex-1 flex-col p-5">
          <h3 className="font-display text-lg font-semibold leading-snug">{event.title}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-mute">
            <MapPin size={12} /> {event.venue_name} · {event.city}
          </p>
          {event.description && (
            <p className="mt-3 line-clamp-2 text-sm text-mute">{event.description}</p>
          )}

          <div className="mt-3 flex flex-wrap gap-1.5">
            {event.music_genres.slice(0, 3).map((g) => (
              <span key={g} className="chip">{g}</span>
            ))}
            {event.dress_code && <span className="chip">👔 {event.dress_code}</span>}
          </div>

          <div className="mt-auto flex items-center justify-between pt-4">
            <div className="flex items-center gap-2 text-xs text-mute">
              {event.host && (
                <Avatar src={event.host.avatar_url} name={event.host.display_name} size={24} verified={event.host.is_verified} />
              )}
              <span className={cn('flex items-center gap-1', event.capacity && (event.going_count ?? 0) / event.capacity > 0.8 && 'text-pulse')}>
                <UsersRound size={13} /> {event.going_count ?? 0}
                {event.capacity ? ` / ${event.capacity}` : ''} going
              </span>
            </div>
            <div className="flex items-center gap-2">
              {event.cover_charge != null && (
                <span className="text-xs font-semibold text-volt-glow">${event.cover_charge}</span>
              )}
              <RsvpButton eventId={event.id} />
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
