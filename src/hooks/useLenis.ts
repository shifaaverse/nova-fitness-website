import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger, registerGsap } from '@/lib/gsap'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

let activeLenis: Lenis | null = null

/** Scrolls to a section in response to an explicit user click (e.g. a nav link) — never fired on a timer. */
export function scrollToSelector(selector: string) {
  const target = document.querySelector(selector)
  if (!target) return
  if (activeLenis) {
    activeLenis.scrollTo(target as HTMLElement, { duration: 1.2 })
  } else {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

/**
 * Smooths user-initiated scroll (wheel / trackpad / touch) and keeps
 * ScrollTrigger in sync. Lenis never calls scrollTo on its own — it only
 * interpolates the scroll position the user is already driving, so the
 * page never moves unless the user scrolls.
 */
export function useLenis() {
  const prefersReducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    registerGsap()

    const lenis = new Lenis({
      duration: prefersReducedMotion ? 0.1 : 1.05,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: !prefersReducedMotion,
      syncTouch: false,
      touchMultiplier: 1,
      wheelMultiplier: 1,
    })

    lenis.on('scroll', ScrollTrigger.update)
    activeLenis = lenis

    const onTick = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(onTick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(onTick)
      lenis.destroy()
      activeLenis = null
    }
  }, [prefersReducedMotion])
}
