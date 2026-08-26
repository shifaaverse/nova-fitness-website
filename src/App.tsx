import { useCallback, useEffect, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { useLenis } from '@/hooks/useLenis'
import { ScrollTrigger } from '@/lib/gsap'
import { LeadModalProvider } from '@/context/LeadModalContext'
import { Loader } from './components/Loader'
import { CustomCursor } from './components/CustomCursor'
import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { StatsStrip } from './components/StatsStrip'
import { Classes } from './components/Classes'
import { Facility } from './components/Facility'
import { Membership } from './components/Membership'
import { Trainers } from './components/Trainers'
import { Testimonials } from './components/Testimonials'
import { FreeTrialCTA } from './components/FreeTrialCTA'
import { Footer } from './components/Footer'

function App() {
  const [loading, setLoading] = useState(true)
  const [ready, setReady] = useState(false)

  useLenis()

  const handleLoaderComplete = useCallback(() => {
    setLoading(false)
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 300)
    return () => window.clearTimeout(timer)
  }, [ready])

  return (
    <MotionConfig reducedMotion="user">
      <LeadModalProvider>
        {loading && <Loader onComplete={handleLoaderComplete} />}
        <CustomCursor />
        <Nav />
        <main>
          <Hero ready={ready} />
          <StatsStrip />
          <Classes />
          <Facility />
          <Membership />
          <Trainers />
          <Testimonials />
          <FreeTrialCTA />
        </main>
        <Footer />
      </LeadModalProvider>
    </MotionConfig>
  )
}

export default App
