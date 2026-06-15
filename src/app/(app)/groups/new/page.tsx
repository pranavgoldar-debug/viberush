'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { PageHeader } from '@/components/app-shell/page-header';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const SUGGESTED_TAGS = ['pre-game', 'festivals', 'karaoke', 'bar crawl', 'techno', 'afrobeats', 'weeknight', 'rooftops', 'house parties', 'live music'];

export default function NewGroupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', description: '', city: '', privacy: 'public' as 'public' | 'private' });
  const [tags, setTags] = useState<string[]>([]);

  const toggleTag = (t: string) =>
    setTags((ts) => (ts.includes(t) ? ts.filter((x) => x !== t) : [...ts, t].slice(0, 5)));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, vibeTags: tags }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'The group could not be created. Check the fields and try again.');
      router.push(`/groups/${data.id ?? ''}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:py-8">
      <Link href="/groups" className="focus-neon mb-4 inline-flex items-center gap-1.5 rounded-lg text-sm text-mute hover:text-ink">
        <ArrowLeft size={15} /> All groups
      </Link>
      <PageHeader title="Create a group" subtitle="Build a crew that always answers the group chat." />

      <form onSubmit={submit} className="glass-strong space-y-5 rounded-3xl p-6 sm:p-7">
        <div>
          <label htmlFor="name" className="label-dark">Group name</label>
          <Input id="name" required minLength={3} maxLength={60} placeholder="East Side Pre-Game Collective" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
        </div>
        <div>
          <label htmlFor="description" className="label-dark">What&apos;s this crew about?</label>
          <Textarea id="description" maxLength={1000} placeholder="Who you are, what you do, and what new members should expect…" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
        </div>
        <div>
          <label htmlFor="city" className="label-dark">City</label>
          <Input id="city" required placeholder="Austin" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} />
        </div>

        <div>
          <p className="label-dark">Vibe tags (up to 5)</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_TAGS.map((t) => (
              <button key={t} type="button" onClick={() => toggleTag(t)} aria-pressed={tags.includes(t)}
                className={cn('chip focus-neon capitalize transition-colors', tags.includes(t) && 'chip-active')}>
                {t}
              </button>
            ))}
          </div>
        </div>

        <fieldset>
          <legend className="label-dark">Privacy</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {([
              { v: 'public', title: 'Public', body: 'Anyone can find and join instantly.' },
              { v: 'private', title: 'Private', body: 'People request to join; admins approve.' },
            ] as const).map((opt) => (
              <label key={opt.v} className={cn(
                'cursor-pointer rounded-2xl border px-4 py-3 transition-colors',
                form.privacy === opt.v ? 'border-neon/50 bg-neon/10' : 'border-line bg-white/[0.03] hover:border-white/20',
              )}>
                <input type="radio" name="privacy" value={opt.v} checked={form.privacy === opt.v}
                  onChange={() => setForm((f) => ({ ...f, privacy: opt.v }))} className="sr-only" />
                <span className="block text-sm font-semibold">{opt.title}</span>
                <span className="block text-xs text-mute">{opt.body}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {error && <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p>}

        <Button size="lg" className="w-full" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create group'}
        </Button>
      </form>
    </div>
  );
}
