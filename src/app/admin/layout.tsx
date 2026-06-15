import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ShieldHalf } from 'lucide-react';
import { getCurrentProfile } from '@/lib/auth';
import { Logo } from '@/components/shared/logo';
import { AdminNav } from '@/components/admin/admin-nav';

export const metadata = { title: 'Admin — VibeRush' };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const me = await getCurrentProfile();
  if (!me.is_admin) redirect('/discover');

  return (
    <div className="min-h-dvh bg-void text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-void/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/discover"><Logo /></Link>
            <span className="flex items-center gap-1.5 rounded-full border border-volt/40 bg-volt/10 px-2.5 py-0.5 text-[11px] font-semibold text-volt-glow">
              <ShieldHalf size={12} /> Admin
            </span>
          </div>
          <Link href="/discover" className="text-sm text-mute transition-colors hover:text-ink">
            ← Back to app
          </Link>
        </div>
        <AdminNav />
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
