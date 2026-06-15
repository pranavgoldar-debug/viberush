import Link from 'next/link';
import { Heart, MessagesSquare, Sparkles } from 'lucide-react';
import { PageHeader } from '@/components/app-shell/page-header';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { formatRelative } from '@/lib/utils';
import { createClient } from '@/lib/supabase/server';
import { isDemoMode } from '@/lib/demo';
import { MOCK_MATCHES } from '@/lib/mock-data';

export const metadata = { title: 'Matches' };

async function getMatches() {
  if (isDemoMode()) return MOCK_MATCHES;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from('matches')
    .select(`
      id, matched_at,
      a:profiles!matches_user_a_fkey ( id, display_name, username, avatar_url, bio, city, is_verified ),
      b:profiles!matches_user_b_fkey ( id, display_name, username, avatar_url, bio, city, is_verified ),
      conversations ( id )
    `)
    .eq('status', 'active')
    .or(`user_a.eq.${user.id},user_b.eq.${user.id}`)
    .order('matched_at', { ascending: false });

  return (data ?? []).map((m) => {
    const a = m.a as unknown as { id: string } & Record<string, unknown>;
    const b = m.b as unknown as { id: string } & Record<string, unknown>;
    return {
      id: m.id,
      matched_at: m.matched_at,
      profile: (a.id === user.id ? b : a) as never,
      conversation_id: (m.conversations as unknown as { id: string }[] | null)?.[0]?.id ?? null,
    };
  });
}

export default async function MatchesPage() {
  const matches = await getMatches();

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-8">
      <PageHeader
        title="Your matches"
        subtitle={`${matches.length} people are waiting to make plans with you.`}
      />

      {matches.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No matches yet"
          body="Head to Discover and start swiping — your crew for tonight is one match away."
          action={<Link href="/discover"><Button>Start discovering</Button></Link>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((m) => {
            const p = m.profile as {
              display_name: string; username: string; avatar_url: string | null;
              bio?: string | null; city: string; is_verified: boolean; age?: number;
            };
            return (
              <article key={m.id} className="glass glass-hover flex flex-col rounded-3xl p-5">
                <div className="flex items-start gap-3">
                  <Avatar src={p.avatar_url} name={p.display_name} size={52} verified={p.is_verified} />
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-display text-base font-semibold">
                      {p.display_name}{p.age ? `, ${p.age}` : ''}
                    </h3>
                    <p className="truncate text-xs text-mute">@{p.username} · {p.city}</p>
                  </div>
                  <Badge tone="neon" className="shrink-0">
                    <Sparkles size={11} /> {formatRelative(m.matched_at)}
                  </Badge>
                </div>

                {p.bio && <p className="mt-3 line-clamp-2 text-sm text-mute">{p.bio}</p>}

                <div className="mt-auto pt-4">
                  <Link href={m.conversation_id ? `/chat/${m.conversation_id}` : '/chat'}>
                    <Button variant="glass" size="sm" className="w-full">
                      <MessagesSquare size={14} /> Message
                    </Button>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
