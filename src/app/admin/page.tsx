import { Users, Heart, CalendarHeart, Flag, BadgeCheck, MessagesSquare } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/app-shell/page-header';
import { isDemoMode } from '@/lib/demo';
import { createClient } from '@/lib/supabase/server';
import { MOCK_ADMIN_REPORTS } from '@/lib/mock-data';
import { formatRelative } from '@/lib/utils';

async function getStats() {
  if (isDemoMode()) {
    return { users: 12840, matches: 4312, events: 318, openReports: 2, pendingVerifications: 2, messages: 96211 };
  }
  const supabase = await createClient();
  const [users, matches, events, openReports, pendingVerifications, messages] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('matches').select('*', { count: 'exact', head: true }),
    supabase.from('events').select('*', { count: 'exact', head: true }),
    supabase.from('reports').select('*', { count: 'exact', head: true }).eq('status', 'open'),
    supabase.from('verification_requests').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('messages').select('*', { count: 'exact', head: true }),
  ]);
  return {
    users: users.count ?? 0,
    matches: matches.count ?? 0,
    events: events.count ?? 0,
    openReports: openReports.count ?? 0,
    pendingVerifications: pendingVerifications.count ?? 0,
    messages: messages.count ?? 0,
  };
}

export default async function AdminOverviewPage() {
  const stats = await getStats();

  const cards = [
    { label: 'Members', value: stats.users.toLocaleString(), icon: Users, tint: 'bg-neon/15 text-neon-glow' },
    { label: 'Matches', value: stats.matches.toLocaleString(), icon: Heart, tint: 'bg-pulse/15 text-pulse' },
    { label: 'Events', value: stats.events.toLocaleString(), icon: CalendarHeart, tint: 'bg-volt/15 text-volt-glow' },
    { label: 'Messages', value: stats.messages.toLocaleString(), icon: MessagesSquare, tint: 'bg-white/10 text-ink' },
    { label: 'Open reports', value: stats.openReports.toLocaleString(), icon: Flag, tint: 'bg-amber-400/15 text-amber-300' },
    { label: 'Pending verifications', value: stats.pendingVerifications.toLocaleString(), icon: BadgeCheck, tint: 'bg-emerald-400/15 text-emerald-300' },
  ];

  const recentReports = isDemoMode() ? MOCK_ADMIN_REPORTS.slice(0, 3) : [];

  return (
    <div>
      <PageHeader title="Overview" subtitle="Community health at a glance." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <Card key={c.label} className="flex items-center gap-4">
            <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${c.tint}`}>
              <c.icon size={22} />
            </span>
            <div>
              <p className="font-display text-2xl font-bold">{c.value}</p>
              <p className="text-[13px] text-mute">{c.label}</p>
            </div>
          </Card>
        ))}
      </div>

      {recentReports.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-3 font-display text-lg font-semibold">Latest reports</h2>
          <div className="space-y-2.5">
            {recentReports.map((r) => (
              <Card key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    <span className="text-mute">{r.reporter}</span> reported{' '}
                    <span className="font-semibold">@{r.reported}</span>
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-[13px] text-mute">{r.details}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge tone={r.status === 'open' ? 'danger' : r.status === 'under_review' ? 'volt' : 'success'}>
                    {r.status.replace('_', ' ')}
                  </Badge>
                  <span className="text-[11px] text-mute">{formatRelative(r.created_at)}</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
