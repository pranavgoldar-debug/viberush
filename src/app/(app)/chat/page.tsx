import Link from 'next/link';
import { MessagesSquare, UsersRound } from 'lucide-react';
import { PageHeader } from '@/components/app-shell/page-header';
import { Avatar } from '@/components/ui/avatar';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { formatRelative } from '@/lib/utils';
import { isDemoMode } from '@/lib/demo';
import { MOCK_CONVERSATIONS } from '@/lib/mock-data';
import { createClient } from '@/lib/supabase/server';
import type { Conversation } from '@/lib/types';

export const metadata = { title: 'Chat' };

async function getConversations(): Promise<Conversation[]> {
  if (isDemoMode()) return MOCK_CONVERSATIONS;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  // Pull the caller's conversations with their latest message; unread counts
  // come from the get_unread_counts() RPC defined in migration 0002.
  const [{ data: convs }, { data: unread }] = await Promise.all([
    supabase
      .from('conversation_participants')
      .select(`
        conversation_id,
        conversations (
          id, match_id, group_id,
          groups ( name, cover_url ),
          messages ( id, sender_id, kind, body, media_url, created_at )
        )
      `)
      .eq('profile_id', user.id),
    supabase.rpc('get_unread_counts'),
  ]);

  const unreadMap = new Map<string, number>(
    (unread ?? []).map((u: { conversation_id: string; unread: number }) => [u.conversation_id, Number(u.unread)]),
  );

  return (convs ?? []).map((row) => {
    const c = row.conversations as unknown as {
      id: string; match_id: string | null; group_id: string | null;
      groups: { name: string; cover_url: string | null } | null;
      messages: Conversation['last_message'][];
    };
    const last = (c.messages ?? []).sort(
      (a, b) => new Date(b!.created_at).getTime() - new Date(a!.created_at).getTime(),
    )[0];
    return {
      id: c.id,
      match_id: c.match_id,
      group_id: c.group_id,
      is_group: !!c.group_id,
      title: c.groups?.name ?? 'Match',
      avatar_url: c.groups?.cover_url ?? null,
      last_message: last,
      unread: unreadMap.get(c.id) ?? 0,
    };
  });
}

export default async function ChatListPage() {
  const conversations = await getConversations();

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:py-8">
      <PageHeader title="Messages" subtitle="Plans don't make themselves." />

      {conversations.length === 0 ? (
        <EmptyState
          icon={MessagesSquare}
          title="No conversations yet"
          body="Match with someone or join a group to start chatting."
          action={<Link href="/discover"><Button>Find people</Button></Link>}
        />
      ) : (
        <ul className="space-y-2">
          {conversations.map((c) => (
            <li key={c.id}>
              <Link
                href={`/chat/${c.id}`}
                className="glass glass-hover focus-neon flex items-center gap-3 rounded-2xl p-4"
              >
                {c.is_group ? (
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-volt/15 text-volt-glow">
                    <UsersRound size={20} />
                  </span>
                ) : (
                  <Avatar src={c.avatar_url} name={c.title} size={48} />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="truncate text-sm font-semibold">{c.title}</h3>
                    {c.last_message && (
                      <time className="shrink-0 text-[11px] text-mute">
                        {formatRelative(c.last_message.created_at)}
                      </time>
                    )}
                  </div>
                  <p className="truncate text-xs text-mute">
                    {c.last_message?.body ?? 'Say hi 👋'}
                  </p>
                </div>
                {c.unread > 0 && (
                  <span className="ml-1 shrink-0 rounded-full bg-rush-gradient px-2 py-0.5 text-[10px] font-bold text-white">
                    {c.unread}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
