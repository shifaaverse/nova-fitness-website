import { Suspense, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { useDeviceTier } from '@/hooks/useMediaQuery'
import { ConstellationField } from './three/LazyConstellationField'
import { Magnetic } from './Magnetic'
import { useLeadModal } from '@/context/LeadModalContext'

export function FreeTrialCTA() {
  const tier = useDeviceTier()
  const sectionRef = useRef<HTMLElement>(null)
  const [active, setActive] = useState(false)
  const { openLeadModal } = useLeadModal()

  useEffect(() => {
    const node = sectionRef.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), {
      threshold: 0.4,
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-t-[3px] border-primary bg-raised px-6 py-24 text-center sm:px-10 sm:py-32"
    >
      <div className="absolute inset-0">
        <Suspense fallback={null}>
          <ConstellationField className="absolute inset-0" tier={tier} intensify={active} interactive />
        </Suspense>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative z-10 mx-auto flex max-w-2xl flex-col items-center"
      >
        <h2 className="font-display text-4xl leading-[1.02] font-bold text-balance sm:text-6xl">
          Your First Week Is on Us
        </h2>
        <p className="mt-6 text-base text-muted sm:text-lg">No credit card · No commitment · No excuses</p>

        <Magnetic className="mt-9">
          <button
            type="button"
            data-cursor="start"
            onClick={() => openLeadModal({ type: 'free_trial' })}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-4 text-base font-semibold text-primary-foreground transition-transform duration-200 hover:scale-[1.03]"
          >
            Start your free trial <span aria-hidden>→</span>
          </button>
        </Magnetic>

        <p className="mt-5 text-xs tracking-wide text-muted uppercase">
          Join online in 2 minutes · Cancel anytime
        </p>
      </motion.div>
    </section>
  )
}
