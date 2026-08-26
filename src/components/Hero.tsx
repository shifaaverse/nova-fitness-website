import { Suspense, useEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useDeviceTier } from '@/hooks/useMediaQuery'
import { unsplashSrcSet, unsplashUrl, PHOTO } from '@/lib/images'
import { ConstellationField } from './three/LazyConstellationField'
import { Magnetic } from './Magnetic'
import { scrollToSelector } from '@/hooks/useLenis'
import { useLeadModal } from '@/context/LeadModalContext'

const STATS = [
  { value: '40+', label: 'classes/week' },
  { value: '2,500+', label: 'members' },
  { value: '6am–10pm', label: 'open daily' },
]

interface HeroProps {
  ready: boolean
}

export function Hero({ ready }: HeroProps) {
  const tier = useDeviceTier()
  const reducedMotion = usePrefersReducedMotion()
  const { openLeadModal } = useLeadModal()
  const labelRef = useRef<HTMLDivElement>(null)
  const lineRefs = useRef<HTMLSpanElement[]>([])
  const descRef = useRef<HTMLParagraphElement>(null)
  const ctaRef = useRef<HTMLDivElement>(null)
  const statsRef = useRef<HTMLDivElement>(null)
  const fieldWrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ready) return

    if (reducedMotion) {
      gsap.set(
        [labelRef.current, ...lineRefs.current, descRef.current, ctaRef.current, statsRef.current],
        { opacity: 1, y: 0 },
      )
      if (fieldWrapRef.current) fieldWrapRef.current.style.opacity = '1'
      return
    }

    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })
    tl.fromTo(labelRef.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 })
      .fromTo(
        lineRefs.current,
        { yPercent: 110 },
        { yPercent: 0, duration: 0.85, stagger: 0.1 },
        '-=0.25',
      )
      .fromTo(descRef.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6 }, '-=0.45')
      .fromTo(ctaRef.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5 }, '-=0.35')
      .fromTo(statsRef.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5 }, '-=0.3')

    if (fieldWrapRef.current) {
      gsap.to(fieldWrapRef.current, { opacity: 1, duration: 1.2, ease: 'power2.out', delay: 0.2 })
    }

    return () => {
      tl.kill()
    }
  }, [ready, reducedMotion])

  return (
    <section
      id="hero"
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-background pt-16"
    >
      <img
        src={unsplashUrl(PHOTO.heroFloor, { width: 1920, quality: 70 })}
        srcSet={unsplashSrcSet(PHOTO.heroFloor, [768, 1200, 1920, 2400])}
        sizes="100vw"
        alt="Moody, dramatically lit NOVA GYM training floor lined with rows of strength equipment"
        className="absolute inset-0 size-full object-cover"
        fetchPriority="high"
        decoding="async"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to right, rgba(13,13,13,0.95) 0%, rgba(13,13,13,0.65) 55%, rgba(13,13,13,0.3) 100%)',
        }}
      />
      <div
        ref={fieldWrapRef}
        className="absolute inset-0 opacity-0"
        style={{ opacity: reducedMotion ? 1 : undefined }}
      >
        <Suspense fallback={null}>
          <ConstellationField className="absolute inset-0" tier={tier} interactive />
        </Suspense>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1480px] px-6 sm:px-10">
        <div
          ref={labelRef}
          className="mb-6 flex items-center gap-2.5 text-xs font-medium tracking-[0.18em] text-muted uppercase sm:text-sm"
        >
          <span className="size-1.5 rounded-full bg-primary" aria-hidden />
          Gym &amp; Group Fitness — Shoreditch, London
        </div>

        <h1 className="font-display text-hero leading-[0.95] font-bold text-balance">
          {['Train Hard.', 'Recover Smart.', 'Repeat.'].map((line, index) => (
            <span key={line} className="block overflow-hidden">
              <span
                ref={(node) => {
                  if (node) lineRefs.current[index] = node
                }}
                className={`block ${index === 1 ? 'text-primary' : ''}`}
              >
                {line}
              </span>
            </span>
          ))}
        </h1>

        <p ref={descRef} className="mt-8 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
          State-of-the-art equipment, 40+ classes a week, and a community that shows up every day
        </p>

        <div ref={ctaRef} className="mt-10 flex flex-wrap items-center gap-4">
          <Magnetic>
            <button
              type="button"
              data-cursor="start"
              onClick={() => openLeadModal({ type: 'free_trial' })}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground transition-transform duration-200 hover:scale-[1.03] sm:text-base"
            >
              Start free trial <span aria-hidden>→</span>
            </button>
          </Magnetic>
          <Magnetic>
            <a
              href="#classes"
              onClick={(event) => {
                event.preventDefault()
                scrollToSelector('#classes')
              }}
              className="inline-flex items-center gap-2 rounded-full border border-border px-7 py-3.5 text-sm font-semibold text-foreground transition-colors duration-200 hover:border-primary hover:text-primary sm:text-base"
            >
              View classes
            </a>
          </Magnetic>
        </div>

        <div
          ref={statsRef}
          className="mt-14 flex max-w-lg flex-wrap gap-x-8 gap-y-4 border-t border-border/70 pt-6 sm:mt-16"
        >
          {STATS.map((stat) => (
            <div key={stat.label} className="flex flex-col">
              <span className="font-display text-xl font-bold sm:text-2xl">{stat.value}</span>
              <span className="text-xs tracking-wide text-muted uppercase">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
