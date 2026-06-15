import { PageHeader } from '@/components/app-shell/page-header';
import { SettingsPanel } from '@/components/settings/settings-panel';
import { isDemoMode } from '@/lib/demo';
import { createClient } from '@/lib/supabase/server';

export const metadata = { title: 'Settings — VibeRush' };

export default async function SettingsPage() {
  let email = 'demo@viberush.app';
  if (!isDemoMode()) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    email = user?.email ?? email;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Settings" subtitle="Account, notifications, and the off switch." />
      <SettingsPanel email={email} />
    </div>
  );
}
