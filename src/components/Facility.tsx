import { useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { gsap } from '@/lib/gsap'
import { unsplashUrl, unsplashSrcSet } from '@/lib/images'

interface FacilityItem {
  title: string
  detail: string
  meta: string
  image: string
  alt: string
}

const FACILITIES: FacilityItem[] = [
  {
    title: 'Strength Floor',
    detail: 'Free weights, power racks, deadlift platforms',
    meta: '12,000 sq ft',
    image: 'photo-1734630341082-0fec0e10126c',
    alt: 'Rack of dumbbells under dramatic blue-toned gym lighting',
  },
  {
    title: 'Cardio Deck',
    detail: '100+ machines, live performance tracking, skylight-lit',
    meta: '',
    image: 'photo-1693214674451-d6bd02e642d1',
    alt: 'Wide gym floor lined with cardio and resistance machines',
  },
  {
    title: 'Studios',
    detail: '3 dedicated spaces for group classes, sprung floors, full AV',
    meta: '',
    image: 'photo-1637870473618-8c9fa7d11f0a',
    alt: 'Dark group fitness studio set up for a spin class',
  },
]

function FacilityRow({ item, index }: { item: FacilityItem; index: number }) {
  const rowRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLDivElement>(null)
  const quickX = useRef<ReturnType<typeof gsap.quickTo> | null>(null)

  useEffect(() => {
    const row = rowRef.current
    const image = imageRef.current
    if (!row || !image) return
    if (!window.matchMedia('(pointer: fine)').matches) return

    quickX.current = gsap.quickTo(image, 'x', { duration: 0.6, ease: 'power3.out' })

    const onMove = (event: PointerEvent) => {
      const rect = row.getBoundingClientRect()
      const relX = (event.clientX - rect.left) / rect.width - 0.5
      quickX.current?.(relX * 24)
    }

    row.addEventListener('pointermove', onMove)
    return () => row.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <motion.div
      ref={rowRef}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.6, delay: index * 0.08, ease: 'easeOut' }}
      className="group relative flex flex-col gap-4 overflow-hidden border-b border-border px-2 py-10 transition-colors duration-500 hover:bg-raised sm:flex-row sm:items-center sm:justify-between sm:gap-10 sm:px-6 sm:py-14"
    >
      <div
        ref={imageRef}
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-[-6%] hidden h-[78%] w-[320px] -translate-y-1/2 scale-95 overflow-hidden rounded-2xl opacity-0 transition-[opacity,transform] duration-500 ease-out group-hover:scale-100 group-hover:opacity-100 sm:block"
      >
        <img
          src={unsplashUrl(item.image, { width: 700, quality: 65 })}
          srcSet={unsplashSrcSet(item.image, [400, 700, 900])}
          sizes="320px"
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(to right, rgba(23,23,23,0.9), transparent 45%)' }}
        />
      </div>

      <h3 className="relative z-10 font-display text-3xl font-bold transition-colors duration-300 group-hover:text-primary sm:text-5xl">
        {item.title}
      </h3>

      <div className="relative z-10 flex max-w-md flex-col gap-2 sm:items-end sm:text-right">
        <p className="text-sm leading-relaxed text-muted sm:text-base">{item.detail}</p>
        {item.meta && <span className="text-xs font-medium tracking-[0.1em] text-muted uppercase">{item.meta}</span>}
      </div>

      <ArrowUpRight
        className="relative z-10 size-6 shrink-0 text-primary transition-transform duration-300 group-hover:translate-x-1.5 group-hover:-translate-y-1.5 sm:size-8"
        aria-hidden
      />
    </motion.div>
  )
}

export function Facility() {
  return (
    <section id="facility" className="bg-background px-6 py-24 sm:px-10 sm:py-32">
      <div className="mx-auto max-w-[1480px]">
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="font-display text-4xl font-bold sm:text-6xl"
        >
          The Facility
        </motion.h2>

        <div className="mt-12 border-t border-border">
          {FACILITIES.map((item, index) => (
            <FacilityRow key={item.title} item={item} index={index} />
          ))}
        </div>
      </div>
    </section>
  )
}
