import { useEffect, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'
import { useMediaQuery } from '@/hooks/useMediaQuery'

type CursorState = 'default' | 'expand' | 'start' | 'view' | 'drag'

const LABELS: Record<CursorState, string> = {
  default: '',
  expand: '',
  start: 'START',
  view: 'VIEW',
  drag: 'DRAG',
}

/** Desktop-only refined cursor. Uses gsap.quickTo so pointer tracking never touches React state. */
export function CustomCursor() {
  const supportsFinePointer = useMediaQuery('(pointer: fine) and (hover: hover)')
  const cursorRef = useRef<HTMLDivElement>(null)
  const quickX = useRef<ReturnType<typeof gsap.quickTo> | null>(null)
  const quickY = useRef<ReturnType<typeof gsap.quickTo> | null>(null)
  const [state, setState] = useState<CursorState>('default')

  useEffect(() => {
    if (!supportsFinePointer) return
    document.documentElement.classList.add('cursor-none-desktop')
    return () => document.documentElement.classList.remove('cursor-none-desktop')
  }, [supportsFinePointer])

  useEffect(() => {
    if (!supportsFinePointer || !cursorRef.current) return

    quickX.current = gsap.quickTo(cursorRef.current, 'x', { duration: 0.35, ease: 'power3.out' })
    quickY.current = gsap.quickTo(cursorRef.current, 'y', { duration: 0.35, ease: 'power3.out' })

    const onMove = (event: PointerEvent) => {
      quickX.current?.(event.clientX)
      quickY.current?.(event.clientY)
    }

    const onOver = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null
      const explicit = target?.closest<HTMLElement>('[data-cursor]')
      if (explicit) {
        const value = explicit.dataset.cursor as CursorState
        setState(value in LABELS ? value : 'expand')
        return
      }
      const interactive = target?.closest('a, button, [role="button"], input, select, textarea')
      setState(interactive ? 'expand' : 'default')
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerover', onOver)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerover', onOver)
    }
  }, [supportsFinePointer])

  if (!supportsFinePointer) return null

  const expanded = state !== 'default'
  const hasLabel = LABELS[state].length > 0

  return (
    <div
      ref={cursorRef}
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[999] -translate-x-1/2 -translate-y-1/2 will-change-transform"
    >
      <div
        className="flex items-center justify-center rounded-full border border-primary/70 bg-primary/10 backdrop-blur-[1px] transition-[width,height,background-color] duration-200 ease-out"
        style={{
          width: expanded ? (hasLabel ? 64 : 44) : 10,
          height: expanded ? (hasLabel ? 64 : 44) : 10,
          backgroundColor: hasLabel ? 'rgba(143,230,25,0.92)' : undefined,
        }}
      >
        {hasLabel && (
          <span className="font-display text-[10px] font-bold tracking-[0.1em] text-primary-foreground">
            {LABELS[state]}
          </span>
        )}
      </div>
    </div>
  )
}
