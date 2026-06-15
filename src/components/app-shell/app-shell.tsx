'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Flame, Heart, MessagesSquare, CalendarHeart, UsersRound,
  Bell, Settings, ShieldCheck, LogOut, Gauge,
} from 'lucide-react';
import { Logo } from '@/components/shared/logo';
import { Avatar } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import { isDemoMode } from '@/lib/demo';

const NAV = [
  { href: '/discover', label: 'Discover', icon: Flame },
  { href: '/matches', label: 'Matches', icon: Heart },
  { href: '/chat', label: 'Chat', icon: MessagesSquare, badge: 7 },
  { href: '/events', label: 'Events', icon: CalendarHeart },
  { href: '/groups', label: 'Groups', icon: UsersRound },
];

const SECONDARY = [
  { href: '/notifications', label: 'Notifications', icon: Bell },
  { href: '/safety', label: 'Safety center', icon: ShieldCheck },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function AppShell({
  children,
  me,
}: {
  children: React.ReactNode;
  me: { display_name: string; username: string; avatar_url: string | null; is_verified: boolean; is_admin: boolean };
}) {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');

  async function signOut() {
    if (!isDemoMode()) await createClient().auth.signOut();
    location.href = '/';
  }

  return (
    <div className="relative min-h-dvh">
      <div className="aurora opacity-60" aria-hidden />

      {/* ── Desktop sidebar ─────────────────────────────── */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-line bg-onyx/70 backdrop-blur-2xl lg:flex">
        <div className="px-5 py-6">
          <Logo href="/discover" />
        </div>

        <nav className="flex-1 space-y-1 px-3" aria-label="Primary">
          {NAV.map(({ href, label, icon: Icon, badge }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? 'page' : undefined}
              className={cn(
                'focus-neon group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                isActive(href)
                  ? 'bg-neon/15 text-neon-glow shadow-neon-sm'
                  : 'text-mute hover:bg-white/[0.05] hover:text-ink',
              )}
            >
              <Icon size={18} />
              {label}
              {badge ? (
                <span className="ml-auto rounded-full bg-rush-gradient px-2 py-0.5 text-[10px] font-bold text-white">
                  {badge}
                </span>
              ) : null}
            </Link>
          ))}

          <div className="my-4 h-px bg-line" />

          {SECONDARY.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? 'page' : undefined}
              className={cn(
                'focus-neon flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                isActive(href) ? 'bg-neon/15 text-neon-glow' : 'text-mute hover:bg-white/[0.05] hover:text-ink',
              )}
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}

          {me.is_admin && (
            <Link
              href="/admin"
              className={cn(
                'focus-neon flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                pathname.startsWith('/admin') ? 'bg-volt/15 text-volt-glow' : 'text-mute hover:bg-white/[0.05] hover:text-ink',
              )}
            >
              <Gauge size={18} />
              Admin panel
            </Link>
          )}
        </nav>

        <div className="border-t border-line p-4">
          <div className="flex items-center gap-3">
            <Link href="/profile" className="focus-neon rounded-full">
              <Avatar src={me.avatar_url} name={me.display_name} size={40} verified={me.is_verified} />
            </Link>
            <div className="min-w-0 flex-1">
              <Link href="/profile" className="block truncate text-sm font-semibold hover:text-neon-glow">
                {me.display_name}
              </Link>
              <p className="truncate text-xs text-mute">@{me.username}</p>
            </div>
            <button
              onClick={signOut}
              className="focus-neon rounded-full p-2 text-mute transition-colors hover:bg-white/[0.06] hover:text-ink"
              aria-label="Log out"
              title="Log out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* ── Mobile top bar ──────────────────────────────── */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-line bg-void/80 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Logo href="/discover" />
        <div className="flex items-center gap-2">
          <Link href="/notifications" className="focus-neon relative rounded-full p-2 text-mute hover:text-ink" aria-label="Notifications">
            <Bell size={20} />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-pulse" aria-hidden />
          </Link>
          <Link href="/profile" className="focus-neon rounded-full" aria-label="Your profile">
            <Avatar src={me.avatar_url} name={me.display_name} size={32} verified={me.is_verified} />
          </Link>
        </div>
      </header>

      {/* ── Content ─────────────────────────────────────── */}
      <main className="relative z-10 pb-24 lg:ml-64 lg:pb-10">{children}</main>

      {/* ── Mobile bottom tab bar ───────────────────────── */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-onyx/80 backdrop-blur-2xl lg:hidden"
        aria-label="Primary"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="mx-auto flex max-w-md items-stretch justify-around">
          {NAV.map(({ href, label, icon: Icon, badge }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? 'page' : undefined}
              className={cn(
                'focus-neon relative flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors',
                isActive(href) ? 'text-neon-glow' : 'text-mute',
              )}
            >
              {isActive(href) && (
                <span className="absolute -top-px h-0.5 w-8 rounded-full bg-rush-gradient" aria-hidden />
              )}
              <span className="relative">
                <Icon size={21} />
                {badge ? (
                  <span className="absolute -right-2 -top-1 rounded-full bg-rush-gradient px-1.5 text-[9px] font-bold leading-4 text-white">
                    {badge}
                  </span>
                ) : null}
              </span>
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
