'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Camera, Loader2 } from 'lucide-react';
import { PageHeader } from '@/components/app-shell/page-header';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { ACTIVITIES, MUSIC_GENRES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import { isDemoMode } from '@/lib/demo';
import { MOCK_ME } from '@/lib/mock-data';

export default function EditProfilePage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(MOCK_ME.avatar_url);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [form, setForm] = useState({
    display_name: MOCK_ME.display_name,
    bio: MOCK_ME.bio ?? '',
    city: MOCK_ME.city,
    instagram: MOCK_ME.social_links.instagram ?? '',
    spotify: MOCK_ME.social_links.spotify ?? '',
  });
  const [activities, setActivities] = useState<string[]>([...MOCK_ME.activities]);
  const [genres, setGenres] = useState<string[]>([...MOCK_ME.music_genres]);
  const [interests, setInterests] = useState(MOCK_ME.interests.join(', '));

  const toggle = (list: string[], setList: (v: string[]) => void, v: string, max: number) =>
    setList(list.includes(v) ? list.filter((x) => x !== v) : [...list, v].slice(0, max));

  function pickAvatar(file: File) {
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    if (isDemoMode()) {
      await new Promise((r) => setTimeout(r, 700));
      router.push('/profile');
      return;
    }

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return router.push('/login');

    let avatar_url: string | undefined;
    if (avatarFile) {
      const path = `${user.id}/${Date.now()}-${avatarFile.name}`;
      const { error: upErr } = await supabase.storage.from('avatars').upload(path, avatarFile, { upsert: true });
      if (upErr) {
        setSaving(false);
        return setError('The photo could not be uploaded. Try a smaller image.');
      }
      avatar_url = supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl;
    }

    const { error: updErr } = await supabase
      .from('profiles')
      .update({
        display_name: form.display_name,
        bio: form.bio,
        city: form.city,
        interests: interests.split(',').map((s) => s.trim()).filter(Boolean),
        music_genres: genres,
        activities,
        social_links: { instagram: form.instagram, spotify: form.spotify },
        onboarded: true,
        ...(avatar_url ? { avatar_url } : {}),
      })
      .eq('id', user.id);

    setSaving(false);
    if (updErr) return setError(updErr.message);
    router.push('/profile');
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:py-8">
      <Link href="/profile" className="focus-neon mb-4 inline-flex items-center gap-1.5 rounded-lg text-sm text-mute hover:text-ink">
        <ArrowLeft size={15} /> Your profile
      </Link>
      <PageHeader title="Edit profile" subtitle="Your profile is your first impression — make it land." />

      <form onSubmit={save} className="glass-strong space-y-6 rounded-3xl p-6 sm:p-7">
        {/* Avatar */}
        <div className="flex items-center gap-4">
          <div className="relative">
            <Avatar src={avatarPreview} name={form.display_name} size={80} />
            <label className="focus-neon absolute -bottom-1 -right-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-rush-gradient text-white shadow-neon-sm" aria-label="Change profile photo">
              <Camera size={14} />
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && pickAvatar(e.target.files[0])} />
            </label>
          </div>
          <p className="text-xs text-mute">A clear face photo gets 3× more matches. Verified photos get the badge.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="display_name" className="label-dark">Display name</label>
            <Input id="display_name" required maxLength={50} value={form.display_name} onChange={(e) => setForm((f) => ({ ...f, display_name: e.target.value }))} />
          </div>
          <div>
            <label htmlFor="city" className="label-dark">City</label>
            <Input id="city" required value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} />
          </div>
        </div>

        <div>
          <label htmlFor="bio" className="label-dark">Bio</label>
          <Textarea id="bio" maxLength={500} placeholder="What's your perfect night out?" value={form.bio} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))} />
          <p className="mt-1 text-right text-[11px] text-mute">{form.bio.length}/500</p>
        </div>

        <div>
          <p className="label-dark">Nightlife activities (up to 5)</p>
          <div className="flex flex-wrap gap-2">
            {ACTIVITIES.map((a) => (
              <button key={a.value} type="button" onClick={() => toggle(activities, setActivities, a.value, 5)}
                aria-pressed={activities.includes(a.value)}
                className={cn('chip focus-neon transition-colors', activities.includes(a.value) && 'chip-active')}>
                {a.emoji} {a.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="label-dark">Music genres (up to 6)</p>
          <div className="flex flex-wrap gap-2">
            {MUSIC_GENRES.map((g) => (
              <button key={g} type="button" onClick={() => toggle(genres, setGenres, g, 6)}
                aria-pressed={genres.includes(g)}
                className={cn('chip focus-neon capitalize transition-colors', genres.includes(g) && 'chip-active')}>
                {g}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="interests" className="label-dark">Interests (comma separated)</label>
          <Input id="interests" placeholder="djing, street food, travel" value={interests} onChange={(e) => setInterests(e.target.value)} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="instagram" className="label-dark">Instagram</label>
            <Input id="instagram" placeholder="@yourhandle" value={form.instagram} onChange={(e) => setForm((f) => ({ ...f, instagram: e.target.value }))} />
          </div>
          <div>
            <label htmlFor="spotify" className="label-dark">Spotify</label>
            <Input id="spotify" placeholder="your-username" value={form.spotify} onChange={(e) => setForm((f) => ({ ...f, spotify: e.target.value }))} />
          </div>
        </div>

        {error && <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p>}

        <div className="flex gap-3">
          <Link href="/profile" className="flex-1">
            <Button type="button" variant="ghost" className="w-full">Cancel</Button>
          </Link>
          <Button size="md" className="flex-1" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save changes'}
          </Button>
        </div>
      </form>
    </div>
  );
}
