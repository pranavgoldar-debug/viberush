'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { isDemoMode } from '@/lib/demo';

export default function VerifyEmailPage() {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass-strong rounded-3xl p-8 text-center">
      <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rush-gradient shadow-neon-sm">
        <Sparkles className="text-white" size={28} />
        <span className="absolute inset-0 rounded-full bg-neon/40 animate-ping" aria-hidden />
      </span>
      <h1 className="mt-5 font-display text-2xl font-bold">Verify your email</h1>
      <p className="mt-2 text-sm leading-relaxed text-mute">
        We sent a confirmation link to your inbox. Tap it to activate your account — then come back and build your profile.
      </p>
      <div className="mt-6 space-y-3">
        {isDemoMode() && (
          <Button className="w-full" size="lg" onClick={() => (location.href = '/discover')}>
            Continue in demo mode
          </Button>
        )}
        <Link href="/login" className="block text-sm font-semibold text-neon-glow hover:underline">
          Back to log in
        </Link>
      </div>
      <p className="mt-6 text-xs text-mute">
        Nothing arrived? Check spam, or wait 60 seconds and sign up again to resend.
      </p>
    </motion.div>
  );
}
