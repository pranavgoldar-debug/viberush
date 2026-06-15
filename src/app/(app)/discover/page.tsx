import { SwipeDeck } from '@/components/discover/swipe-deck';
import { PageHeader } from '@/components/app-shell/page-header';
import { createClient } from '@/lib/supabase/server';
import { isDemoMode } from '@/lib/demo';
import { MOCK_CANDIDATES } from '@/lib/mock-data';
import type { DiscoveryCandidate } from '@/lib/types';

export const metadata = { title: 'Discover' };

async function getCandidates(): Promise<DiscoveryCandidate[]> {
  if (isDemoMode()) return MOCK_CANDIDATES;

  const supabase = await createClient();
  // discovery_feed is a SECURITY DEFINER RPC (0002 migration) that excludes
  // already-swiped, blocked, and banned profiles and computes distance.
  const { data, error } = await supabase.rpc('get_discovery_feed', { p_limit: 30 });
  if (error || !data) return [];
  return data as DiscoveryCandidate[];
}

export default async function DiscoverPage() {
  const candidates = await getCandidates();

  return (
    <div className="px-0 py-6 sm:py-8">
      <div className="mx-auto max-w-md px-4">
        <PageHeader
          title="Tonight, near you"
          subtitle="Swipe right on people whose vibe matches yours."
        />
      </div>
      <SwipeDeck initialCandidates={candidates} />
    </div>
  );
}
