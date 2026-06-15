import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Lock, MessagesSquare, UsersRound } from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { JoinGroupButton } from '@/components/groups/group-card';
import { EventCard } from '@/components/events/event-card';
import { createClient } from '@/lib/supabase/server';
import { isDemoMode } from '@/lib/demo';
import { MOCK_GROUPS, MOCK_CANDIDATES, MOCK_EVENTS } from '@/lib/mock-data';
import type { Group, VibeEvent } from '@/lib/types';

type Member = { display_name: string; avatar_url: string | null; is_verified: boolean; role?: string };

async function getGroup(id: string): Promise<{ group: Group; members: Member[]; events: VibeEvent[]; conversationId: string | null } | null> {
  if (isDemoMode()) {
    const group = MOCK_GROUPS.find((g) => g.id === id) ?? MOCK_GROUPS[0];
    return {
      group,
      members: MOCK_CANDIDATES.slice(0, 6).map((c, i) => ({ ...c, role: i === 0 ? 'owner' : 'member' })),
      events: MOCK_EVENTS.filter((e) => e.group_id === group.id),
      conversationId: group.id === 'g1' ? 'cv2' : null,
    };
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('groups')
    .select(`
      *,
      group_members ( role, profiles ( display_name, avatar_url, is_verified ) ),
      events ( *, host:profiles!events_host_id_fkey ( display_name, avatar_url, is_verified ) ),
      conversations ( id )
    `)
    .eq('id', id)
    .single();
  if (!data) return null;

  const members = ((data.group_members ?? []) as { role: string; profiles: Member }[])
    .map((m) => ({ ...m.profiles, role: m.role }));
  return {
    group: { ...data, member_count: members.length } as Group,
    members,
    events: (data.events ?? []) as VibeEvent[],
    conversationId: (data.conversations as { id: string }[] | null)?.[0]?.id ?? null,
  };
}

export default async function GroupDetailPage({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params;
  const result = await getGroup(groupId);
  if (!result) notFound();
  const { group, members, events, conversationId } = result;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-8">
      <Link href="/groups" className="focus-neon mb-4 inline-flex items-center gap-1.5 rounded-lg text-sm text-mute hover:text-ink">
        <ArrowLeft size={15} /> All groups
      </Link>

      <div className="glass-strong overflow-hidden rounded-3xl">
        <div className="relative bg-gradient-to-br from-volt-deep/40 via-slate2 to-neon-deep/40 px-6 py-10 sm:px-8">
          <div className="dot-grid absolute inset-0" aria-hidden />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-2">
              {group.privacy === 'private'
                ? <Badge tone="neon"><Lock size={10} /> Private group</Badge>
                : <Badge tone="volt">Public group</Badge>}
              <Badge><UsersRound size={11} /> {group.member_count} members</Badge>
            </div>
            <h1 className="mt-4 font-display text-3xl font-bold leading-tight">{group.name}</h1>
            <p className="mt-1 text-sm text-mute">{group.city}</p>
          </div>
        </div>

        <div className="space-y-7 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {group.vibe_tags.map((t) => <span key={t} className="chip capitalize">{t}</span>)}
            </div>
            <div className="flex gap-2">
              {conversationId && (
                <Link href={`/chat/${conversationId}`}>
                  <Button variant="glass" size="sm"><MessagesSquare size={14} /> Group chat</Button>
                </Link>
              )}
              <JoinGroupButton groupId={group.id} privacy={group.privacy} size="sm" />
            </div>
          </div>

          {group.description && (
            <p className="text-sm leading-relaxed text-ink/90">{group.description}</p>
          )}

          <section aria-labelledby="members-heading">
            <h2 id="members-heading" className="font-display text-lg font-semibold">Members</h2>
            <ul className="mt-3 flex flex-wrap gap-4">
              {members.map((m, i) => (
                <li key={i} className="flex flex-col items-center gap-1.5">
                  <Avatar src={m.avatar_url} name={m.display_name} size={48} verified={m.is_verified} />
                  <span className="max-w-16 truncate text-xs text-mute">{m.display_name}</span>
                  {m.role === 'owner' && <Badge tone="neon" className="text-[9px]">Owner</Badge>}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="group-events-heading">
            <h2 id="group-events-heading" className="font-display text-lg font-semibold">Group events</h2>
            {events.length === 0 ? (
              <p className="mt-2 text-sm text-mute">
                Nothing planned yet. <Link href="/events/new" className="text-neon-glow hover:underline">Host the first one</Link>.
              </p>
            ) : (
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                {events.map((e) => <EventCard key={e.id} event={e} />)}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
