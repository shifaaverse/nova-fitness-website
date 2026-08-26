import { useCountUp } from '@/hooks/useCountUp'

function StatItem({ end, suffix, label }: { end: number; suffix: string; label: string }) {
  const ref = useCountUp<HTMLSpanElement>({ end, suffix, duration: 1.4 })
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-0.5 px-4 py-4 text-center sm:flex-row sm:gap-2.5 sm:py-0">
      <span ref={ref} className="font-display text-xl font-bold text-primary-foreground sm:text-2xl">
        0{suffix}
      </span>
      <span className="text-[11px] font-medium tracking-[0.08em] text-primary-foreground/70 uppercase sm:text-xs">
        {label}
      </span>
    </div>
  )
}

export function StatsStrip() {
  return (
    <section aria-label="NOVA GYM at a glance" className="w-full bg-primary">
      <div className="mx-auto grid max-w-[1480px] grid-cols-2 divide-y divide-primary-foreground/15 sm:flex sm:h-20 sm:grid-cols-none sm:divide-x sm:divide-y-0">
        <StatItem end={2500} suffix="+" label="Members" />
        <StatItem end={40} suffix="+" label="Classes/Week" />
        <StatItem end={3} suffix="" label="Floors" />
        <div className="flex flex-1 flex-col items-center justify-center gap-0.5 px-4 py-4 text-center sm:flex-row sm:gap-2.5 sm:py-0">
          <span className="font-display text-xl font-bold text-primary-foreground sm:text-2xl">6am–10pm</span>
          <span className="text-[11px] font-medium tracking-[0.08em] text-primary-foreground/70 uppercase sm:text-xs">
            Open Daily
          </span>
        </div>
      </div>
    </section>
  )
}
