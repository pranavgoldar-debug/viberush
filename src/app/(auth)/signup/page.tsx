'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';
import { isDemoMode } from '@/lib/demo';
import { GoogleIcon } from '@/components/shared/google-icon';

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '', birthDate: '', city: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const isAdult = useMemo(() => {
    if (!form.birthDate) return true; // don't shout before they finish typing
    const b = new Date(form.birthDate);
    const cutoff = new Date();
    cutoff.setFullYear(cutoff.getFullYear() - 21);
    return b <= cutoff;
  }, [form.birthDate]);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!isAdult || !form.birthDate) {
      return setError('VibeRush is for adults 21 and over.');
    }

    setLoading(true);

    if (isDemoMode()) {
      await new Promise((r) => setTimeout(r, 700));
      router.push('/verify-email?demo=true');
      return;
    }

    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        emailRedirectTo: `${location.origin}/auth/callback?next=/profile/edit`,
        data: { full_name: form.name, birth_date: form.birthDate, city: form.city },
      },
    });
    setLoading(false);
    if (error) return setError(error.message);
    router.push('/verify-email');
  }

  async function handleGoogle() {
    if (isDemoMode()) return router.push('/discover');
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${location.origin}/auth/callback?next=/profile/edit` },
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-strong rounded-3xl p-7 sm:p-8"
    >
      <h1 className="font-display text-2xl font-bold">Find your crew for tonight</h1>
      <p className="mt-1 text-sm text-mute">Free to join. Verified, 21+ only.</p>

      <Button variant="glass" className="mt-6 w-full" type="button" onClick={handleGoogle}>
        <GoogleIcon className="h-4 w-4" /> Sign up with Google
      </Button>

      <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-widest text-mute">
        <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={handleSignup} className="space-y-4">
        <div>
          <label htmlFor="name" className="label-dark">Name</label>
          <Input id="name" required placeholder="What your friends call you" value={form.name} onChange={set('name')} />
        </div>
        <div>
          <label htmlFor="email" className="label-dark">Email</label>
          <Input id="email" type="email" autoComplete="email" required placeholder="you@nightowl.com" value={form.email} onChange={set('email')} />
        </div>
        <div>
          <label htmlFor="password" className="label-dark">Password</label>
          <Input id="password" type="password" autoComplete="new-password" required minLength={8} placeholder="8+ characters" value={form.password} onChange={set('password')} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="birthDate" className="label-dark">Birthday</label>
            <Input
              id="birthDate"
              type="date"
              required
              value={form.birthDate}
              onChange={set('birthDate')}
              className={!isAdult ? 'border-red-500/50' : undefined}
              aria-invalid={!isAdult}
            />
          </div>
          <div>
            <label htmlFor="city" className="label-dark">City</label>
            <Input id="city" required placeholder="Austin" value={form.city} onChange={set('city')} />
          </div>
        </div>

        {!isAdult && (
          <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            You must be 21 or older to join VibeRush.
          </p>
        )}
        {error && (
          <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </p>
        )}

        <Button className="w-full" size="lg" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create account'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-mute">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-neon-glow hover:underline">
          Log in
        </Link>
      </p>
    </motion.div>
  );
}
