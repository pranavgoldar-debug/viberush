import { PageHeader } from '@/components/app-shell/page-header';
import { UsersTable, type AdminUser } from '@/components/admin/users-table';
import { isDemoMode } from '@/lib/demo';
import { createClient } from '@/lib/supabase/server';
import { MOCK_CANDIDATES, MOCK_ME } from '@/lib/mock-data';

export default async function AdminUsersPage() {
  let users: AdminUser[];

  if (isDemoMode()) {
    users = [MOCK_ME, ...MOCK_CANDIDATES].map((p, i) => ({
      id: p.id,
      display_name: p.display_name,
      username: p.username,
      avatar_url: p.avatar_url ?? null,
      city: p.city,
      is_verified: Boolean(p.is_verified),
      is_banned: false,
      created_at: new Date(Date.now() - (i + 3) * 6 * 864e5).toISOString(),
    }));
  } else {
    const supabase = await createClient();
    const { data } = await supabase
      .from('profiles')
      .select('id, display_name, username, avatar_url, city, is_verified, is_banned, created_at')
      .order('created_at', { ascending: false })
      .limit(200);
    users = (data as AdminUser[]) ?? [];
  }

  return (
    <div>
      <PageHeader title="Users" subtitle="Search the member base and manage access." />
      <UsersTable initial={users} />
    </div>
  );
}
