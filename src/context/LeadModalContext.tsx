import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { LeadModal } from '@/components/LeadModal'

export interface LeadModalRequest {
  type: 'free_trial' | 'membership'
  plan?: string
}

interface LeadModalContextValue {
  openLeadModal: (request: LeadModalRequest) => void
}

const LeadModalContext = createContext<LeadModalContextValue | null>(null)

export function LeadModalProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<LeadModalRequest | null>(null)

  const openLeadModal = useCallback((next: LeadModalRequest) => {
    setRequest(next)
  }, [])

  const close = useCallback(() => setRequest(null), [])

  const value = useMemo(() => ({ openLeadModal }), [openLeadModal])

  return (
    <LeadModalContext.Provider value={value}>
      {children}
      <LeadModal request={request} onClose={close} />
    </LeadModalContext.Provider>
  )
}

export function useLeadModal() {
  const ctx = useContext(LeadModalContext)
  if (!ctx) throw new Error('useLeadModal must be used within a LeadModalProvider')
  return ctx
}
