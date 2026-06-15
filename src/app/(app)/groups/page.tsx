import Link from 'next/link';
import { Plus, UsersRound } from 'lucide-react';
import { PageHeader } from '@/components/app-shell/page-header';
import { GroupCard } from '@/components/groups/group-card';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/server';
import { isDemoMode } from '@/lib/demo';
import { MOCK_GROUPS } from '@/lib/mock-data';
import type { Group } from '@/lib/types';

export const metadata = { title: 'Groups' };

async function getGroups(): Promise<Group[]> {
  if (isDemoMode()) return MOCK_GROUPS;

  const supabase = await createClient();
  const { data } = await supabase
    .from('groups')
    .select('*, group_members ( profile_id )')
    .order('created_at', { ascending: false })
    .limit(30);

  return (data ?? []).map((g) => ({
    ...g,
    member_count: (g.group_members as unknown[] | null)?.length ?? 0,
  })) as Group[];
}

export default async function GroupsPage() {
  const groups = await getGroups();

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
      <PageHeader
        title="Party groups"
        subtitle="Find your regulars — pre-game crews, festival squads, karaoke mafias."
        action={
          <Link href="/groups/new">
            <Button size="sm"><Plus size={15} /> Create group</Button>
          </Link>
        }
      />

      {groups.length === 0 ? (
        <EmptyState
          icon={UsersRound}
          title="No groups in your city yet"
          body="Start the first one — every legendary crew began with a single invite."
          action={<Link href="/groups/new"><Button>Create a group</Button></Link>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g) => <GroupCard key={g.id} group={g} />)}
        </div>
      )}
    </div>
  );
}
