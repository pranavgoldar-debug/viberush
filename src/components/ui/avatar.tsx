/* eslint-disable @next/next/no-img-element */
import { cn, initials } from '@/lib/utils';

export function Avatar({
  src,
  name,
  size = 40,
  verified = false,
  className,
}: {
  src?: string | null;
  name: string;
  size?: number;
  verified?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('relative shrink-0', className)} style={{ width: size, height: size }}>
      {src ? (
        <img
          src={src}
          alt={name}
          width={size}
          height={size}
          className="h-full w-full rounded-full object-cover ring-1 ring-line"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center rounded-full bg-rush-gradient text-xs font-bold text-white">
          {initials(name)}
        </div>
      )}
      {verified && (
        <span
          className="absolute -bottom-0.5 -right-0.5 flex items-center justify-center rounded-full bg-volt text-void ring-2 ring-void"
          style={{ width: size * 0.36, height: size * 0.36 }}
          title="Verified"
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-2/3 w-2/3" stroke="currentColor" strokeWidth={3.5}>
            <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      )}
    </div>
  );
}
