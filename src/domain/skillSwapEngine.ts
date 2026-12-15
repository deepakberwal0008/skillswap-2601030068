import {
  ActionResult,
  Booking,
  BookingValidationCheck,
  BookingValidationResult,
  CreateOfferInput,
  LedgerEntry,
  MarketplaceQuery,
  Member,
  MentorLeaderboardEntry,
  OfferRatingSummary,
  SessionDuration,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  SkillSwapState,
  TimeSlot,
  WalletReconciliation,
} from './types'

export const STARTING_CREDITS = 10
export const MAX_ACTIVE_BOOKINGS = 3
export const CANCELLATION_FULL_REFUND_WINDOW_MS = 2 * 60 * 60 * 1000
export const MIN_CREDIT_COST = 1
export const MAX_CREDIT_COST = 5

export const ALL_CATEGORIES: SkillCategory[] = [
  'Programming',
  'Design',
  'Music',
  'Languages',
  'Academics',
  'Career & Tools',
]

export const ALL_LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced']

export const ALL_DURATIONS: SessionDuration[] = [30, 60]

export function getMemberById(
  state: SkillSwapState,
  memberId: string
): Member | undefined {
  return state.members.find((m) => m.id === memberId)
}

export function getOfferById(
  state: SkillSwapState,
  offerId: string
): SkillOffer | undefined {
  return state.offers.find((o) => o.id === offerId)
}

export function getMemberLedger(
  state: SkillSwapState,
  memberId: string
): LedgerEntry[] {
  return state.ledger
    .filter((entry) => entry.memberId === memberId)
    .slice()
    .sort((a, b) => b.timestamp - a.timestamp || b.id.localeCompare(a.id))
}

export function getMemberBalance(
  state: SkillSwapState,
  memberId: string
): number {
  const ledgerSum = state.ledger
    .filter((entry) => entry.memberId === memberId)
    .reduce((sum, entry) => sum + entry.amount, 0)
  return STARTING_CREDITS + ledgerSum
}

export function getWalletReconciliation(
  state: SkillSwapState,
  memberId: string
): WalletReconciliation {
  const entries = state.ledger.filter((entry) => entry.memberId === memberId)
  const ledgerSum = entries.reduce((sum, entry) => sum + entry.amount, 0)
  const balance = STARTING_CREDITS + ledgerSum
  const totalEarned = entries
    .filter((e) => e.type === 'earning')
    .reduce((sum, e) => sum + e.amount, 0)
  const totalSpent = entries
    .filter((e) => e.type === 'booking')
    .reduce((sum, e) => sum + Math.abs(e.amount), 0)
  const totalRefunded = entries
    .filter((e) => e.type === 'refund')
    .reduce((sum, e) => sum + e.amount, 0)
  const escrowHeld = state.bookings
    .filter((b) => b.learnerId === memberId && b.status === 'Booked')
    .reduce((sum, b) => sum + b.creditCost, 0)

  return {
    startingCredits: STARTING_CREDITS,
    ledgerSum,
    balance,
    escrowHeld,
    totalEarned,
    totalSpent,
    totalRefunded,
    isReconciled: balance === STARTING_CREDITS + ledgerSum,
  }
}

export function getActiveBookingsForLearner(
  state: SkillSwapState,
  learnerId: string
): Booking[] {
  return state.bookings
    .filter((b) => b.learnerId === learnerId && b.status === 'Booked')
    .slice()
    .sort((a, b) => a.startTime - b.startTime)
}

export function getLearnerBookings(
  state: SkillSwapState,
  learnerId: string
): Booking[] {
  return state.bookings
    .filter((b) => b.learnerId === learnerId)
    .slice()
    .sort((a, b) => a.startTime - b.startTime)
}

export function getMentorBookings(
  state: SkillSwapState,
  mentorId: string
): Booking[] {
  return state.bookings
    .filter((b) => b.mentorId === mentorId)
    .slice()
    .sort((a, b) => a.startTime - b.startTime)
}

export function getOfferSlots(
  state: SkillSwapState,
  offerId: string
): TimeSlot[] {
  return state.slots
    .filter((s) => s.offerId === offerId)
    .slice()
    .sort((a, b) => a.startTime - b.startTime)
}

export function getOpenSlotsForOffer(
  state: SkillSwapState,
  offerId: string,
  now: number = Date.now()
): TimeSlot[] {
  return state.slots
    .filter(
      (s) =>
        s.offerId === offerId &&
        s.bookedByBookingId === null &&
        s.startTime > now
    )
    .slice()
    .sort((a, b) => a.startTime - b.startTime)
}

export function getOfferRatingSummary(
  state: SkillSwapState,
  offerId: string
): OfferRatingSummary {
  const offer = getOfferById(state, offerId)
  if (!offer) {
    return { average: null, count: 0 }
  }
  const bookingRatings = state.bookings
    .filter(
      (b) =>
        b.offerId === offerId &&
        b.status === 'Completed' &&
        b.rating !== null
    )
    .map((b) => b.rating as number)

  const totalCount = offer.seedRatingCount + bookingRatings.length
  if (totalCount === 0) {
    return { average: null, count: 0 }
  }
  const totalSum =
    offer.seedRatingSum + bookingRatings.reduce((sum, r) => sum + r, 0)
  return {
    average: Number((totalSum / totalCount).toFixed(2)),
    count: totalCount,
  }
}

export function intervalsOverlap(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number
): boolean {
  return aStart < bEnd && bStart < aEnd
}

export function validateBooking(
  state: SkillSwapState,
  learnerId: string,
  offerId: string,
  slotId: string,
  now: number = Date.now()
): BookingValidationResult {
  const learner = getMemberById(state, learnerId)
  const offer = getOfferById(state, offerId)
  const slot = state.slots.find((s) => s.id === slotId && s.offerId === offerId)

  if (!learner || !offer || !slot) {
    return {
      valid: false,
      primaryError: 'Invalid member, skill offer, or time slot selected.',
      checks: [],
    }
  }

  const balance = getMemberBalance(state, learnerId)
  const activeBookings = getActiveBookingsForLearner(state, learnerId)
  const candidateStart = slot.startTime
  const candidateEnd = slot.startTime + offer.durationMinutes * 60_000
  const overlappingBooking = activeBookings.find((b) =>
    intervalsOverlap(candidateStart, candidateEnd, b.startTime, b.endTime)
  )

  const notSelfOffer = offer.mentorId !== learnerId
  const slotAvailable = slot.bookedByBookingId === null
  const slotInFuture = slot.startTime > now
  const underLimit = activeBookings.length < MAX_ACTIVE_BOOKINGS
  const noOverlap = !overlappingBooking
  const sufficientCredits = balance >= offer.creditCost

  const checks: BookingValidationCheck[] = [
    {
      code: 'NOT_SELF_OFFER',
      label: 'Peer offer (not self-booking)',
      passed: notSelfOffer,
      detail: notSelfOffer
        ? 'Mentor is another peer member.'
        : 'Blocked: You cannot book your own skill offer.',
    },
    {
      code: 'SLOT_AVAILABLE',
      label: 'Slot is unclaimed',
      passed: slotAvailable,
      detail: slotAvailable
        ? 'Slot is open for 1 learner.'
        : 'Blocked: Slot is unavailable (already taken by someone else).',
    },
    {
      code: 'SLOT_IN_FUTURE',
      label: 'Slot is in the future',
      passed: slotInFuture,
      detail: slotInFuture
        ? 'Start time has not passed.'
        : 'Blocked: Cannot book a time slot in the past.',
    },
    {
      code: 'UNDER_ACTIVE_LIMIT',
      label: `Active booking cap (${activeBookings.length}/${MAX_ACTIVE_BOOKINGS})`,
      passed: underLimit,
      detail: underLimit
        ? `${MAX_ACTIVE_BOOKINGS - activeBookings.length} booking slot(s) remaining.`
        : `Blocked: Booking limit reached (${MAX_ACTIVE_BOOKINGS} active bookings maximum).`,
    },
    {
      code: 'NO_TIME_OVERLAP',
      label: 'No schedule overlap',
      passed: noOverlap,
      detail: noOverlap
        ? 'No clash with your active sessions.'
        : `Blocked: Time overlaps with existing booking ${overlappingBooking?.id}.`,
    },
    {
      code: 'SUFFICIENT_CREDITS',
      label: `Credits (${balance} available vs ${offer.creditCost} cost)`,
      passed: sufficientCredits,
      detail: sufficientCredits
        ? `${balance - offer.creditCost} credits will remain after booking.`
        : `Blocked: Not enough credits (need ${offer.creditCost}, have ${balance}).`,
    },
  ]

  const firstFailed = checks.find((c) => !c.passed) ?? null

  return {
    valid: firstFailed === null,
    primaryError: firstFailed ? firstFailed.detail : null,
    checks,
  }
}

export function bookSlot(
  state: SkillSwapState,
  learnerId: string,
  offerId: string,
  slotId: string,
  now: number = Date.now()
): ActionResult<Booking> {
  const validation = validateBooking(state, learnerId, offerId, slotId, now)
  if (!validation.valid) {
    return {
      ok: false,
      message: validation.primaryError ?? 'Booking blocked by validation rules.',
      state,
    }
  }

  const offer = getOfferById(state, offerId)!
  const slot = state.slots.find((s) => s.id === slotId)!
  const mentor = getMemberById(state, offer.mentorId)

  const bookingId = `BK-${state.nextBookingNum}`
  const ledgerId = `tx-${state.nextLedgerNum}`

  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId,
    mentorId: offer.mentorId,
    startTime: slot.startTime,
    endTime: slot.startTime + offer.durationMinutes * 60_000,
    durationMinutes: offer.durationMinutes,
    creditCost: offer.creditCost,
    status: 'Booked',
    createdAt: now,
    cancelledAt: null,
    refundAmount: null,
    completedAt: null,
    rating: null,
    reviewNote: null,
  }

  const newLedgerEntry: LedgerEntry = {
    id: ledgerId,
    memberId: learnerId,
    type: 'booking',
    amount: -offer.creditCost,
    bookingId,
    offerTitle: offer.title,
    counterpartyName: mentor?.name ?? 'Mentor',
    note: `Booked ${offer.durationMinutes}m session (held in escrow)`,
    timestamp: now,
  }

  const nextState: SkillSwapState = {
    ...state,
    slots: state.slots.map((s) =>
      s.id === slot.id ? { ...s, bookedByBookingId: bookingId } : s
    ),
    bookings: [...state.bookings, newBooking],
    ledger: [...state.ledger, newLedgerEntry],
    nextBookingNum: state.nextBookingNum + 1,
    nextLedgerNum: state.nextLedgerNum + 1,
  }

  return {
    ok: true,
    message: `Booking confirmed! ID ${bookingId} — ${offer.creditCost} credit(s) deducted.`,
    state: nextState,
    data: newBooking,
  }
}

export function previewCancellationRefund(
  booking: Booking,
  now: number = Date.now()
): { refundAmount: number; isFullRefund: boolean; msUntilStart: number } {
  const msUntilStart = booking.startTime - now
  const isFullRefund = msUntilStart >= CANCELLATION_FULL_REFUND_WINDOW_MS
  const refundAmount = isFullRefund
    ? booking.creditCost
    : Math.floor(booking.creditCost * 0.5)
  return { refundAmount, isFullRefund, msUntilStart }
}

export function cancelBooking(
  state: SkillSwapState,
  learnerId: string,
  bookingId: string,
  now: number = Date.now()
): ActionResult<{ refundAmount: number; isFullRefund: boolean }> {
  const booking = state.bookings.find((b) => b.id === bookingId)
  if (!booking) {
    return { ok: false, message: 'Booking not found.', state }
  }
  if (booking.learnerId !== learnerId) {
    return {
      ok: false,
      message: 'Only the learner who booked this session can cancel it.',
      state,
    }
  }
  if (booking.status === 'Completed') {
    return {
      ok: false,
      message: 'Not allowed: Completed sessions cannot be cancelled.',
      state,
    }
  }
  if (booking.status === 'Cancelled') {
    return {
      ok: false,
      message: 'Not allowed: This session is already cancelled.',
      state,
    }
  }

  const offer = getOfferById(state, booking.offerId)
  const mentor = getMemberById(state, booking.mentorId)
  const { refundAmount, isFullRefund } = previewCancellationRefund(booking, now)

  const ledgerId = `tx-${state.nextLedgerNum}`
  const ruleLabel = isFullRefund
    ? 'Full refund (>= 2 hours before start)'
    : '50% refund rounded down (< 2 hours before start)'

  const refundEntry: LedgerEntry = {
    id: ledgerId,
    memberId: learnerId,
    type: 'refund',
    amount: refundAmount,
    bookingId: booking.id,
    offerTitle: offer?.title ?? 'Skill Session',
    counterpartyName: mentor?.name ?? 'Mentor',
    note: ruleLabel,
    timestamp: now,
  }

  const nextState: SkillSwapState = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id === booking.id
        ? {
            ...b,
            status: 'Cancelled',
            cancelledAt: now,
            refundAmount,
          }
        : b
    ),
    slots: state.slots.map((s) =>
      s.id === booking.slotId && s.bookedByBookingId === booking.id
        ? { ...s, bookedByBookingId: null }
        : s
    ),
    ledger: [...state.ledger, refundEntry],
    nextLedgerNum: state.nextLedgerNum + 1,
  }

  return {
    ok: true,
    message: `Session ${booking.id} cancelled. ${ruleLabel}: +${refundAmount} credit(s) refunded and slot reopened.`,
    state: nextState,
    data: { refundAmount, isFullRefund },
  }
}

export function completeSession(
  state: SkillSwapState,
  mentorId: string,
  bookingId: string,
  now: number = Date.now()
): ActionResult<Booking> {
  const booking = state.bookings.find((b) => b.id === bookingId)
  if (!booking) {
    return { ok: false, message: 'Booking not found.', state }
  }
  if (booking.mentorId !== mentorId) {
    return {
      ok: false,
      message: 'Only the mentor for this offer can mark it as Completed.',
      state,
    }
  }
  if (booking.status === 'Cancelled') {
    return {
      ok: false,
      message: 'Not allowed: A Cancelled session cannot be marked Completed.',
      state,
    }
  }
  if (booking.status === 'Completed') {
    return {
      ok: false,
      message: 'This session has already been marked Completed.',
      state,
    }
  }
  if (now < booking.startTime) {
    return {
      ok: false,
      message:
        'Not allowed: A mentor can mark a session Completed only after its start time.',
      state,
    }
  }

  const offer = getOfferById(state, booking.offerId)
  const learner = getMemberById(state, booking.learnerId)
  const ledgerId = `tx-${state.nextLedgerNum}`

  const earningEntry: LedgerEntry = {
    id: ledgerId,
    memberId: mentorId,
    type: 'earning',
    amount: booking.creditCost,
    bookingId: booking.id,
    offerTitle: offer?.title ?? 'Skill Session',
    counterpartyName: learner?.name ?? 'Learner',
    note: `Completed teaching session with ${learner?.name ?? 'learner'}`,
    timestamp: now,
  }

  const updatedBooking: Booking = {
    ...booking,
    status: 'Completed',
    completedAt: now,
  }

  const nextState: SkillSwapState = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id === booking.id ? updatedBooking : b
    ),
    ledger: [...state.ledger, earningEntry],
    nextLedgerNum: state.nextLedgerNum + 1,
  }

  return {
    ok: true,
    message: `Session ${booking.id} marked Completed! +${booking.creditCost} credit(s) added to your wallet.`,
    state: nextState,
    data: updatedBooking,
  }
}

export function rateSession(
  state: SkillSwapState,
  learnerId: string,
  bookingId: string,
  rating: number,
  reviewNote: string = ''
): ActionResult<OfferRatingSummary> {
  const booking = state.bookings.find((b) => b.id === bookingId)
  if (!booking) {
    return { ok: false, message: 'Booking not found.', state }
  }
  if (booking.learnerId !== learnerId) {
    return {
      ok: false,
      message: 'Only the learner who attended can rate this session.',
      state,
    }
  }
  if (booking.status !== 'Completed') {
    return {
      ok: false,
      message: 'Ratings can only be submitted after the session is Completed.',
      state,
    }
  }
  if (booking.rating !== null) {
    return {
      ok: false,
      message: `Blocked: Session ${booking.id} has already been rated (${booking.rating}/5).`,
      state,
    }
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return {
      ok: false,
      message: 'Rating must be a whole number from 1 to 5.',
      state,
    }
  }

  const nextState: SkillSwapState = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id === booking.id
        ? {
            ...b,
            rating,
            reviewNote: reviewNote.trim() || null,
          }
        : b
    ),
  }

  const summary = getOfferRatingSummary(nextState, booking.offerId)
  return {
    ok: true,
    message: `Submitted ${rating}/5 rating for ${booking.id}. Offer average updated to ${summary.average ?? rating}.`,
    state: nextState,
    data: summary,
  }
}

export function createOffer(
  state: SkillSwapState,
  input: CreateOfferInput,
  now: number = Date.now()
): ActionResult<SkillOffer> {
  const mentor = getMemberById(state, input.mentorId)
  if (!mentor) {
    return { ok: false, message: 'Selected mentor account was not found.', state }
  }

  const trimmedTitle = input.title.trim()
  if (trimmedTitle.length < 3) {
    return {
      ok: false,
      message: 'Rejected: Offer title must be at least 3 characters.',
      state,
    }
  }

  const trimmedDescription = input.description.trim()
  if (!ALL_CATEGORIES.includes(input.category)) {
    return { ok: false, message: 'Rejected: Invalid skill category.', state }
  }
  if (!ALL_LEVELS.includes(input.level)) {
    return { ok: false, message: 'Rejected: Invalid skill level.', state }
  }
  if (!ALL_DURATIONS.includes(input.durationMinutes)) {
    return {
      ok: false,
      message: 'Rejected: Session duration must be 30 or 60 minutes.',
      state,
    }
  }
  if (
    !Number.isInteger(input.creditCost) ||
    input.creditCost < MIN_CREDIT_COST ||
    input.creditCost > MAX_CREDIT_COST
  ) {
    return {
      ok: false,
      message: `Rejected: Credit cost must be a whole number between ${MIN_CREDIT_COST} and ${MAX_CREDIT_COST}.`,
      state,
    }
  }

  const uniqueTimes = Array.from(new Set(input.slotStartTimes)).sort(
    (a, b) => a - b
  )
  if (uniqueTimes.length === 0) {
    return {
      ok: false,
      message: 'Rejected: Add at least one valid future time slot.',
      state,
    }
  }
  for (const ts of uniqueTimes) {
    if (!Number.isFinite(ts) || ts <= now) {
      return {
        ok: false,
        message: 'Rejected: All time slots must be valid dates in the future.',
        state,
      }
    }
  }
  for (let i = 1; i < uniqueTimes.length; i++) {
    const prevEnd = uniqueTimes[i - 1] + input.durationMinutes * 60_000
    if (uniqueTimes[i] < prevEnd) {
      return {
        ok: false,
        message:
          'Rejected: Two time slots inside this offer overlap with each other.',
        state,
      }
    }
  }

  const offerId = `off-${state.nextOfferNum}`
  const newOffer: SkillOffer = {
    id: offerId,
    title: trimmedTitle,
    description:
      trimmedDescription ||
      `Hands-on ${input.level.toLowerCase()} peer session on ${trimmedTitle}.`,
    mentorId: input.mentorId,
    category: input.category,
    level: input.level,
    durationMinutes: input.durationMinutes,
    creditCost: input.creditCost,
    seedRatingSum: 0,
    seedRatingCount: 0,
    createdAt: now,
  }

  let slotCounter = state.nextSlotNum
  const newSlots: TimeSlot[] = uniqueTimes.map((startTime) => ({
    id: `slot-${slotCounter++}`,
    offerId,
    startTime,
    bookedByBookingId: null,
  }))

  const nextState: SkillSwapState = {
    ...state,
    offers: [newOffer, ...state.offers],
    slots: [...state.slots, ...newSlots],
    nextOfferNum: state.nextOfferNum + 1,
    nextSlotNum: slotCounter,
  }

  return {
    ok: true,
    message: `Published "${trimmedTitle}" with ${newSlots.length} open time slot(s)!`,
    state: nextState,
    data: newOffer,
  }
}

export function filterAndSortOffers(
  state: SkillSwapState,
  query: MarketplaceQuery,
  now: number = Date.now()
): SkillOffer[] {
  const term = query.search.trim().toLowerCase()

  const filtered = state.offers.filter((offer) => {
    if (query.category !== 'All' && offer.category !== query.category) {
      return false
    }
    if (query.level !== 'All' && offer.level !== query.level) {
      return false
    }
    if (term.length > 0) {
      const mentor = getMemberById(state, offer.mentorId)
      const haystack = `${offer.title} ${mentor?.name ?? ''} ${offer.category}`.toLowerCase()
      if (!haystack.includes(term)) {
        return false
      }
    }
    return true
  })

  return filtered.slice().sort((a, b) => {
    if (query.sortBy === 'cost-asc') {
      return a.creditCost - b.creditCost || a.title.localeCompare(b.title)
    }
    if (query.sortBy === 'cost-desc') {
      return b.creditCost - a.creditCost || a.title.localeCompare(b.title)
    }
    if (query.sortBy === 'slots-desc') {
      const aSlots = getOpenSlotsForOffer(state, a.id, now).length
      const bSlots = getOpenSlotsForOffer(state, b.id, now).length
      return bSlots - aSlots || a.creditCost - b.creditCost
    }
    const aRating = getOfferRatingSummary(state, a.id).average ?? 0
    const bRating = getOfferRatingSummary(state, b.id).average ?? 0
    return (
      bRating - aRating ||
      getOfferRatingSummary(state, b.id).count -
        getOfferRatingSummary(state, a.id).count ||
      a.creditCost - b.creditCost
    )
  })
}

export function getRecommendedOffersForMember(
  state: SkillSwapState,
  memberId: string,
  now: number = Date.now(),
  limit: number = 3
): { offers: SkillOffer[]; basedOnCategories: SkillCategory[] } {
  const memberBookings = state.bookings.filter(
    (b) => b.learnerId === memberId && b.status !== 'Cancelled'
  )
  const categoryScores = new Map<SkillCategory, number>()

  for (const booking of memberBookings) {
    const offer = getOfferById(state, booking.offerId)
    if (offer) {
      categoryScores.set(
        offer.category,
        (categoryScores.get(offer.category) ?? 0) + 1
      )
    }
  }

  const basedOnCategories = Array.from(categoryScores.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([category]) => category)

  if (basedOnCategories.length === 0) {
    return { offers: [], basedOnCategories: [] }
  }

  const alreadyBookedOfferIds = new Set(memberBookings.map((b) => b.offerId))

  const candidates = state.offers
    .filter((offer) => {
      if (offer.mentorId === memberId) return false
      if (alreadyBookedOfferIds.has(offer.id)) return false
      if (!categoryScores.has(offer.category)) return false
      return getOpenSlotsForOffer(state, offer.id, now).length > 0
    })
    .sort((a, b) => {
      const catWeightDiff =
        (categoryScores.get(b.category) ?? 0) -
        (categoryScores.get(a.category) ?? 0)
      if (catWeightDiff !== 0) return catWeightDiff
      const ratingA = getOfferRatingSummary(state, a.id).average ?? 0
      const ratingB = getOfferRatingSummary(state, b.id).average ?? 0
      return ratingB - ratingA
    })
    .slice(0, limit)

  return { offers: candidates, basedOnCategories }
}

export function getMentorLeaderboard(
  state: SkillSwapState
): MentorLeaderboardEntry[] {
  return state.members
    .map((member) => {
      const mentorOffers = state.offers.filter((o) => o.mentorId === member.id)
      const completed = state.bookings.filter(
        (b) => b.mentorId === member.id && b.status === 'Completed'
      )
      const creditsEarned = state.ledger
        .filter((e) => e.memberId === member.id && e.type === 'earning')
        .reduce((sum, e) => sum + e.amount, 0)

      let ratingSum = 0
      let ratingCount = 0
      for (const offer of mentorOffers) {
        const summary = getOfferRatingSummary(state, offer.id)
        if (summary.average !== null && summary.count > 0) {
          ratingSum += summary.average * summary.count
          ratingCount += summary.count
        }
      }

      return {
        member,
        completedSessions: completed.length,
        creditsEarned,
        averageRating:
          ratingCount > 0 ? Number((ratingSum / ratingCount).toFixed(2)) : null,
        ratingCount,
        activeOffers: mentorOffers.length,
      }
    })
    .sort(
      (a, b) =>
        b.completedSessions - a.completedSessions ||
        b.creditsEarned - a.creditsEarned ||
        (b.averageRating ?? 0) - (a.averageRating ?? 0)
    )
}

function escapeCsvCell(value: string | number): string {
  const raw = String(value)
  if (/[",\n\r]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`
  }
  return raw
}

export function exportMemberLedgerCsv(
  state: SkillSwapState,
  memberId: string
): string {
  const member = getMemberById(state, memberId)
  const reconciliation = getWalletReconciliation(state, memberId)
  const entries = getMemberLedger(state, memberId)

  const header = [
    'Transaction ID',
    'Timestamp (ISO)',
    'Member',
    'Type',
    'Amount (Credits)',
    'Booking ID',
    'Skill Offer',
    'Peer',
    'Notes',
  ]

  const rows = entries.map((entry) => [
    entry.id,
    new Date(entry.timestamp).toISOString(),
    member?.name ?? memberId,
    entry.type,
    entry.amount > 0 ? `+${entry.amount}` : String(entry.amount),
    entry.bookingId,
    entry.offerTitle,
    entry.counterpartyName,
    entry.note,
  ])

  const summaryRows = [
    [],
    ['Summary', 'Starting Credits', reconciliation.startingCredits],
    ['Summary', 'Ledger Sum', reconciliation.ledgerSum],
    ['Summary', 'Current Balance', reconciliation.balance],
    ['Summary', 'In-Escrow Credits', reconciliation.escrowHeld],
    [
      'Summary',
      'Reconciled',
      reconciliation.isReconciled ? 'VERIFIED' : 'MISMATCH',
    ],
  ]

  return [header, ...rows, ...summaryRows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n')
}
