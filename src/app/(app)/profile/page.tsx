import Link from 'next/link';
import { Instagram, MapPin, Music2, Pencil, ShieldCheck, Sparkles } from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getCurrentProfile } from '@/lib/auth';
import { ageFromBirthDate } from '@/lib/utils';
import { ACTIVITIES } from '@/lib/constants';

export const metadata = { title: 'Your profile' };

export default async function ProfilePage() {
  const me = await getCurrentProfile();
  const age = ageFromBirthDate(me.birth_date);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-8">
      <div className="glass-strong overflow-hidden rounded-3xl">
        {/* Cover */}
        <div className="relative h-36 bg-gradient-to-r from-neon-deep/60 via-slate2 to-volt-deep/50 sm:h-44">
          <div className="dot-grid absolute inset-0" aria-hidden />
        </div>

        <div className="px-6 pb-7 sm:px-8">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
            <Avatar src={me.avatar_url} name={me.display_name} size={96} verified={me.is_verified} className="ring-4 ring-onyx rounded-full" />
            <Link href="/profile/edit">
              <Button variant="glass" size="sm"><Pencil size={14} /> Edit profile</Button>
            </Link>
          </div>

          <div className="mt-4">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-bold">{me.display_name}, {age}</h1>
              {me.is_verified ? (
                <Badge tone="volt"><ShieldCheck size={11} /> Verified</Badge>
              ) : (
                <Link href="/safety" className="focus-neon rounded-full">
                  <Badge tone="neutral">Get verified →</Badge>
                </Link>
              )}
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-mute">
              @{me.username} · <MapPin size={13} /> {me.city}{me.country ? `, ${me.country}` : ''}
            </p>
          </div>

          {me.bio && <p className="mt-4 text-sm leading-relaxed text-ink/90">{me.bio}</p>}

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <section className="glass rounded-2xl p-4" aria-labelledby="vibe-heading">
              <h2 id="vibe-heading" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-mute">
                <Sparkles size={12} /> Nightlife vibe
              </h2>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {me.activities.map((a) => {
                  const item = ACTIVITIES.find((x) => x.value === a);
                  return <span key={a} className="chip chip-active">{item?.emoji} {item?.label ?? a}</span>;
                })}
              </div>
            </section>

            <section className="glass rounded-2xl p-4" aria-labelledby="music-heading">
              <h2 id="music-heading" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-mute">
                <Music2 size={12} /> On rotation
              </h2>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {me.music_genres.map((g) => <span key={g} className="chip capitalize">{g}</span>)}
              </div>
            </section>
          </div>

          <section className="mt-4 glass rounded-2xl p-4" aria-labelledby="interests-heading">
            <h2 id="interests-heading" className="text-xs font-semibold uppercase tracking-wider text-mute">Interests</h2>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {me.interests.map((i) => <span key={i} className="chip capitalize">{i}</span>)}
            </div>
          </section>

          {Object.keys(me.social_links ?? {}).length > 0 && (
            <section className="mt-4 flex flex-wrap items-center gap-3" aria-label="Social links">
              {Object.entries(me.social_links).map(([k, v]) => (
                <span key={k} className="chip">
                  <Instagram size={12} className="text-neon-glow" /> <span className="capitalize">{k}:</span> {v as string}
                </span>
              ))}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
