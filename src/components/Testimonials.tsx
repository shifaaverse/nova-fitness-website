import { motion } from 'motion/react'
import { Star } from 'lucide-react'

interface Testimonial {
  quote: string
  name: string
  membership: string
}

const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "I've been a member for 2 years. The equipment is always available, the coaches are excellent, and the classes are genuinely challenging.",
    name: 'Marcus T.',
    membership: 'Full Access member',
  },
  {
    quote:
      "The 6am HIIT crowd is the reason I actually show up. It's the one hour of my day that's completely mine.",
    name: 'Priya S.',
    membership: 'All In member',
  },
  {
    quote:
      "Off-peak access fits my shift pattern perfectly, and the strength floor has never once been too crowded to train properly.",
    name: 'Daniel K.',
    membership: 'Flex member',
  },
]

export function Testimonials() {
  return (
    <section className="bg-raised px-6 py-24 sm:px-10 sm:py-32">
      <div className="mx-auto max-w-[1480px]">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {TESTIMONIALS.map((testimonial, index) => (
            <motion.figure
              key={testimonial.name}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, delay: index * 0.1, ease: 'easeOut' }}
              className="flex flex-col rounded-2xl border border-border bg-surface p-8"
            >
              <div className="flex gap-1" aria-hidden>
                {Array.from({ length: 5 }).map((_, starIndex) => (
                  <Star key={starIndex} className="size-4 fill-primary text-primary" />
                ))}
              </div>
              <blockquote className="mt-5 flex-1 text-base leading-relaxed text-foreground italic">
                “{testimonial.quote}”
              </blockquote>
              <figcaption className="mt-6 text-sm">
                <span className="font-semibold text-foreground">{testimonial.name}</span>
                <span className="text-muted"> · {testimonial.membership}</span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  )
}
