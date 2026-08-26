import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Dumbbell, Menu, X } from 'lucide-react'
import { scrollToSelector } from '@/hooks/useLenis'
import { useLeadModal } from '@/context/LeadModalContext'
import { Magnetic } from './Magnetic'

const LINKS = [
  { label: 'Classes', target: '#classes' },
  { label: 'Membership', target: '#membership' },
  { label: 'About', target: '#facility' },
  { label: 'Timetable', target: '#classes' },
]

export function Nav() {
  const [open, setOpen] = useState(false)
  const { openLeadModal } = useLeadModal()

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const handleNavigate = (target: string) => {
    setOpen(false)
    scrollToSelector(target)
  }

  const handleStartTrial = () => {
    setOpen(false)
    openLeadModal({ type: 'free_trial' })
  }

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
        <nav className="mx-auto flex h-16 max-w-[1480px] items-center justify-between px-6 sm:px-10">
          <a
            href="#hero"
            onClick={(event) => {
              event.preventDefault()
              handleNavigate('#hero')
            }}
            className="flex items-center gap-2.5"
            aria-label="NOVA GYM home"
          >
            <Dumbbell className="size-6 text-primary" strokeWidth={2.25} aria-hidden />
            <span className="font-display text-lg font-bold tracking-[0.08em]">NOVA</span>
          </a>

          <ul className="hidden items-center gap-9 lg:flex">
            {LINKS.map((link) => (
              <li key={link.label}>
                <a
                  href={link.target}
                  onClick={(event) => {
                    event.preventDefault()
                    handleNavigate(link.target)
                  }}
                  className="text-sm font-medium text-muted transition-colors duration-200 hover:text-foreground"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="hidden lg:block">
            <Magnetic>
              <button
                type="button"
                data-cursor="start"
                onClick={handleStartTrial}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-transform duration-200 hover:scale-[1.03]"
              >
                Start free trial
                <span aria-hidden>→</span>
              </button>
            </Magnetic>
          </div>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="flex size-10 items-center justify-center rounded-full border border-border text-foreground lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </nav>
      </header>

      {/* Rendered outside <header> — backdrop-filter on header creates a new containing
          block, which would break this panel's fixed top/bottom sizing if nested inside it. */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.45, ease: [0.65, 0, 0.35, 1] }}
            className="fixed inset-x-0 top-16 bottom-0 z-40 flex flex-col justify-between bg-background px-6 pt-10 pb-10 lg:hidden"
          >
            <ul className="flex flex-col gap-2">
              {LINKS.map((link, index) => (
                <motion.li
                  key={link.label}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + index * 0.06, duration: 0.4, ease: 'easeOut' }}
                >
                  <a
                    href={link.target}
                    onClick={(event) => {
                      event.preventDefault()
                      handleNavigate(link.target)
                    }}
                    className="block border-b border-border py-5 font-display text-3xl font-bold"
                  >
                    {link.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.button
              type="button"
              data-cursor="start"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              onClick={handleStartTrial}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-base font-semibold text-primary-foreground"
            >
              Start free trial <span aria-hidden>→</span>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
