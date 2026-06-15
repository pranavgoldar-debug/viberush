import Link from 'next/link';
import { cn } from '@/lib/utils';

export function Logo({ className, href = '/' }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn('group inline-flex items-center gap-2 focus-neon rounded-lg', className)}>
      <span className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-rush-gradient shadow-neon-sm transition-shadow group-hover:shadow-neon">
        {/* equalizer mark */}
        <span className="flex h-4 items-end gap-[3px]">
          <span className="w-[3px] rounded-full bg-white/90 animate-equalizer" style={{ animationDelay: '0ms' }} />
          <span className="w-[3px] rounded-full bg-white/90 animate-equalizer" style={{ animationDelay: '180ms' }} />
          <span className="w-[3px] rounded-full bg-white/90 animate-equalizer" style={{ animationDelay: '360ms' }} />
        </span>
      </span>
      <span className="font-display text-lg font-bold tracking-tight">
        Vibe<span className="text-rush">Rush</span>
      </span>
    </Link>
  );
}
