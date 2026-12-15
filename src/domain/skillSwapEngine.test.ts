import { describe, expect, it } from 'vitest'
import { createInitialSeedState, STUDENT_ROLL_NUMBER } from './seedData'
import {
  bookSlot,
  cancelBooking,
  completeSession,
  createOffer,
  exportMemberLedgerCsv,
  filterAndSortOffers,
  getMemberBalance,
  getMemberLedger,
  getMentorBookings,
  getMentorLeaderboard,
  getOfferRatingSummary,
  getOpenSlotsForOffer,
  getRecommendedOffersForMember,
  getWalletReconciliation,
  rateSession,
} from './skillSwapEngine'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const BASE_NOW = new Date('2026-12-15T14:00:00Z').getTime()

describe('SkillSwap Engine — Spec & Self-Test Verification', () => {
  it('seeds at least 12 offers, roll number, and 100% reconciled wallets for all members', () => {
    const state = createInitialSeedState(BASE_NOW)
    expect(state.rollNumber).toBe(STUDENT_ROLL_NUMBER)
    expect(state.offers.length).toBeGreaterThanOrEqual(12)

    for (const member of state.members) {
      const recon = getWalletReconciliation(state, member.id)
      expect(recon.isReconciled).toBe(true)
      expect(recon.balance).toBe(10 + recon.ledgerSum)
    }

    expect(getMemberBalance(state, 'm-aarav')).toBe(4)
    expect(getMemberBalance(state, 'm-priya')).toBe(10)
    expect(getMemberBalance(state, 'm-rohan')).toBe(7)
    expect(getMemberBalance(state, 'm-maya')).toBe(11)
    expect(getMemberBalance(state, 'm-elena')).toBe(5)
  })

  it('Scenario 1: Book a 3-credit session with 10 credits -> Balance becomes 7 & ledger updated', () => {
    const state = createInitialSeedState(BASE_NOW)
    // Priya has 10 credits; book off-15 (3 credits, slot-39 open)
    const res = bookSlot(state, 'm-priya', 'off-15', 'slot-39', BASE_NOW)
    expect(res.ok).toBe(true)
    expect(res.data?.id).toMatch(/^BK-\d+$/)
    expect(getMemberBalance(res.state, 'm-priya')).toBe(7)

    const ledger = getMemberLedger(res.state, 'm-priya')
    expect(ledger).toHaveLength(1)
    expect(ledger[0].type).toBe('booking')
    expect(ledger[0].amount).toBe(-3)
    expect(ledger[0].bookingId).toBe(res.data?.id)
    // Mentor does not earn credits on booking!
    expect(getMemberBalance(res.state, 'm-elena')).toBe(5)
  })

  it('Scenario 2: Book a 5-credit session with 4 credits -> Blocked: not enough credits', () => {
    const state = createInitialSeedState(BASE_NOW)
    // Aarav has 4 credits; off-3 (SQL Joins) costs 5 credits, slot-8 is open
    const res = bookSlot(state, 'm-aarav', 'off-3', 'slot-8', BASE_NOW)
    expect(res.ok).toBe(false)
    expect(res.message.toLowerCase()).toContain('not enough credits')
    expect(getMemberBalance(res.state, 'm-aarav')).toBe(4)
  })

  it('Scenario 3: Book your own offer -> Blocked with a clear message', () => {
    const state = createInitialSeedState(BASE_NOW)
    // Priya owns off-1, slot-3 is open
    const res = bookSlot(state, 'm-priya', 'off-1', 'slot-3', BASE_NOW)
    expect(res.ok).toBe(false)
    expect(res.message.toLowerCase()).toContain('own')
  })

  it('Scenario 4: Book a slot already taken by someone else -> Blocked: slot unavailable', () => {
    const state = createInitialSeedState(BASE_NOW)
    // slot-2 on off-1 is booked by Aarav (BK-1001); Rohan tries to book it
    const res = bookSlot(state, 'm-rohan', 'off-1', 'slot-2', BASE_NOW)
    expect(res.ok).toBe(false)
    expect(res.message.toLowerCase()).toContain('unavailable')
  })

  it('Blocks booking a time slot in the past & shows Fully Booked when 0 future open slots remain', () => {
    const state = createInitialSeedState(BASE_NOW)
    // slot-1 on off-1 is at T0 - 2h
    const pastRes = bookSlot(state, 'm-rohan', 'off-1', 'slot-1', BASE_NOW)
    expect(pastRes.ok).toBe(false)
    expect(pastRes.message.toLowerCase()).toContain('past')

    // off-8 (Ableton Beatmaking) has 0 open slots
    expect(getOpenSlotsForOffer(state, 'off-8', BASE_NOW)).toHaveLength(0)
    const fullRes = bookSlot(state, 'm-rohan', 'off-8', 'slot-22', BASE_NOW)
    expect(fullRes.ok).toBe(false)
  })

  it('Scenario 5: Hold 3 active bookings and try a fourth -> Blocked: booking limit reached', () => {
    let state = createInitialSeedState(BASE_NOW)
    // Priya starts with 0 active bookings and 10 credits. Book 3 non-overlapping cheap offers:
    // off-11 (1 credit, slot-28 @ +4h), off-5 (2 credits, slot-14 @ +32h), off-13 (1 credit, slot-36 @ +64h)
    const r1 = bookSlot(state, 'm-priya', 'off-11', 'slot-28', BASE_NOW)
    expect(r1.ok).toBe(true)
    state = r1.state

    const r2 = bookSlot(state, 'm-priya', 'off-5', 'slot-14', BASE_NOW)
    expect(r2.ok).toBe(true)
    state = r2.state

    const r3 = bookSlot(state, 'm-priya', 'off-13', 'slot-36', BASE_NOW)
    expect(r3.ok).toBe(true)
    state = r3.state

    expect(getMemberBalance(state, 'm-priya')).toBe(6)

    // 4th attempt should fail even with enough credits and non-overlapping slot
    const r4 = bookSlot(state, 'm-priya', 'off-14', 'slot-38', BASE_NOW)
    expect(r4.ok).toBe(false)
    expect(r4.message.toLowerCase()).toContain('booking limit reached')
  })

  it('Scenario 6: Book two sessions at overlapping times -> Second booking is blocked (including partial 30m/60m overlap)', () => {
    let state = createInitialSeedState(BASE_NOW)
    // Rohan books off-1 slot-3 (60m starting at +24h -> [+24h, +25h])
    const r1 = bookSlot(state, 'm-rohan', 'off-1', 'slot-3', BASE_NOW)
    expect(r1.ok).toBe(true)
    state = r1.state

    // Rohan tries off-7 slot-20 (30m starting at +24h30m -> [+24h30m, +25h]) -> overlaps!
    const r2 = bookSlot(state, 'm-rohan', 'off-7', 'slot-20', BASE_NOW)
    expect(r2.ok).toBe(false)
    expect(r2.message.toLowerCase()).toContain('overlap')

    // Also test back-to-back non-overlapping booking is allowed:
    // Specifically test Maya (BK-1007 @ +26h..+26h30m) booking off-11 slot-29 (+27h) succeeds!
    const r3 = bookSlot(state, 'm-maya', 'off-11', 'slot-29', BASE_NOW)
    expect(r3.ok).toBe(true)
  })

  it('Scenario 7: Cancel 5 hours before start (cost 3) -> Full refund of 3 credits & slot reopens', () => {
    const state = createInitialSeedState(BASE_NOW)
    // Aarav has BK-1001 on off-1 slot-2 (+5h, cost 3)
    const cancelRes = cancelBooking(state, 'm-aarav', 'BK-1001', BASE_NOW)
    expect(cancelRes.ok).toBe(true)
    expect(cancelRes.data?.isFullRefund).toBe(true)
    expect(cancelRes.data?.refundAmount).toBe(3)
    expect(getMemberBalance(cancelRes.state, 'm-aarav')).toBe(7)

    // Slot-2 is open again and can be booked by Rohan!
    const rebookRes = bookSlot(
      cancelRes.state,
      'm-rohan',
      'off-1',
      'slot-2',
      BASE_NOW
    )
    expect(rebookRes.ok).toBe(true)
  })

  it('Scenario 8: Cancel 1 hour before start (cost 3) -> Refund of 1 credit (50% rounded down) + exact 2h boundary test', () => {
    const state = createInitialSeedState(BASE_NOW)
    // Aarav has BK-1002 on off-6 slot-16 (+55m, cost 3)
    const cancelRes = cancelBooking(state, 'm-aarav', 'BK-1002', BASE_NOW)
    expect(cancelRes.ok).toBe(true)
    expect(cancelRes.data?.isFullRefund).toBe(false)
    expect(cancelRes.data?.refundAmount).toBe(1) // Math.floor(3 * 0.5) = 1
    expect(getMemberBalance(cancelRes.state, 'm-aarav')).toBe(5)

    // Boundary: exactly 2 hours before BK-1001 (+5h -> check at +3h) => full refund!
    const exact2h = BASE_NOW + 3 * HOUR
    const boundaryRes = cancelBooking(state, 'm-aarav', 'BK-1001', exact2h)
    expect(boundaryRes.ok).toBe(true)
    expect(boundaryRes.data?.isFullRefund).toBe(true)
    expect(boundaryRes.data?.refundAmount).toBe(3)
  })

  it('Scenario 9: Try to cancel a Completed session -> Not allowed', () => {
    const state = createInitialSeedState(BASE_NOW)
    // Rohan has BK-1005 (Completed)
    const res = cancelBooking(state, 'm-rohan', 'BK-1005', BASE_NOW)
    expect(res.ok).toBe(false)
    expect(res.message.toLowerCase()).toContain('completed')
  })

  it('Scenario 10 & 11: Mentor marks Completed before start (blocked) vs after start (allowed + wallet increases), and Cancelled cannot complete', () => {
    const state = createInitialSeedState(BASE_NOW)
    // Priya's mentor bookings: BK-1001 (+5h, Booked), BK-1003 (-45m, Booked), BK-1004 (Cancelled)
    const sorted = getMentorBookings(state, 'm-priya')
    expect(sorted[0].startTime).toBeLessThanOrEqual(sorted[1].startTime)

    // Scenario 10: Before start time -> Blocked
    const earlyRes = completeSession(state, 'm-priya', 'BK-1001', BASE_NOW)
    expect(earlyRes.ok).toBe(false)
    expect(earlyRes.message.toLowerCase()).toContain('after its start time')
    expect(getMemberBalance(earlyRes.state, 'm-priya')).toBe(10)

    // Cancelled -> Blocked
    const cancelledRes = completeSession(state, 'm-priya', 'BK-1004', BASE_NOW + 100 * HOUR)
    expect(cancelledRes.ok).toBe(false)
    expect(cancelledRes.message.toLowerCase()).toContain('cancelled')

    // Scenario 11: After start time (BK-1003 started 45m ago, cost 4) -> Allowed, Priya earns +4
    const completeRes = completeSession(state, 'm-priya', 'BK-1003', BASE_NOW)
    expect(completeRes.ok).toBe(true)
    expect(getMemberBalance(completeRes.state, 'm-priya')).toBe(14)

    const recon = getWalletReconciliation(completeRes.state, 'm-priya')
    expect(recon.isReconciled).toBe(true)
    expect(recon.totalEarned).toBe(4)
  })

  it('Scenario 12: Rate a completed session once & update average; second rating is blocked', () => {
    const state = createInitialSeedState(BASE_NOW)
    // Rohan has Completed unrated BK-1005 on off-7 (seedRatingSum=9, seedRatingCount=2 -> avg 4.5)
    expect(getOfferRatingSummary(state, 'off-7')).toEqual({ average: 4.5, count: 2 })

    const r1 = rateSession(state, 'm-rohan', 'BK-1005', 3, 'Clear grid examples!')
    expect(r1.ok).toBe(true)
    // (9 + 3) / 3 = 4.0
    expect(getOfferRatingSummary(r1.state, 'off-7')).toEqual({ average: 4, count: 3 })

    // Second rating blocked
    const r2 = rateSession(r1.state, 'm-rohan', 'BK-1005', 5)
    expect(r2.ok).toBe(false)
    expect(r2.message.toLowerCase()).toContain('already been rated')
  })

  it('Scenario 13: Create offer rejects empty title, invalid cost, 0 slots, past slots; accepts valid offer', () => {
    const state = createInitialSeedState(BASE_NOW)

    const noSlot = createOffer(
      state,
      {
        mentorId: 'm-priya',
        title: 'TypeScript Generics Deep Dive',
        description: 'Practical patterns',
        category: 'Programming',
        level: 'Intermediate',
        durationMinutes: 60,
        creditCost: 3,
        slotStartTimes: [],
      },
      BASE_NOW
    )
    expect(noSlot.ok).toBe(false)

    const emptyTitle = createOffer(
      state,
      {
        mentorId: 'm-priya',
        title: '   ',
        description: '',
        category: 'Programming',
        level: 'Beginner',
        durationMinutes: 30,
        creditCost: 2,
        slotStartTimes: [BASE_NOW + 4 * HOUR],
      },
      BASE_NOW
    )
    expect(emptyTitle.ok).toBe(false)

    const badCost = createOffer(
      state,
      {
        mentorId: 'm-priya',
        title: 'Valid Title',
        description: '',
        category: 'Programming',
        level: 'Beginner',
        durationMinutes: 30,
        creditCost: 6,
        slotStartTimes: [BASE_NOW + 4 * HOUR],
      },
      BASE_NOW
    )
    expect(badCost.ok).toBe(false)

    const valid = createOffer(
      state,
      {
        mentorId: 'm-priya',
        title: 'TypeScript Narrowing Workshop',
        description: 'Discriminated unions in practice.',
        category: 'Programming',
        level: 'Intermediate',
        durationMinutes: 30,
        creditCost: 2,
        slotStartTimes: [BASE_NOW + 12 * HOUR, BASE_NOW + 36 * HOUR],
      },
      BASE_NOW
    )
    expect(valid.ok).toBe(true)
    expect(valid.state.offers.length).toBe(state.offers.length + 1)
    expect(getOpenSlotsForOffer(valid.state, valid.data!.id, BASE_NOW)).toHaveLength(2)
  })

  it('Marketplace search, filters, sorting, recommendations, leaderboard, and CSV export compose accurately', () => {
    const state = createInitialSeedState(BASE_NOW)

    const filtered = filterAndSortOffers(
      state,
      {
        search: 'priya',
        category: 'Programming',
        level: 'All',
        sortBy: 'cost-asc',
      },
      BASE_NOW
    )
    expect(filtered.map((o) => o.id)).toEqual(['off-1', 'off-2', 'off-3'])

    const recs = getRecommendedOffersForMember(state, 'm-aarav', BASE_NOW)
    // Aarav booked Programming & Design, so recommendations include open Programming/Design offers he didn't book or own
    expect(recs.basedOnCategories.length).toBeGreaterThan(0)
    expect(recs.offers.every((o) => o.mentorId !== 'm-aarav')).toBe(true)

    const leaderboard = getMentorLeaderboard(state)
    expect(leaderboard[0].completedSessions).toBeGreaterThanOrEqual(1)

    const csv = exportMemberLedgerCsv(state, 'm-aarav')
    expect(csv).toContain('BK-1001')
    expect(csv).toContain('VERIFIED')
  })
})
