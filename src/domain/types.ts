export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced'

export type SkillCategory =
  | 'Programming'
  | 'Design'
  | 'Music'
  | 'Languages'
  | 'Academics'
  | 'Career & Tools'

export type SessionDuration = 30 | 60

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled'

export type LedgerEntryType = 'booking' | 'refund' | 'earning'

export interface Member {
  id: string
  name: string
  major: string
  year: string
  avatarInitials: string
  tagline: string
}

export interface SkillOffer {
  id: string
  title: string
  description: string
  mentorId: string
  category: SkillCategory
  level: SkillLevel
  durationMinutes: SessionDuration
  creditCost: number
  seedRatingSum: number
  seedRatingCount: number
  createdAt: number
}

export interface TimeSlot {
  id: string
  offerId: string
  startTime: number
  bookedByBookingId: string | null
}

export interface Booking {
  id: string
  offerId: string
  slotId: string
  learnerId: string
  mentorId: string
  startTime: number
  endTime: number
  durationMinutes: SessionDuration
  creditCost: number
  status: BookingStatus
  createdAt: number
  cancelledAt: number | null
  refundAmount: number | null
  completedAt: number | null
  rating: number | null
  reviewNote: string | null
}

export interface LedgerEntry {
  id: string
  memberId: string
  type: LedgerEntryType
  amount: number
  bookingId: string
  offerTitle: string
  counterpartyName: string
  note: string
  timestamp: number
}

export interface SkillSwapState {
  rollNumber: string
  members: Member[]
  activeMemberId: string
  offers: SkillOffer[]
  slots: TimeSlot[]
  bookings: Booking[]
  ledger: LedgerEntry[]
  nextBookingNum: number
  nextOfferNum: number
  nextSlotNum: number
  nextLedgerNum: number
  seededAt: number
}

export type BookingCheckCode =
  | 'NOT_SELF_OFFER'
  | 'SLOT_AVAILABLE'
  | 'SLOT_IN_FUTURE'
  | 'UNDER_ACTIVE_LIMIT'
  | 'NO_TIME_OVERLAP'
  | 'SUFFICIENT_CREDITS'

export interface BookingValidationCheck {
  code: BookingCheckCode
  label: string
  passed: boolean
  detail: string
}

export interface BookingValidationResult {
  valid: boolean
  primaryError: string | null
  checks: BookingValidationCheck[]
}

export interface ActionResult<T = undefined> {
  ok: boolean
  message: string
  state: SkillSwapState
  data?: T
}

export interface WalletReconciliation {
  startingCredits: number
  ledgerSum: number
  balance: number
  escrowHeld: number
  totalEarned: number
  totalSpent: number
  totalRefunded: number
  isReconciled: boolean
}

export interface OfferRatingSummary {
  average: number | null
  count: number
}

export interface MentorLeaderboardEntry {
  member: Member
  completedSessions: number
  creditsEarned: number
  averageRating: number | null
  ratingCount: number
  activeOffers: number
}

export interface MarketplaceQuery {
  search: string
  category: SkillCategory | 'All'
  level: SkillLevel | 'All'
  sortBy: 'rating-desc' | 'cost-asc' | 'cost-desc' | 'slots-desc'
}

export interface CreateOfferInput {
  mentorId: string
  title: string
  description: string
  category: SkillCategory
  level: SkillLevel
  durationMinutes: SessionDuration
  creditCost: number
  slotStartTimes: number[]
}
