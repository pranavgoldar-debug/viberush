'use client';

import { useMemo, useState } from 'react';
import {
  AnimatePresence, motion, useMotionValue, useTransform,
} from 'framer-motion';
import {
  X, Heart, Star, MapPin, Music2, RotateCcw, SlidersHorizontal, MessagesSquare,
} from 'lucide-react';
import Link from 'next/link';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { EmptyState } from '@/components/ui/empty-state';
import { FilterSheet, type DiscoverFilters } from '@/components/discover/filter-sheet';
import { ACTIVITIES } from '@/lib/constants';
import type { DiscoveryCandidate } from '@/lib/types';

type Swipe = 'like' | 'pass' | 'super_like';

const activityLabel = (v: string) => ACTIVITIES.find((a) => a.value === v);

function SwipeCard({
  candidate,
  onSwipe,
  isTop,
  stackIndex,
}: {
  candidate: DiscoveryCandidate;
  onSwipe: (action: Swipe) => void;
  isTop: boolean;
  stackIndex: number;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-14, 14]);
  const likeOpacity = useTransform(x, [40, 140], [0, 1]);
  const passOpacity = useTransform(x, [-140, -40], [1, 0]);

  return (
    <motion.div
      className="absolute inset-0 touch-none"
      style={{
        x: isTop ? x : 0,
        rotate: isTop ? rotate : 0,
        scale: 1 - stackIndex * 0.04,
        y: stackIndex * 12,
        zIndex: 10 - stackIndex,
      }}
      drag={isTop ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDragEnd={(_, info) => {
        if (info.offset.x > 120) onSwipe('like');
        else if (info.offset.x < -120) onSwipe('pass');
      }}
      initial={{ scale: 0.92, opacity: 0 }}
      animate={{ opacity: 1, scale: 1 - stackIndex * 0.04 }}
      exit={{
        x: x.get() >= 0 ? 480 : -480,
        opacity: 0,
        rotate: x.get() >= 0 ? 18 : -18,
        transition: { duration: 0.28 },
      }}
    >
      <article className="glass-strong relative flex h-full flex-col overflow-hidden rounded-[1.75rem]">
        {/* Photo zone */}
        <div className="relative flex-1 bg-gradient-to-b from-neon-deep/30 via-slate2 to-onyx">
          <div className="absolute inset-0 flex items-center justify-center">
            <Avatar src={candidate.avatar_url} name={candidate.display_name} size={180} />
          </div>

          {/* Swipe verdict stamps */}
          {isTop && (
            <>
              <motion.span
                style={{ opacity: likeOpacity }}
                className="absolute left-5 top-5 -rotate-12 rounded-xl border-2 border-emerald-400 px-3 py-1 font-display text-xl font-extrabold uppercase tracking-widest text-emerald-300"
              >
                Vibe
              </motion.span>
              <motion.span
                style={{ opacity: passOpacity }}
                className="absolute right-5 top-5 rotate-12 rounded-xl border-2 border-red-400 px-3 py-1 font-display text-xl font-extrabold uppercase tracking-widest text-red-300"
              >
                Pass
              </motion.span>
            </>
          )}

          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-onyx to-transparent" aria-hidden />
        </div>

        {/* Info zone */}
        <div className="space-y-3 p-5">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-2xl font-bold">
              {candidate.display_name}, {candidate.age}
            </h2>
            {candidate.is_verified && <Badge tone="volt">Verified</Badge>}
          </div>

          <p className="flex items-center gap-1.5 text-xs text-mute">
            <MapPin size={13} className="text-neon-glow" />
            {candidate.distance_km != null ? `${candidate.distance_km} km away · ` : ''}
            {candidate.city}
          </p>

          {candidate.bio && <p className="text-sm leading-relaxed text-ink/90">{candidate.bio}</p>}

          <div className="flex flex-wrap gap-1.5">
            {candidate.activities.slice(0, 3).map((a) => {
              const item = activityLabel(a);
              return (
                <span key={a} className="chip chip-active">
                  {item?.emoji} {item?.label ?? a}
                </span>
              );
            })}
            {candidate.music_genres.slice(0, 3).map((g) => (
              <span key={g} className="chip">
                <Music2 size={11} /> {g}
              </span>
            ))}
          </div>
        </div>
      </article>
    </motion.div>
  );
}

export function SwipeDeck({ initialCandidates }: { initialCandidates: DiscoveryCandidate[] }) {
  const [deck, setDeck] = useState(initialCandidates);
  const [history, setHistory] = useState<DiscoveryCandidate[]>([]);
  const [match, setMatch] = useState<DiscoveryCandidate | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState<DiscoverFilters>({
    minAge: 21, maxAge: 40, maxDistance: 25, activities: [],
  });

  const visible = useMemo(
    () =>
      deck.filter(
        (c) =>
          c.age >= filters.minAge &&
          c.age <= filters.maxAge &&
          (c.distance_km == null || c.distance_km <= filters.maxDistance) &&
          (filters.activities.length === 0 ||
            c.activities.some((a) => filters.activities.includes(a))),
      ),
    [deck, filters],
  );

  const top = visible[0];

  async function swipe(action: Swipe) {
    if (!top) return;
    setHistory((h) => [top, ...h]);
    setDeck((d) => d.filter((c) => c.id !== top.id));

    // Persist + check for a mutual match. The API mocks a response in demo mode.
    try {
      const res = await fetch('/api/swipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ swipeeId: top.id, action }),
      });
      const data = await res.json();
      if (data.matched) setMatch(top);
    } catch {
      // Network hiccup — the swipe stays optimistic; nothing else to do.
    }
  }

  function undo() {
    const [last, ...rest] = history;
    if (!last) return;
    setHistory(rest);
    setDeck((d) => [last, ...d]);
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-mute">
          <span className="font-semibold text-ink">{visible.length}</span> people out tonight near you
        </p>
        <Button variant="glass" size="sm" onClick={() => setFiltersOpen(true)}>
          <SlidersHorizontal size={14} /> Filters
        </Button>
      </div>

      {/* Card stack */}
      <div className="relative h-[540px] sm:h-[580px]">
        <AnimatePresence>
          {visible.slice(0, 3).map((c, i) => (
            <SwipeCard key={c.id} candidate={c} isTop={i === 0} stackIndex={i} onSwipe={swipe} />
          ))}
        </AnimatePresence>

        {!top && (
          <EmptyState
            icon={RotateCcw}
            title="That's everyone for now"
            body="Widen your filters or check back later — new people join every night."
            action={
              <Button variant="outline" onClick={() => setFiltersOpen(true)}>
                Adjust filters
              </Button>
            }
          />
        )}
      </div>

      {/* Action row */}
      {top && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            onClick={undo}
            disabled={history.length === 0}
            className="focus-neon flex h-12 w-12 items-center justify-center rounded-full border border-line bg-white/[0.04] text-mute transition-all hover:text-ink disabled:opacity-30"
            aria-label="Undo last swipe"
          >
            <RotateCcw size={18} />
          </button>
          <button
            onClick={() => swipe('pass')}
            className="focus-neon flex h-16 w-16 items-center justify-center rounded-full border border-red-500/40 bg-red-500/10 text-red-300 transition-all hover:scale-105 hover:bg-red-500/20"
            aria-label="Pass"
          >
            <X size={26} />
          </button>
          <button
            onClick={() => swipe('super_like')}
            className="focus-neon flex h-12 w-12 items-center justify-center rounded-full border border-volt/40 bg-volt/10 text-volt-glow transition-all hover:scale-105 hover:bg-volt/20"
            aria-label="Super like"
          >
            <Star size={18} />
          </button>
          <button
            onClick={() => swipe('like')}
            className="focus-neon flex h-16 w-16 items-center justify-center rounded-full bg-rush-gradient text-white shadow-neon-sm transition-all hover:scale-105 hover:shadow-neon"
            aria-label="Like"
          >
            <Heart size={26} />
          </button>
        </div>
      )}

      <FilterSheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        filters={filters}
        onChange={setFilters}
      />

      {/* Match celebration */}
      <Modal open={!!match} onClose={() => setMatch(null)} title="It's a vibe! 🎉">
        {match && (
          <div className="flex flex-col items-center text-center">
            <div className="flex items-center -space-x-4">
              <Avatar name="You" size={72} className="ring-4 ring-neon/60 rounded-full" />
              <Avatar src={match.avatar_url} name={match.display_name} size={72} className="ring-4 ring-volt/60 rounded-full" />
            </div>
            <p className="mt-4 text-sm text-mute">
              You and <span className="font-semibold text-ink">{match.display_name}</span> liked each
              other. Plans for tonight start with a message.
            </p>
            <div className="mt-5 flex w-full gap-3">
              <Button variant="glass" className="flex-1" onClick={() => setMatch(null)}>
                Keep swiping
              </Button>
              <Link href="/chat" className="flex-1">
                <Button className="w-full">
                  <MessagesSquare size={16} /> Say hi
                </Button>
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
