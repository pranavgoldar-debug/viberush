'use client';

import { motion } from 'framer-motion';
import { Zap, Users, CalendarHeart, MessageCircle, ShieldCheck, BellRing } from 'lucide-react';

const FEATURES = [
  {
    icon: Zap,
    title: 'Swipe into tonight',
    body: 'Match with people nearby who want the same kind of night — filter by distance, age, music, and vibe.',
    accent: 'text-neon',
  },
  {
    icon: Users,
    title: 'Party groups',
    body: 'Join a pre-game collective or build your own crew. Public squads or invite-only — your call.',
    accent: 'text-volt',
  },
  {
    icon: CalendarHeart,
    title: 'Events that fill themselves',
    body: 'Host rooftop sessions, karaoke nights, festival meetups. RSVPs, capacity, maps, and reminders built in.',
    accent: 'text-pulse',
  },
  {
    icon: MessageCircle,
    title: 'Real-time chat',
    body: 'One-to-one and group messaging with typing indicators, read receipts, and photo sharing.',
    accent: 'text-volt',
  },
  {
    icon: ShieldCheck,
    title: 'Safety-first by design',
    body: 'Selfie verification, one-tap report and block, emergency contact sharing, and a 21+ community.',
    accent: 'text-emerald-400',
  },
  {
    icon: BellRing,
    title: 'Never miss the moment',
    body: 'Match alerts, message pings, and "doors open in 2 hours" reminders so the night starts on time.',
    accent: 'text-neon',
  },
];

const HOW = [
  { step: 'Set your vibe', body: 'Pick your city, music, and the kind of nights you love. Verify with a selfie to earn your badge.' },
  { step: 'Match & group up', body: 'Swipe people nearby, join party groups, or RSVP straight into an event with open spots.' },
  { step: 'Plan it in chat', body: 'Lock the venue, time, and ride share together. Reminders keep everyone synced.' },
  { step: 'Go out, get home safe', body: 'Share an emergency contact, check in with your crew, and rate the night after.' },
];

export function Features() {
  return (
    <>
      <section id="features" className="relative mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="chip chip-active mb-4">The toolkit</p>
          <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Everything between <span className="text-rush">&ldquo;I&apos;m bored&rdquo;</span> and{' '}
            <span className="text-rush">&ldquo;best night ever&rdquo;</span>
          </h2>
        </motion.div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
              className="glass glass-hover p-6"
            >
              <f.icon className={`mb-4 ${f.accent}`} size={26} strokeWidth={1.8} />
              <h3 className="font-display text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mute">{f.body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="how" className="relative mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <p className="chip chip-active mb-4">From couch to club</p>
            <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
              Four steps to a <span className="text-rush">full crew</span>
            </h2>
            <p className="mt-4 text-mute">
              Most people open VibeRush at 6pm and have plans by 7. The flow is built for tonight, not next month.
            </p>
          </motion.div>

          <ol className="relative space-y-6 border-l border-line pl-8">
            {HOW.map((h, i) => (
              <motion.li
                key={h.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="relative"
              >
                <span className="absolute -left-[2.45rem] flex h-7 w-7 items-center justify-center rounded-full bg-rush-gradient text-xs font-bold text-white shadow-neon-sm">
                  {i + 1}
                </span>
                <h3 className="font-display text-lg font-semibold">{h.step}</h3>
                <p className="mt-1 text-sm leading-relaxed text-mute">{h.body}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
