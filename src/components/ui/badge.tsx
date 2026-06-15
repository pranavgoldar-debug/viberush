import { cn } from '@/lib/utils';

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: React.ReactNode;
  tone?: 'neutral' | 'neon' | 'volt' | 'success' | 'danger';
  className?: string;
}) {
  const tones = {
    neutral: 'border-line bg-white/[0.04] text-mute',
    neon: 'border-neon/40 bg-neon/15 text-neon-glow',
    volt: 'border-volt/40 bg-volt/15 text-volt-glow',
    success: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    danger: 'border-red-500/40 bg-red-500/15 text-red-300',
  };
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold', tones[tone], className)}>
      {children}
    </span>
  );
}
