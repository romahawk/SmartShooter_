import { Navbar } from '@/components/navbar'
import { HeroSection } from '@/components/hero-section'
import { SocialProofSection } from '@/components/social-proof-section'
import { FeaturesSection } from '@/components/features-section'
import { DemoSection } from '@/components/demo-section'
import { HowItWorksSection } from '@/components/how-it-works-section'
import { BenefitsSection } from '@/components/benefits-section'
import { CTASection } from '@/components/cta-section'
import { Footer } from '@/components/footer'

export default function Home() {
  return (
    <>
      <Navbar />
      <main id="main" className="min-h-screen bg-background text-foreground">
        <HeroSection />
        <SocialProofSection />
        <FeaturesSection />
        <DemoSection />
        <HowItWorksSection />
        <BenefitsSection />
        <CTASection />
      </main>
      <Footer />
    </>
  )
}
