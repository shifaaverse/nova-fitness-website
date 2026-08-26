import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react'
import type { LeadModalRequest } from '@/context/LeadModalContext'

interface LeadModalProps {
  request: LeadModalRequest | null
  onClose: () => void
}

type Status = 'idle' | 'submitting' | 'success' | 'error'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LeadModal({ request, onClose }: LeadModalProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [fieldError, setFieldError] = useState<string | null>(null)
  const firstFieldRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!request) return
    setName('')
    setEmail('')
    setPhone('')
    setMessage('')
    setStatus('idle')
    setErrorMessage('')
    setFieldError(null)
    const focusTimer = window.setTimeout(() => firstFieldRef.current?.focus(), 60)
    return () => window.clearTimeout(focusTimer)
  }, [request])

  useEffect(() => {
    if (!request) return
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [request, onClose])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!request || status === 'submitting') return

    const trimmedName = name.trim()
    const trimmedEmail = email.trim()

    if (trimmedName.length < 2) {
      setFieldError('Please enter your name.')
      return
    }
    if (!EMAIL_RE.test(trimmedEmail)) {
      setFieldError('Please enter a valid email address.')
      return
    }
    setFieldError(null)
    setStatus('submitting')

    try {
      const response = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: request.type,
          plan: request.plan,
          name: trimmedName,
          email: trimmedEmail,
          phone: phone.trim() || undefined,
          message: message.trim() || undefined,
        }),
      })
      const data = await response.json().catch(() => null)

      if (response.ok && data?.ok) {
        setStatus('success')
      } else {
        setStatus('error')
        setErrorMessage(data?.error || 'Something went wrong. Please try again.')
      }
    } catch {
      setStatus('error')
      setErrorMessage('Network error — please check your connection and try again.')
    }
  }

  const isMembership = request?.type === 'membership'
  const title = isMembership ? `Join ${request?.plan}` : 'Start Your Free Trial'
  const subtitle = isMembership
    ? `Tell us a little about you and we'll set up your ${request?.plan} membership.`
    : "Tell us where to reach you and we'll get your free week started."

  return (
    <AnimatePresence>
      {request && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-modal-title"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border border-border bg-surface p-8 shadow-[0_0_60px_rgba(0,0,0,0.5)]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute top-5 right-5 flex size-8 items-center justify-center rounded-full border border-border text-muted transition-colors duration-200 hover:border-primary hover:text-primary"
            >
              <X className="size-4" />
            </button>

            {status === 'success' ? (
              <div className="flex flex-col items-start gap-4 pt-2">
                <CheckCircle2 className="size-9 text-primary" aria-hidden />
                <h3 id="lead-modal-title" className="font-display text-2xl font-bold">
                  Request received
                </h3>
                <p className="text-sm leading-relaxed text-muted">
                  Thanks, {name.trim().split(' ')[0]} — a member of the NOVA GYM team will reach out to{' '}
                  {email.trim()} shortly.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-2 inline-flex items-center justify-center rounded-full border border-border px-6 py-3 text-sm font-semibold transition-colors duration-200 hover:border-primary hover:text-primary"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="pt-2">
                <h3 id="lead-modal-title" className="font-display text-2xl font-bold">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{subtitle}</p>

                {isMembership && (
                  <p className="mt-4 inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary uppercase">
                    Selected plan: {request?.plan}
                  </p>
                )}

                <div className="mt-6 flex flex-col gap-4">
                  <div>
                    <label htmlFor="lead-name" className="mb-1.5 block text-xs font-medium tracking-wide text-muted uppercase">
                      Name
                    </label>
                    <input
                      ref={firstFieldRef}
                      id="lead-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      className="w-full rounded-lg border border-border bg-raised px-4 py-3 text-sm text-foreground outline-none transition-colors duration-200 placeholder:text-muted focus:border-primary"
                      placeholder="Jane Doe"
                    />
                  </div>

                  <div>
                    <label htmlFor="lead-email" className="mb-1.5 block text-xs font-medium tracking-wide text-muted uppercase">
                      Email
                    </label>
                    <input
                      id="lead-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="w-full rounded-lg border border-border bg-raised px-4 py-3 text-sm text-foreground outline-none transition-colors duration-200 placeholder:text-muted focus:border-primary"
                      placeholder="jane@email.com"
                    />
                  </div>

                  <div>
                    <label htmlFor="lead-phone" className="mb-1.5 block text-xs font-medium tracking-wide text-muted uppercase">
                      Phone <span className="normal-case text-muted/70">(optional)</span>
                    </label>
                    <input
                      id="lead-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      className="w-full rounded-lg border border-border bg-raised px-4 py-3 text-sm text-foreground outline-none transition-colors duration-200 placeholder:text-muted focus:border-primary"
                      placeholder="07123 456789"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="lead-message"
                      className="mb-1.5 block text-xs font-medium tracking-wide text-muted uppercase"
                    >
                      Message <span className="normal-case text-muted/70">(optional)</span>
                    </label>
                    <textarea
                      id="lead-message"
                      name="message"
                      rows={3}
                      maxLength={600}
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      className="w-full resize-none rounded-lg border border-border bg-raised px-4 py-3 text-sm text-foreground outline-none transition-colors duration-200 placeholder:text-muted focus:border-primary"
                      placeholder="Anything we should know?"
                    />
                  </div>
                </div>

                {(fieldError || status === 'error') && (
                  <div
                    role="alert"
                    className="mt-4 flex items-start gap-2.5 rounded-lg border border-border bg-raised px-4 py-3 text-sm text-foreground"
                  >
                    <AlertCircle className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                    <span>{fieldError || errorMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition-transform duration-200 hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
                >
                  {status === 'submitting' ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden />
                      Sending…
                    </>
                  ) : (
                    <>Submit request →</>
                  )}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
