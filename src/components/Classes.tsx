import { motion } from 'motion/react'
import { Bike, Dumbbell, Flame, Flower2, Move, Swords, type LucideIcon } from 'lucide-react'
import { scrollToSelector } from '@/hooks/useLenis'

interface ClassItem {
  name: string
  description: string
  icon: LucideIcon
}

const CLASSES: ClassItem[] = [
  {
    name: 'HIIT',
    description: 'Short, brutal intervals that torch calories and build engine capacity fast.',
    icon: Flame,
  },
  {
    name: 'Strength & Conditioning',
    description: 'Barbell fundamentals and progressive overload, coached for real results.',
    icon: Dumbbell,
  },
  {
    name: 'Spin',
    description: 'Dark room, driving beats, and a leaderboard that keeps you honest.',
    icon: Bike,
  },
  {
    name: 'Boxing',
    description: 'Pad work and technique drills that sharpen power, speed and focus.',
    icon: Swords,
  },
  {
    name: 'Yoga',
    description: 'Controlled breathwork and deep mobility to balance the hard sessions.',
    icon: Flower2,
  },
  {
    name: 'Mobility',
    description: 'Joint-by-joint movement prep that keeps you training injury-free.',
    icon: Move,
  },
]

export function Classes() {
  return (
    <section id="classes" className="bg-background px-6 py-24 sm:px-10 sm:py-32">
      <div className="mx-auto max-w-[1480px]">
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="font-display text-4xl font-bold sm:text-6xl"
        >
          Train Every Way
        </motion.h2>

        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {CLASSES.map((item, index) => (
            <motion.article
              key={item.name}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, delay: (index % 3) * 0.08, ease: 'easeOut' }}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface p-7 transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-1.5 hover:border-primary hover:shadow-[0_0_40px_rgba(143,230,25,0.12)]"
            >
              <div>
                <item.icon className="size-8 text-primary" strokeWidth={1.75} aria-hidden />
                <h3 className="mt-6 font-display text-xl font-bold sm:text-2xl">{item.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{item.description}</p>
              </div>

              <a
                href="#classes"
                data-cursor="view"
                onClick={(event) => {
                  event.preventDefault()
                  scrollToSelector('#classes')
                }}
                className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-foreground"
              >
                View timetable
                <span className="transition-transform duration-300 group-hover:translate-x-1.5" aria-hidden>
                  →
                </span>
              </a>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
