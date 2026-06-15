'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { PageHeader } from '@/components/app-shell/page-header';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { MUSIC_GENRES } from '@/lib/constants';
import { cn } from '@/lib/utils';

export default function NewEventPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: '', description: '', venueName: '', address: '', city: '',
    startsAt: '', capacity: '', coverCharge: '', dressCode: '', isPublic: true,
  });
  const [genres, setGenres] = useState<string[]>([]);

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const toggleGenre = (g: string) =>
    setGenres((gs) => (gs.includes(g) ? gs.filter((x) => x !== g) : [...gs, g].slice(0, 5)));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          capacity: form.capacity ? Number(form.capacity) : null,
          coverCharge: form.coverCharge ? Number(form.coverCharge) : null,
          musicGenres: genres,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'The event could not be created. Check the fields and try again.');
      router.push(`/events/${data.id ?? ''}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:py-8">
      <Link href="/events" className="focus-neon mb-4 inline-flex items-center gap-1.5 rounded-lg text-sm text-mute hover:text-ink">
        <ArrowLeft size={15} /> All events
      </Link>
      <PageHeader title="Host an event" subtitle="Give people a reason to leave the house." />

      <form onSubmit={submit} className="glass-strong space-y-5 rounded-3xl p-6 sm:p-7">
        <div>
          <label htmlFor="title" className="label-dark">Event name</label>
          <Input id="title" required minLength={3} maxLength={100} placeholder="Rooftop Disco: Golden Hour Edition" value={form.title} onChange={set('title')} />
        </div>

        <div>
          <label htmlFor="description" className="label-dark">What&apos;s the plan?</label>
          <Textarea id="description" maxLength={2000} placeholder="Set the scene — music, schedule, what to bring…" value={form.description} onChange={set('description')} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="venueName" className="label-dark">Venue</label>
            <Input id="venueName" required placeholder="The Violet Crown Rooftop" value={form.venueName} onChange={set('venueName')} />
          </div>
          <div>
            <label htmlFor="address" className="label-dark">Address</label>
            <Input id="address" placeholder="614 Congress Ave" value={form.address} onChange={set('address')} />
          </div>
          <div>
            <label htmlFor="city" className="label-dark">City</label>
            <Input id="city" required placeholder="Austin" value={form.city} onChange={set('city')} />
          </div>
          <div>
            <label htmlFor="startsAt" className="label-dark">Date &amp; time</label>
            <Input id="startsAt" required type="datetime-local" value={form.startsAt} onChange={set('startsAt')} />
          </div>
          <div>
            <label htmlFor="capacity" className="label-dark">Capacity (optional)</label>
            <Input id="capacity" type="number" min={2} max={10000} placeholder="120" value={form.capacity} onChange={set('capacity')} />
          </div>
          <div>
            <label htmlFor="coverCharge" className="label-dark">Cover charge $ (optional)</label>
            <Input id="coverCharge" type="number" min={0} step="0.01" placeholder="15" value={form.coverCharge} onChange={set('coverCharge')} />
          </div>
        </div>

        <div>
          <label htmlFor="dressCode" className="label-dark">Dress code (optional)</label>
          <Input id="dressCode" placeholder="Smart casual — no flip-flops" value={form.dressCode} onChange={set('dressCode')} />
        </div>

        <div>
          <p className="label-dark">Sound (up to 5)</p>
          <div className="flex flex-wrap gap-2">
            {MUSIC_GENRES.map((g) => (
              <button
                key={g} type="button" onClick={() => toggleGenre(g)}
                aria-pressed={genres.includes(g)}
                className={cn('chip focus-neon capitalize transition-colors', genres.includes(g) && 'chip-active')}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-line bg-white/[0.03] px-4 py-3">
          <span>
            <span className="block text-sm font-semibold">Public event</span>
            <span className="block text-xs text-mute">Anyone nearby can find and RSVP. Turn off for invite-only.</span>
          </span>
          <input
            type="checkbox"
            checked={form.isPublic}
            onChange={(e) => setForm((f) => ({ ...f, isPublic: e.target.checked }))}
            className="h-5 w-9 cursor-pointer appearance-none rounded-full bg-white/15 transition-colors checked:bg-rush-gradient focus-neon
                       before:block before:h-4 before:w-4 before:translate-x-0.5 before:translate-y-0.5 before:rounded-full before:bg-white before:transition-transform checked:before:translate-x-[18px]"
          />
        </label>

        {error && (
          <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p>
        )}

        <Button size="lg" className="w-full" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Publish event'}
        </Button>
      </form>
    </div>
  );
}
