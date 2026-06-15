'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, MapPin, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';

const TICKER = [
  { name: 'Maya', text: 'found a salsa crew', city: 'Austin' },
  { name: 'Lucas', text: 'joined Festival Season Crew', city: 'Austin' },
  { name: 'Zoe', text: 'is hosting karaoke Tuesday', city: 'Austin' },
  { name: 'Dev', text: 'matched with 3 rooftop people', city: 'Austin' },
  { name: 'Amara', text: 'filled her pre-game group', city: 'East Austin' },
  { name: 'Felix', text: 'RSVPed to Comedy Crawl', city: 'Austin' },
];

const fade = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.21, 0.85, 0.3, 1] as const },
});

export function Hero() {
  return (
    <section className="relative overflow-hidden pb-20 pt-32 sm:pt-40">
      <div className="aurora" aria-hidden />
      <div className="dot-grid absolute inset-0" aria-hidden />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Copy */}
          <div>
            <motion.div {...fade(0)} className="chip chip-active mb-6 !text-xs">
              <Sparkles size={13} /> Now live in 12 cities
            </motion.div>

            <motion.h1
              {...fade(0.08)}
              className="font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl"
            >
              Never go out
              <br />
              <span className="text-rush">alone</span> again.
            </motion.h1>

            <motion.p {...fade(0.16)} className="mt-6 max-w-xl text-lg leading-relaxed text-mute">
              VibeRush matches you with verified people nearby who want the same night you do —
              clubs, rooftops, karaoke, festivals. Find your crew, plan it together, get home safe.
            </motion.p>

            <motion.div {...fade(0.24)} className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup">
                <Button size="lg" className="w-full sm:w-auto">
                  Find your crew tonight <ArrowRight size={18} />
                </Button>
              </Link>
              <a href="#how">
                <Button variant="glass" size="lg" className="w-full sm:w-auto">
                  See how it works
                </Button>
              </a>
            </motion.div>

            <motion.div {...fade(0.32)} className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-mute">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck size={16} className="text-volt" /> Selfie-verified profiles
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin size={16} className="text-neon" /> 21+ only, location-aware
              </span>
            </motion.div>
          </div>

          {/* Floating match card mock */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, rotate: 2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.9, delay: 0.2, ease: [0.21, 0.85, 0.3, 1] }}
            className="relative mx-auto w-full max-w-sm"
          >
            <div className="glass-strong animate-floaty relative overflow-hidden rounded-4xl p-1.5 shadow-neon">
              <div className="relative overflow-hidden rounded-[1.7rem] bg-gradient-to-b from-slate2 to-onyx p-6 pt-52">
                <div className="absolute inset-0 bg-[radial-gradient(70%_50%_at_50%_0%,rgba(168,85,247,0.4),transparent)]" />
                <div className="absolute left-1/2 top-10 -translate-x-1/2">
                  <Avatar name="Maya Castillo" src="https://api.dicebear.com/9.x/adventurer/svg?seed=mayanights&backgroundColor=1e1b2e" size={128} verified />
                </div>
                <div className="relative">
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-2xl font-bold">Maya, 27</span>
                    <span className="text-sm text-mute">1.2 km away</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-mute">
                    Salsa on Fridays, techno on Saturdays. New to Austin — show me where the locals go 💃
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {['🪩 Clubbing', '🎸 Live music', '🌮 Late-night food'].map((t) => (
                      <span key={t} className="chip">{t}</span>
                    ))}
                  </div>
                  <div className="mt-6 flex items-center justify-center gap-4">
                    <span className="glass flex h-12 w-12 items-center justify-center rounded-full text-xl">✕</span>
                    <span className="animate-pulseGlow flex h-16 w-16 items-center justify-center rounded-full bg-rush-gradient text-2xl shadow-neon">⚡</span>
                    <span className="glass flex h-12 w-12 items-center justify-center rounded-full text-xl">★</span>
                  </div>
                </div>
              </div>
            </div>
            {/* Match toast */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1.1, duration: 0.6 }}
              className="glass-strong absolute -right-3 top-8 hidden items-center gap-3 rounded-2xl px-4 py-3 sm:flex"
            >
              <span className="text-xl">🎉</span>
              <div>
                <p className="text-sm font-semibold">It&apos;s a vibe!</p>
                <p className="text-xs text-mute">You and Maya matched</p>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Live activity ticker — the pulse of the night */}
        <motion.div {...fade(0.5)} className="glass mt-20 overflow-hidden rounded-full py-3">
          <div className="animate-marquee flex w-max gap-10 whitespace-nowrap px-6">
            {[...TICKER, ...TICKER].map((t, i) => (
              <span key={i} className="inline-flex items-center gap-2 text-sm text-mute">
                <span className="h-1.5 w-1.5 animate-pulseGlow rounded-full bg-volt" />
                <strong className="text-ink">{t.name}</strong> {t.text}
                <span className="text-mute/60">· {t.city}</span>
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
