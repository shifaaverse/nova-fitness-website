import { useEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

interface LoaderProps {
  onComplete: () => void
}

/** Short cinematic NOVA loader. Never blocks below-the-fold content. */
export function Loader({ onComplete }: LoaderProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const lettersRef = useRef<HTMLSpanElement[]>([])
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    if (reducedMotion) {
      const timer = window.setTimeout(onComplete, 200)
      return () => window.clearTimeout(timer)
    }

    const letters = lettersRef.current
    const tl = gsap.timeline({
      onComplete,
    })

    tl.set(letters, { yPercent: 110, opacity: 0 })
      .set(barRef.current, { scaleX: 0 })
      .to(letters, {
        yPercent: 0,
        opacity: 1,
        duration: 0.55,
        stagger: 0.05,
        ease: 'power4.out',
      })
      .to(
        barRef.current,
        {
          scaleX: 1,
          duration: 0.65,
          ease: 'power2.inOut',
        },
        '-=0.25',
      )
      .to(root, {
        opacity: 0,
        duration: 0.4,
        ease: 'power2.inOut',
        delay: 0.15,
      })

    return () => {
      tl.kill()
    }
  }, [onComplete, reducedMotion])

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-6 bg-background"
      role="status"
      aria-label="NOVA GYM is loading"
    >
      <div className="overflow-hidden font-display text-4xl font-bold tracking-[0.15em] text-foreground sm:text-5xl">
        {'NOVA'.split('').map((letter, index) => (
          <span
            key={`${letter}-${index}`}
            ref={(node) => {
              if (node) lettersRef.current[index] = node
            }}
            className="inline-block"
          >
            {letter}
          </span>
        ))}
      </div>
      <div className="h-px w-40 overflow-hidden bg-border">
        <div ref={barRef} className="h-full w-full origin-left bg-primary" />
      </div>
    </div>
  )
}
