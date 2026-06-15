import { Logo } from '@/components/shared/logo';
import Link from 'next/link';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <div className="aurora" aria-hidden />
      <div className="dot-grid absolute inset-0" aria-hidden />
      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        {children}
        <p className="mt-8 text-center text-xs text-mute">
          By continuing you confirm you are 21 or older and agree to our{' '}
          <Link href="/#faq" className="text-neon-glow underline-offset-2 hover:underline">
            Community Guidelines
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
