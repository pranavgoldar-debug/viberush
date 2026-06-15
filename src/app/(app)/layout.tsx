import { AppShell } from '@/components/app-shell/app-shell';
import { getCurrentProfile } from '@/lib/auth';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const me = await getCurrentProfile();
  return <AppShell me={me}>{children}</AppShell>;
}
