import { PageHeader } from '@/components/app-shell/page-header';
import { VerificationQueue, type VerificationItem } from '@/components/admin/verification-queue';
import { isDemoMode } from '@/lib/demo';
import { createClient } from '@/lib/supabase/server';
import { MOCK_VERIFICATIONS } from '@/lib/mock-data';

export default async function AdminVerificationsPage() {
  let items: VerificationItem[] = MOCK_VERIFICATIONS as VerificationItem[];

  if (!isDemoMode()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from('verification_requests')
      .select('id, status, created_at, profile:profiles(id, display_name, username, avatar_url)')
      .eq('status', 'pending')
      .order('created_at', { ascending: true });
    items = (data ?? []).map((v) => ({
      id: v.id as string,
      status: v.status as VerificationItem['status'],
      created_at: v.created_at as string,
      profile: v.profile as unknown as VerificationItem['profile'],
    }));
  }

  return (
    <div>
      <PageHeader title="Verifications" subtitle="Approve or reject pending selfie checks." />
      <VerificationQueue initial={items} />
    </div>
  );
}
