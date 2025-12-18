import { Header } from '@/components/landing/header'
import { Hero } from '@/components/landing/hero'
import { DemoSection } from '@/components/landing/demo-section'
import { TaglineSection } from '@/components/landing/tagline-section'
import { Features } from '@/components/landing/features'
import { HowItWorks } from '@/components/landing/how-it-works'
import { UseCases } from '@/components/landing/use-cases'
import { Pricing } from '@/components/landing/pricing'
import { CTASection } from '@/components/landing/cta-section'
import { Footer } from '@/components/landing/footer'

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <DemoSection />
        <TaglineSection />
        <Features />
        <HowItWorks />
        <UseCases />
        <Pricing />
        <CTASection />
      </main>
      <Footer />
    </div>
  )
}
