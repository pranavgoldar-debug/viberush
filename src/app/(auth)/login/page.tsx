'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';
import { isDemoMode } from '@/lib/demo';
import { GoogleIcon } from '@/components/shared/google-icon';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (isDemoMode()) {
      // Demo mode: skip auth entirely so the product can be explored.
      await new Promise((r) => setTimeout(r, 600));
      router.push('/discover');
      return;
    }

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return setError(error.message);
    router.push('/discover');
    router.refresh();
  }

  async function handleGoogle() {
    if (isDemoMode()) return router.push('/discover');
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${location.origin}/auth/callback?next=/discover` },
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-strong rounded-3xl p-7 sm:p-8"
    >
      <h1 className="font-display text-2xl font-bold">Welcome back</h1>
      <p className="mt-1 text-sm text-mute">The night is young. Pick up where you left off.</p>

      <Button variant="glass" className="mt-6 w-full" type="button" onClick={handleGoogle}>
        <GoogleIcon className="h-4 w-4" /> Continue with Google
      </Button>

      <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-widest text-mute">
        <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label htmlFor="email" className="label-dark">Email</label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@nightowl.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="label-dark">Password</label>
            <Link href="/forgot-password" className="text-xs text-volt-glow hover:underline">
              Forgot password?
            </Link>
          </div>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </p>
        )}

        <Button className="w-full" size="lg" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Log in'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-mute">
        New here?{' '}
        <Link href="/signup" className="font-semibold text-neon-glow hover:underline">
          Create an account
        </Link>
      </p>
    </motion.div>
  );
}
