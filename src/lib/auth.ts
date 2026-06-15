import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isDemoMode } from '@/lib/demo';
import { MOCK_ME } from '@/lib/mock-data';
import type { Profile } from '@/lib/types';

// Server-side helper: resolve the signed-in profile (or the demo persona).
export async function getCurrentProfile(): Promise<Profile & { is_admin: boolean }> {
  if (isDemoMode()) return MOCK_ME as unknown as Profile & { is_admin: boolean };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile) redirect('/login');
  return profile;
}
