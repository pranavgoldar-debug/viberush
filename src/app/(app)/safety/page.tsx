import { PageHeader } from '@/components/app-shell/page-header';
import { SafetyCenter } from '@/components/safety/safety-center';
import { isDemoMode } from '@/lib/demo';
import { createClient } from '@/lib/supabase/server';
import { getCurrentProfile } from '@/lib/auth';

export const metadata = { title: 'Safety — VibeRush' };

export default async function SafetyPage() {
  const me = await getCurrentProfile();

  let blocked: { id: string; display_name: string; avatar_url: string | null }[] = [];
  let emergencyContact: { name?: string; phone?: string; relationship?: string } | null = null;

  if (isDemoMode()) {
    emergencyContact = { name: 'Asha Rao', phone: '+1 (512) 555-0117', relationship: 'Roommate' };
  } else {
    const supabase = await createClient();
    const [{ data: blocks }, { data: profile }] = await Promise.all([
      supabase
        .from('blocks')
        .select('blocked:profiles!blocks_blocked_id_fkey(id, display_name, avatar_url)')
        .eq('blocker_id', me.id),
      supabase.from('profiles').select('emergency_contact').eq('id', me.id).single(),
    ]);
    blocked = (blocks ?? [])
      .map((b) => b.blocked as unknown as { id: string; display_name: string; avatar_url: string | null })
      .filter(Boolean);
    emergencyContact = (profile?.emergency_contact as typeof emergencyContact) ?? null;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Safety center"
        subtitle="Tools and ground rules so every night out ends as well as it starts."
      />
      <SafetyCenter
        isVerified={Boolean(me.is_verified)}
        initialEmergencyContact={emergencyContact}
        initialBlocked={blocked}
      />
    </div>
  );
}
