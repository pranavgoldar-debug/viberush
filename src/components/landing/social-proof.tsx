'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

const TESTIMONIALS = [
  {
    name: 'Priya N.', age: 26, city: 'London',
    quote: 'Moved for work and knew nobody. Three weekends on VibeRush and I have a standing Friday crew. The verification badge made me actually trust meeting up.',
    tag: 'New to the city',
  },
  {
    name: 'Marcus T.', age: 29, city: 'Berlin',
    quote: 'We were four people short for a club table. Posted the event, it filled in forty minutes, and two of those people are in our group chat permanently now.',
    tag: 'Group host',
  },
  {
    name: 'Sofia R.', age: 24, city: 'Barcelona',
    quote: 'I travel solo a lot. VibeRush is the first app where "want to check out the nightlife" doesn\'t get misread. Clear intentions, great people.',
    tag: 'Solo traveler',
  },
];

const FAQS = [
  {
    q: 'Is VibeRush a dating app?',
    a: "No — it's a companions app. People are here to find groups and partners for nights out: clubs, bars, karaoke, festivals. Some people do hit it off, but the product, matching, and community guidelines are built around going out together, not dating.",
  },
  {
    q: 'How does verification work?',
    a: 'You take a real-time selfie matching a randomized pose. Our review team compares it against your profile photos and confirms you appear 21+. Verified members get a badge, and you can filter discovery to verified-only.',
  },
  {
    q: 'What safety features are built in?',
    a: 'One-tap report and block on every profile, an optional emergency contact who can receive your night\'s plan, community guidelines enforced by a moderation team, and private groups for invite-only crews.',
  },
  {
    q: 'Do I have to be 21?',
    a: 'Yes. VibeRush is strictly 21+ everywhere we operate, even where local nightlife ages are lower. Your birth date is checked at signup and again during verification.',
  },
  {
    q: 'Is it free?',
    a: 'Core matching, groups, events, and chat are free. Rush+ adds unlimited swipes, super likes, and seeing who liked you — but you can have a full night out without paying a cent.',
  },
];

export function SocialProof() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      <section id="stories" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="chip chip-active mb-4">Stories from the night</p>
          <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Strangers at 8pm,<br /><span className="text-rush">crew by midnight</span>
          </h2>
        </motion.div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <motion.figure
              key={t.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="glass flex flex-col p-6"
            >
              <span className="chip mb-4 w-fit">{t.tag}</span>
              <blockquote className="flex-1 text-sm leading-relaxed text-ink/90">&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <Avatar name={t.name} src={`https://api.dicebear.com/9.x/adventurer/svg?seed=${t.name}&backgroundColor=1e1b2e`} size={36} verified />
                <div className="text-sm">
                  <p className="font-semibold">{t.name}, {t.age}</p>
                  <p className="text-xs text-mute">{t.city}</p>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-3xl px-4 py-24 sm:px-6">
        <h2 className="text-center font-display text-4xl font-bold tracking-tight">
          Questions, <span className="text-rush">answered</span>
        </h2>
        <div className="mt-10 space-y-3">
          {FAQS.map((f, i) => (
            <div key={f.q} className="glass overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="focus-neon flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
                aria-expanded={openFaq === i}
              >
                <span className="font-semibold">{f.q}</span>
                <ChevronDown size={18} className={`shrink-0 text-mute transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
              </button>
              <motion.div
                initial={false}
                animate={{ height: openFaq === i ? 'auto' : 0, opacity: openFaq === i ? 1 : 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <p className="px-6 pb-5 text-sm leading-relaxed text-mute">{f.a}</p>
              </motion.div>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative mx-auto max-w-6xl overflow-hidden px-4 pb-28 sm:px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="glass-strong relative overflow-hidden rounded-4xl px-6 py-16 text-center sm:px-12"
        >
          <div className="absolute inset-0 bg-rush-radial" aria-hidden />
          <h2 className="relative font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Tonight is <span className="text-rush">already happening.</span>
          </h2>
          <p className="relative mx-auto mt-4 max-w-md text-mute">
            People near you are matching, grouping up, and heading out right now. Takes two minutes to join them.
          </p>
          <Link href="/signup" className="relative mt-8 inline-block">
            <Button size="lg">Create your free profile</Button>
          </Link>
        </motion.div>
      </section>
    </>
  );
}
