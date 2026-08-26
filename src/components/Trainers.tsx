import { motion } from 'motion/react'
import { PHOTO, unsplashSrcSet, unsplashUrl } from '@/lib/images'
import mayaFields400 from '@/assets/trainers/maya-fields-400.webp'
import mayaFields640 from '@/assets/trainers/maya-fields-640.webp'
import mayaFields900 from '@/assets/trainers/maya-fields-900.webp'

// Remote (Unsplash, resized on the fly) or a locally bundled, pre-optimized WebP.
type TrainerPhoto = { kind: 'remote'; id: string } | { kind: 'local'; src: string; srcSet: string }

interface Trainer {
  name: string
  specialty: string
  bio: string
  photo: TrainerPhoto
  alt: string
}

const TRAINERS: Trainer[] = [
  {
    name: 'Jordan Pace',
    specialty: 'Strength & Conditioning',
    bio: 'Ten years coaching barbell fundamentals — builds programmes that make heavy days feel routine.',
    photo: { kind: 'remote', id: PHOTO.trainerMale },
    alt: 'Male personal trainer in black athletic wear, confident pose against a dark wall',
  },
  {
    name: 'Maya Fields',
    specialty: 'HIIT & Boxing',
    bio: 'Former competitive athlete who turns pad work and intervals into the best hour of your day.',
    photo: {
      kind: 'local',
      src: mayaFields640,
      srcSet: `${mayaFields400} 400w, ${mayaFields640} 640w, ${mayaFields900} 900w`,
    },
    alt: 'Female fitness coach with an athletic build, focused, confident expression, lifting a dumbbell in a dimly lit gym',
  },
  {
    name: 'Theo Marsh',
    specialty: 'Strength Coach',
    bio: 'Lives on the strength floor — technique-first coaching for lifters chasing real numbers.',
    photo: { kind: 'remote', id: PHOTO.trainerStrength },
    alt: 'Male strength coach standing beside a weights rack in a dark gym with editorial lighting',
  },
]

export function Trainers() {
  return (
    <section className="bg-background px-6 py-24 sm:px-10 sm:py-32">
      <div className="mx-auto max-w-[1480px]">
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="font-display text-4xl font-bold sm:text-6xl"
        >
          Our Coaches
        </motion.h2>

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {TRAINERS.map((trainer, index) => (
            <motion.article
              key={trainer.name}
              data-cursor="view"
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, delay: index * 0.1, ease: 'easeOut' }}
              className="group overflow-hidden rounded-2xl border border-border bg-surface transition-colors duration-300 hover:border-primary"
            >
              <div className="aspect-square overflow-hidden">
                <img
                  src={
                    trainer.photo.kind === 'remote'
                      ? unsplashUrl(trainer.photo.id, { width: 640, quality: 70, height: 640 })
                      : trainer.photo.src
                  }
                  srcSet={
                    trainer.photo.kind === 'remote'
                      ? unsplashSrcSet(trainer.photo.id, [400, 640, 900])
                      : trainer.photo.srcSet
                  }
                  sizes="(min-width: 640px) 33vw, 100vw"
                  alt={trainer.alt}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                />
              </div>
              <div className="p-6">
                <h3 className="font-display text-xl font-bold">{trainer.name}</h3>
                <span className="mt-2 inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary uppercase">
                  {trainer.specialty}
                </span>
                <p className="mt-4 text-sm leading-relaxed text-muted">{trainer.bio}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
