import { useCallback, useEffect, useState } from 'react'
import { createInitialSeedState } from '../domain/seedData'
import {
  bookSlot,
  cancelBooking,
  completeSession,
  createOffer,
  rateSession,
} from '../domain/skillSwapEngine'
import { ActionResult, Booking, CreateOfferInput, SkillSwapState } from '../domain/types'

const STORAGE_KEY = 'skillswap_v1_state'
const THEME_KEY = 'skillswap_theme_v1'
const AUDIT_KEY = 'skillswap_audit_v1'

export type ThemeMode = 'light' | 'dark'

export interface ToastNotice {
  id: number
  ok: boolean
  message: string
}

export interface AuditProgress {
  bookedSuccess: boolean
  blockedSelf: boolean
  blockedCredits: boolean
  blockedTakenOrPast: boolean
  blockedLimit3: boolean
  blockedOverlap: boolean
  cancelledFullRefund: boolean
  cancelledHalfRefund: boolean
  mentorCompleted: boolean
  ratedOnce: boolean
  blockedSecondRating: boolean
  createdOffer: boolean
}

const DEFAULT_AUDIT: AuditProgress = {
  bookedSuccess: false,
  blockedSelf: false,
  blockedCredits: false,
  blockedTakenOrPast: false,
  blockedLimit3: false,
  blockedOverlap: false,
  cancelledFullRefund: false,
  cancelledHalfRefund: false,
  mentorCompleted: false,
  ratedOnce: false,
  blockedSecondRating: false,
  createdOffer: false,
}

function loadStateFromStorage(): SkillSwapState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const seed = createInitialSeedState()
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
      return seed
    }
    const parsed = JSON.parse(raw) as SkillSwapState
    if (
      parsed &&
      Array.isArray(parsed.members) &&
      Array.isArray(parsed.offers) &&
      Array.isArray(parsed.slots) &&
      Array.isArray(parsed.bookings) &&
      Array.isArray(parsed.ledger) &&
      typeof parsed.activeMemberId === 'string'
    ) {
      return parsed
    }
  } catch {
    // Fallback cleanly to fresh seed state
  }
  const fresh = createInitialSeedState()
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh))
  } catch {
    // Ignore private mode quota issues
  }
  return fresh
}

function loadTheme(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(THEME_KEY)
    if (stored === 'dark' || stored === 'light') return stored
  } catch {
    // Ignore storage failures
  }
  return 'light'
}

function loadAudit(): AuditProgress {
  try {
    const raw = window.localStorage.getItem(AUDIT_KEY)
    if (raw) {
      return { ...DEFAULT_AUDIT, ...(JSON.parse(raw) as Partial<AuditProgress>) }
    }
  } catch {
    // Ignore storage failures
  }
  return DEFAULT_AUDIT
}

export function useSkillSwapStore() {
  const [state, setState] = useState<SkillSwapState>(() => loadStateFromStorage())
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme())
  const [audit, setAudit] = useState<AuditProgress>(() => loadAudit())
  const [now, setNow] = useState<number>(() => Date.now())
  const [toast, setToast] = useState<ToastNotice | null>(null)

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    try {
      window.localStorage.setItem(THEME_KEY, theme)
    } catch {
      // Ignore
    }
  }, [theme])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore
    }
  }, [state])

  useEffect(() => {
    try {
      window.localStorage.setItem(AUDIT_KEY, JSON.stringify(audit))
    } catch {
      // Ignore
    }
  }, [audit])

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now())
    }, 15_000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setState(JSON.parse(e.newValue) as SkillSwapState)
        } catch {
          // Ignore malformed external update
        }
      }
      if (e.key === THEME_KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
        setTheme(e.newValue)
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const notify = useCallback((ok: boolean, message: string) => {
    setToast({ id: Date.now() + Math.random(), ok, message })
  }, [])

  const dismissToast = useCallback(() => {
    setToast(null)
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
  }, [])

  const switchMember = useCallback(
    (memberId: string) => {
      setState((prev) => {
        if (!prev.members.some((m) => m.id === memberId)) return prev
        return { ...prev, activeMemberId: memberId }
      })
      const target = state.members.find((m) => m.id === memberId)
      if (target) {
        notify(true, `Switched active member to ${target.name}.`)
      }
    },
    [notify, state.members]
  )

  const handleBookSlot = useCallback(
    (offerId: string, slotId: string): ActionResult<Booking> => {
      const currentNow = Date.now()
      setNow(currentNow)
      const res = bookSlot(state, state.activeMemberId, offerId, slotId, currentNow)
      if (res.ok) {
        setState(res.state)
        setAudit((prev) => ({ ...prev, bookedSuccess: true }))
      } else {
        const msg = res.message.toLowerCase()
        setAudit((prev) => ({
          ...prev,
          blockedSelf: prev.blockedSelf || msg.includes('own'),
          blockedCredits: prev.blockedCredits || msg.includes('not enough credits'),
          blockedTakenOrPast:
            prev.blockedTakenOrPast || msg.includes('unavailable') || msg.includes('past'),
          blockedLimit3: prev.blockedLimit3 || msg.includes('limit'),
          blockedOverlap: prev.blockedOverlap || msg.includes('overlap'),
        }))
      }
      notify(res.ok, res.message)
      return res
    },
    [notify, state]
  )

  const handleCancelBooking = useCallback(
    (bookingId: string) => {
      const currentNow = Date.now()
      setNow(currentNow)
      const res = cancelBooking(state, state.activeMemberId, bookingId, currentNow)
      if (res.ok) {
        setState(res.state)
        setAudit((prev) => ({
          ...prev,
          cancelledFullRefund:
            prev.cancelledFullRefund || Boolean(res.data?.isFullRefund),
          cancelledHalfRefund:
            prev.cancelledHalfRefund || res.data?.isFullRefund === false,
        }))
      }
      notify(res.ok, res.message)
      return res
    },
    [notify, state]
  )

  const handleCompleteSession = useCallback(
    (bookingId: string) => {
      const currentNow = Date.now()
      setNow(currentNow)
      const res = completeSession(state, state.activeMemberId, bookingId, currentNow)
      if (res.ok) {
        setState(res.state)
        setAudit((prev) => ({ ...prev, mentorCompleted: true }))
      }
      notify(res.ok, res.message)
      return res
    },
    [notify, state]
  )

  const handleRateSession = useCallback(
    (bookingId: string, rating: number, reviewNote: string = '') => {
      const res = rateSession(
        state,
        state.activeMemberId,
        bookingId,
        rating,
        reviewNote
      )
      if (res.ok) {
        setState(res.state)
        setAudit((prev) => ({ ...prev, ratedOnce: true }))
      } else if (res.message.toLowerCase().includes('already been rated')) {
        setAudit((prev) => ({ ...prev, blockedSecondRating: true }))
      }
      notify(res.ok, res.message)
      return res
    },
    [notify, state]
  )

  const handleCreateOffer = useCallback(
    (input: Omit<CreateOfferInput, 'mentorId'>) => {
      const currentNow = Date.now()
      setNow(currentNow)
      const res = createOffer(
        state,
        { ...input, mentorId: state.activeMemberId },
        currentNow
      )
      if (res.ok) {
        setState(res.state)
        setAudit((prev) => ({ ...prev, createdOffer: true }))
      }
      notify(res.ok, res.message)
      return res
    },
    [notify, state]
  )

  const resetDemo = useCallback(() => {
    const freshNow = Date.now()
    setNow(freshNow)
    const fresh = createInitialSeedState(freshNow)
    setState(fresh)
    setAudit(DEFAULT_AUDIT)
    notify(
      true,
      'Demo data reset to fresh starting state with real-time relative slots.'
    )
  }, [notify])

  const activeMember =
    state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0]

  return {
    state,
    activeMember,
    theme,
    now,
    toast,
    audit,
    dismissToast,
    toggleTheme,
    switchMember,
    handleBookSlot,
    handleCancelBooking,
    handleCompleteSession,
    handleRateSession,
    handleCreateOffer,
    resetDemo,
  }
}
