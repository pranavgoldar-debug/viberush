import Link from 'next/link';
import { Logo } from '@/components/shared/logo';

const COLS = [
  {
    title: 'Product',
    links: [
      { label: 'Discover', href: '/discover' },
      { label: 'Events', href: '/events' },
      { label: 'Groups', href: '/groups' },
      { label: 'Rush+', href: '/signup' },
    ],
  },
  {
    title: 'Safety',
    links: [
      { label: 'Community guidelines', href: '/safety' },
      { label: 'Verification', href: '/safety' },
      { label: 'Report a problem', href: '/safety' },
      { label: 'Night-out checklist', href: '/safety' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '#' },
      { label: 'Careers', href: '#' },
      { label: 'Press', href: '#' },
      { label: 'Contact', href: '#' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-mute">
            The social platform for nightlife companions. Find your crew, plan the night, get home safe.
          </p>
          <p className="mt-6 text-xs text-mute/70">
            VibeRush is for adults 21 and over. Please drink responsibly and never drive impaired.
          </p>
        </div>
        {COLS.map((c) => (
          <div key={c.title}>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-wider text-mute">{c.title}</h4>
            <ul className="space-y-2.5">
              {c.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="focus-neon rounded text-sm text-mute transition-colors hover:text-ink">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-mute/70 sm:flex-row sm:px-6">
          <span>© {new Date().getFullYear()} VibeRush, Inc. All rights reserved.</span>
          <div className="flex gap-5">
            <Link href="#" className="hover:text-ink">Privacy</Link>
            <Link href="#" className="hover:text-ink">Terms</Link>
            <Link href="#" className="hover:text-ink">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
