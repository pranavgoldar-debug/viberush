'use client';

import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { ACTIVITIES } from '@/lib/constants';
import { cn } from '@/lib/utils';

export interface DiscoverFilters {
  minAge: number;
  maxAge: number;
  maxDistance: number;
  activities: string[];
}

function Range({
  id, label, value, min, max, suffix, onChange,
}: {
  id: string; label: string; value: number; min: number; max: number; suffix: string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="label-dark mb-0">{label}</label>
        <span className="text-xs font-semibold text-neon-glow">{value}{suffix}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="focus-neon h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-[#A855F7]"
      />
    </div>
  );
}

export function FilterSheet({
  open, onClose, filters, onChange,
}: {
  open: boolean;
  onClose: () => void;
  filters: DiscoverFilters;
  onChange: (f: DiscoverFilters) => void;
}) {
  const toggleActivity = (v: string) =>
    onChange({
      ...filters,
      activities: filters.activities.includes(v)
        ? filters.activities.filter((a) => a !== v)
        : [...filters.activities, v],
    });

  return (
    <Modal open={open} onClose={onClose} title="Discovery filters">
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <Range
            id="min-age" label="Min age" suffix="" min={21} max={60}
            value={filters.minAge}
            onChange={(v) => onChange({ ...filters, minAge: Math.min(v, filters.maxAge) })}
          />
          <Range
            id="max-age" label="Max age" suffix="" min={21} max={60}
            value={filters.maxAge}
            onChange={(v) => onChange({ ...filters, maxAge: Math.max(v, filters.minAge) })}
          />
        </div>

        <Range
          id="distance" label="Max distance" suffix=" km" min={1} max={100}
          value={filters.maxDistance}
          onChange={(v) => onChange({ ...filters, maxDistance: v })}
        />

        <div>
          <p className="label-dark">Tonight&apos;s vibe</p>
          <div className="flex flex-wrap gap-2">
            {ACTIVITIES.map((a) => (
              <button
                key={a.value}
                type="button"
                onClick={() => toggleActivity(a.value)}
                aria-pressed={filters.activities.includes(a.value)}
                className={cn('chip focus-neon transition-colors', filters.activities.includes(a.value) && 'chip-active')}
              >
                {a.emoji} {a.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            variant="ghost"
            className="flex-1"
            onClick={() => onChange({ minAge: 21, maxAge: 40, maxDistance: 25, activities: [] })}
          >
            Reset
          </Button>
          <Button className="flex-1" onClick={onClose}>
            Show people
          </Button>
        </div>
      </div>
    </Modal>
  );
}
