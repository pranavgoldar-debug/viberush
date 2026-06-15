import { Navbar } from '@/components/landing/navbar';
import { Hero } from '@/components/landing/hero';
import { Features } from '@/components/landing/features';
import { SocialProof } from '@/components/landing/social-proof';
import { Footer } from '@/components/landing/footer';

export default function LandingPage() {
  return (
    <main className="relative">
      <Navbar />
      <Hero />
      <Features />
      <SocialProof />
      <Footer />
    </main>
  );
}
