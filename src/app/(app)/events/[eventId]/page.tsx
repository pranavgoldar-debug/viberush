import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft, CalendarHeart, MapPin, Ticket, UsersRound, Music2, Shirt, BellRing,
} from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { RsvpButton, formatEventDate } from '@/components/events/event-card';
import { createClient } from '@/lib/supabase/server';
import { isDemoMode } from '@/lib/demo';
import { MOCK_EVENTS, MOCK_CANDIDATES } from '@/lib/mock-data';
import type { VibeEvent } from '@/lib/types';

type Attendee = { display_name: string; avatar_url: string | null; is_verified: boolean };

async function getEvent(id: string): Promise<{ event: VibeEvent; attendees: Attendee[] } | null> {
  if (isDemoMode()) {
    const event = MOCK_EVENTS.find((e) => e.id === id) ?? MOCK_EVENTS[0];
    return { event, attendees: MOCK_CANDIDATES.slice(0, 5) };
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('events')
    .select(`
      *,
      host:profiles!events_host_id_fkey ( display_name, avatar_url, is_verified ),
      event_rsvps ( status, profiles ( display_name, avatar_url, is_verified ) )
    `)
    .eq('id', id)
    .single();
  if (!data) return null;

  const rsvps = (data.event_rsvps ?? []) as { status: string; profiles: Attendee }[];
  const attendees = rsvps.filter((r) => r.status === 'going').map((r) => r.profiles);
  return {
    event: { ...data, going_count: attendees.length } as VibeEvent,
    attendees,
  };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const result = await getEvent(eventId);
  if (!result) notFound();
  const { event, attendees } = result;

  const mapQuery = encodeURIComponent(`${event.venue_name} ${event.address ?? ''} ${event.city}`);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-8">
      <Link href="/events" className="focus-neon mb-4 inline-flex items-center gap-1.5 rounded-lg text-sm text-mute hover:text-ink">
        <ArrowLeft size={15} /> All events
      </Link>

      {/* Hero */}
      <div className="glass-strong overflow-hidden rounded-3xl">
        <div className="relative bg-gradient-to-br from-neon-deep/50 via-slate2 to-volt-deep/30 px-6 py-10 sm:px-8">
          <div className="dot-grid absolute inset-0" aria-hidden />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="volt"><CalendarHeart size={11} /> {formatEventDate(event.starts_at)}</Badge>
              {!event.is_public && <Badge tone="neon">Invite only</Badge>}
              {event.cover_charge != null && <Badge>${event.cover_charge} cover</Badge>}
            </div>
            <h1 className="mt-4 font-display text-3xl font-bold leading-tight sm:text-4xl">{event.title}</h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-mute">
              <MapPin size={14} className="text-neon-glow" /> {event.venue_name}
              {event.address ? ` · ${event.address}` : ''} · {event.city}
            </p>
          </div>
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          {/* Host + RSVP */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            {event.host && (
              <div className="flex items-center gap-3">
                <Avatar src={event.host.avatar_url} name={event.host.display_name} size={44} verified={event.host.is_verified} />
                <div>
                  <p className="text-xs text-mute">Hosted by</p>
                  <p className="text-sm font-semibold">{event.host.display_name}</p>
                </div>
              </div>
            )}
            <div className="flex items-center gap-3">
              <p className="flex items-center gap-1.5 text-sm text-mute">
                <UsersRound size={15} /> {event.going_count ?? 0}{event.capacity ? ` / ${event.capacity}` : ''} going
              </p>
              <RsvpButton eventId={event.id} size="md" />
            </div>
          </div>

          {event.description && (
            <p className="text-sm leading-relaxed text-ink/90">{event.description}</p>
          )}

          {/* Practical details */}
          <div className="grid gap-3 sm:grid-cols-3">
            {event.music_genres.length > 0 && (
              <div className="glass rounded-2xl p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-mute">
                  <Music2 size={12} /> Sound
                </p>
                <p className="mt-1.5 text-sm capitalize">{event.music_genres.join(', ')}</p>
              </div>
            )}
            {event.dress_code && (
              <div className="glass rounded-2xl p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-mute">
                  <Shirt size={12} /> Dress code
                </p>
                <p className="mt-1.5 text-sm">{event.dress_code}</p>
              </div>
            )}
            <div className="glass rounded-2xl p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-mute">
                <BellRing size={12} /> Reminder
              </p>
              <p className="mt-1.5 text-sm">RSVP and we&apos;ll nudge you 3 hours before doors.</p>
            </div>
          </div>

          {/* Attendees */}
          <section aria-labelledby="attendees-heading">
            <h2 id="attendees-heading" className="font-display text-lg font-semibold">Who&apos;s going</h2>
            {attendees.length === 0 ? (
              <p className="mt-2 text-sm text-mute">No RSVPs yet — claim the first spot.</p>
            ) : (
              <ul className="mt-3 flex flex-wrap gap-4">
                {attendees.map((a, i) => (
                  <li key={i} className="flex flex-col items-center gap-1.5">
                    <Avatar src={a.avatar_url} name={a.display_name} size={48} verified={a.is_verified} />
                    <span className="max-w-16 truncate text-xs text-mute">{a.display_name}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Map */}
          <section aria-labelledby="map-heading">
            <h2 id="map-heading" className="font-display text-lg font-semibold">Getting there</h2>
            <div className="mt-3 overflow-hidden rounded-2xl border border-line">
              <iframe
                title={`Map showing ${event.venue_name}`}
                src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                className="h-64 w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-volt-glow hover:underline"
            >
              <Ticket size={12} /> Open in Maps
            </a>
          </section>
        </div>
      </div>
    </div>
  );
}
