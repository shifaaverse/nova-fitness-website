import { motion } from 'motion/react'
import { Check } from 'lucide-react'
import { Magnetic } from './Magnetic'
import { useLeadModal } from '@/context/LeadModalContext'

interface Plan {
  name: string
  price: string
  features: string[]
  featured?: boolean
}

const PLANS: Plan[] = [
  {
    name: 'Flex',
    price: '£35/mo',
    features: ['Off-peak access'],
  },
  {
    name: 'Full Access',
    price: '£55/mo',
    features: ['Unlimited gym access', '10 classes / mo'],
    featured: true,
  },
  {
    name: 'All In',
    price: '£89/mo',
    features: ['Unlimited gym access', 'Unlimited classes', '1 PT session / mo'],
  },
]

export function Membership() {
  const { openLeadModal } = useLeadModal()

  return (
    <section id="membership" className="bg-background px-6 py-24 sm:px-10 sm:py-32">
      <div className="mx-auto max-w-[1480px]">
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="font-display text-4xl font-bold sm:text-6xl"
        >
          Choose Your Plan
        </motion.h2>

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-3 sm:items-center">
          {PLANS.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, delay: index * 0.1, ease: 'easeOut' }}
              className={
                plan.featured
                  ? 'relative flex flex-col rounded-2xl border border-primary bg-raised p-8 shadow-[0_0_60px_rgba(143,230,25,0.16)] transition-transform duration-300 hover:-translate-y-2 sm:scale-105'
                  : 'relative flex flex-col rounded-2xl border border-border bg-surface p-8 transition-[transform,border-color] duration-300 hover:-translate-y-2 hover:border-primary/60'
              }
            >
              {plan.featured && (
                <span className="absolute -top-3.5 left-8 rounded-full bg-primary px-3 py-1 text-[11px] font-bold tracking-wide text-primary-foreground uppercase">
                  Best value
                </span>
              )}

              <h3 className="font-display text-2xl font-bold">{plan.name}</h3>
              <p className="mt-2 font-display text-4xl font-bold">
                {plan.price.replace('/mo', '')}
                <span className="text-base font-medium text-muted">/mo</span>
              </p>

              <ul className="mt-8 flex flex-1 flex-col gap-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2.5 text-sm text-foreground/90">
                    <Check className="size-4 shrink-0 text-primary" aria-hidden />
                    {feature}
                  </li>
                ))}
              </ul>

              <Magnetic className="mt-9 block w-full">
                <button
                  type="button"
                  data-cursor="start"
                  onClick={() => openLeadModal({ type: 'membership', plan: plan.name })}
                  className={
                    plan.featured
                      ? 'inline-flex w-full items-center justify-center rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition-transform duration-200 hover:scale-[1.02]'
                      : 'inline-flex w-full items-center justify-center rounded-full border border-border px-6 py-3.5 text-sm font-semibold transition-colors duration-200 hover:border-primary hover:text-primary'
                  }
                >
                  Choose {plan.name}
                </button>
              </Magnetic>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
