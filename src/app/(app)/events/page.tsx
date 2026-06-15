import Link from 'next/link';
import { CalendarHeart, Plus } from 'lucide-react';
import { PageHeader } from '@/components/app-shell/page-header';
import { EventCard } from '@/components/events/event-card';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/server';
import { isDemoMode } from '@/lib/demo';
import { MOCK_EVENTS } from '@/lib/mock-data';
import type { VibeEvent } from '@/lib/types';

export const metadata = { title: 'Events' };

async function getEvents(): Promise<VibeEvent[]> {
  if (isDemoMode()) return MOCK_EVENTS;

  const supabase = await createClient();
  const { data } = await supabase
    .from('events')
    .select(`
      *,
      host:profiles!events_host_id_fkey ( display_name, avatar_url, is_verified ),
      event_rsvps ( status )
    `)
    .gte('starts_at', new Date().toISOString())
    .order('starts_at', { ascending: true })
    .limit(30);

  return (data ?? []).map((e) => ({
    ...e,
    going_count: (e.event_rsvps as { status: string }[] | null)?.filter((r) => r.status === 'going').length ?? 0,
  })) as VibeEvent[];
}

export default async function EventsPage() {
  const events = await getEvents();

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
      <PageHeader
        title="Events near you"
        subtitle="RSVP, meet the attendees, and never show up alone."
        action={
          <Link href="/events/new">
            <Button size="sm"><Plus size={15} /> Host an event</Button>
          </Link>
        }
      />

      {events.length === 0 ? (
        <EmptyState
          icon={CalendarHeart}
          title="Nothing on the calendar yet"
          body="Be the reason people go out this weekend — host the first event in your city."
          action={<Link href="/events/new"><Button>Host an event</Button></Link>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((e) => <EventCard key={e.id} event={e} />)}
        </div>
      )}
    </div>
  );
}
