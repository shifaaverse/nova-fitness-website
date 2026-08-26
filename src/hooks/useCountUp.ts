import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger, registerGsap } from '@/lib/gsap'

interface UseCountUpOptions {
  end: number
  duration?: number
  start?: number
  suffix?: string
  prefix?: string
}

/** Animates a number into view via GSAP, triggered once by ScrollTrigger. */
export function useCountUp<T extends HTMLElement>({
  end,
  duration = 1.6,
  start = 0,
  suffix = '',
  prefix = '',
}: UseCountUpOptions) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    registerGsap()
    const counter = { value: start }
    node.textContent = `${prefix}${start}${suffix}`

    const tween = gsap.to(counter, {
      value: end,
      duration,
      ease: 'power2.out',
      paused: true,
      onUpdate: () => {
        node.textContent = `${prefix}${Math.round(counter.value).toLocaleString('en-GB')}${suffix}`
      },
    })

    const trigger = ScrollTrigger.create({
      trigger: node,
      start: 'top 85%',
      once: true,
      onEnter: () => tween.play(),
    })

    return () => {
      trigger.kill()
      tween.kill()
    }
  }, [end, duration, start, suffix, prefix])

  return ref
}
