import { PageHeader } from '@/components/app-shell/page-header';
import { ReportsQueue, type AdminReport } from '@/components/admin/reports-queue';
import { isDemoMode } from '@/lib/demo';
import { createClient } from '@/lib/supabase/server';
import { MOCK_ADMIN_REPORTS } from '@/lib/mock-data';

export default async function AdminReportsPage() {
  let reports: AdminReport[] = MOCK_ADMIN_REPORTS as AdminReport[];

  if (!isDemoMode()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from('reports')
      .select(
        'id, reason, details, status, created_at, reporter:profiles!reports_reporter_id_fkey(display_name), reported:profiles!reports_reported_id_fkey(username)',
      )
      .order('created_at', { ascending: false })
      .limit(100);
    reports = (data ?? []).map((r) => ({
      id: r.id as string,
      reason: r.reason as string,
      details: (r.details as string | null) ?? null,
      status: r.status as AdminReport['status'],
      created_at: r.created_at as string,
      reporter: (r.reporter as unknown as { display_name: string } | null)?.display_name ?? 'Unknown',
      reported: (r.reported as unknown as { username: string } | null)?.username ?? 'unknown',
    }));
  }

  return (
    <div>
      <PageHeader title="Reports" subtitle="Triage community reports — newest first." />
      <ReportsQueue initial={reports} />
    </div>
  );
}
