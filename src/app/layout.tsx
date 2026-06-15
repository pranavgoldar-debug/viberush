import type { Metadata, Viewport } from 'next';
import { Space_Grotesk, Inter } from 'next/font/google';
import './globals.css';

const display = Space_Grotesk({ subsets: ['latin'], variable: '--font-display' });
const body = Inter({ subsets: ['latin'], variable: '--font-body' });

export const metadata: Metadata = {
  title: { default: 'VibeRush — Never go out alone again', template: '%s · VibeRush' },
  description:
    'VibeRush connects you with verified nightlife companions, party groups, and events near you. Find your crew for tonight.',
  openGraph: {
    title: 'VibeRush — Never go out alone again',
    description: 'Find verified nightlife companions, party groups, and events near you.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#07060B',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${display.variable} ${body.variable} font-body min-h-dvh bg-void text-ink`}>
        {children}
      </body>
    </html>
  );
}
