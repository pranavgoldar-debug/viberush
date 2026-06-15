import { PageHeader } from '@/components/app-shell/page-header';
import { NotificationList } from '@/components/notifications/notification-list';
import { isDemoMode } from '@/lib/demo';
import { MOCK_NOTIFICATIONS } from '@/lib/mock-data';
import { createClient } from '@/lib/supabase/server';
import { getCurrentProfile } from '@/lib/auth';
import type { AppNotification } from '@/lib/types';

export const metadata = { title: 'Notifications — VibeRush' };

export default async function NotificationsPage() {
  let notifications: AppNotification[] = MOCK_NOTIFICATIONS;

  if (!isDemoMode()) {
    const me = await getCurrentProfile();
    const supabase = await createClient();
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('profile_id', me.id)
      .order('created_at', { ascending: false })
      .limit(50);
    notifications = (data as AppNotification[]) ?? [];
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Notifications" subtitle="Matches, messages, and plans — all in one feed." />
      <NotificationList initial={notifications} />
    </div>
  );
}
