# SkillSwap — Peer Skill Exchange & Time-Credit Ledger

**Roll Number:** `2601030068`

A responsive React + TypeScript peer skill exchange web application built around a single-source-of-truth ledger engine (`src/domain/skillSwapEngine.ts`) so wallet balances, escrow holds, cancellations, ratings, and mentor payouts never disagree.

## Core Modules Implemented

1. **Skill Marketplace (`src/components/MarketplaceView.tsx`)**
   - 15 pre-seeded peer skill offers across 6 categories and 3 levels (`Beginner`, `Intermediate`, `Advanced`), plus dynamic mentor offer creation.
   - Composable search (by skill title or mentor name), category filter, level filter, and sorting (highest rated, credit cost low/high, most open slots).
   - `Fully Booked` lock for offers with 0 open slots and self-booking protection on member-owned offers.
2. **Credit Wallet (`src/components/WalletView.tsx`)**
   - Every member starts from 10 base credits; balance is strictly derived from `10 + sum(ledger)` with a live reconciliation verification indicator.
   - Displays Available Balance, Locked in Escrow, Earned Teaching, and Spent/Refunded totals, plus filterable transaction history (`booking`, `refund`, `earning`) and **CSV Export**.
3. **Session Booking & Validation (`src/components/BookingModal.tsx`)**
   - Pre-flight 6-check validation matrix enforcing all 5 blocking rules: insufficient credits, taken or past slots, maximum 3 active learner bookings, interval time overlap (`aStart < bEnd && bStart < aEnd`), and no self-booking.
   - Immediate escrow credit deduction and unique Booking ID (`BK-XXXX`) confirmation.
4. **My Sessions (`src/components/MySessionsView.tsx`)**
   - Status tracking (`Booked`, `Completed`, `Cancelled`), List + **7-Day Calendar** views (`src/components/CalendarGrid.tsx`).
   - 2-hour rule cancellation preview and enforcement (`>= 2h` full refund; `< 2h` 50% rounded down via `Math.floor`), reopening the slot immediately.
   - One-time 1–5 star rating per completed session with duplicate-rating protection and live offer average updates.
5. **Mentor Desk (`src/components/MentorDeskView.tsx`)**
   - Validated offer + multi-slot builder rejecting empty titles, invalid credit costs (`1–5`), missing slots, past slots, or overlapping slots.
   - Chronologically sorted incoming bookings with real-time completion guard (`now >= startTime` and `status === 'Booked'`).

## Optional Tie-Breaker Enhancements Included

- **Category-Based Recommendations** (*Recommended for You* strip based on member booking history)
- **7-Day Calendar View** toggle in both *My Sessions* and *Mentor Desk*
- **CSV Ledger Export** with reconciliation summary
- **Top Mentors Leaderboard** ranked by completed sessions & credits earned
- **Light / Dark Mode** toggle persisted in `localStorage`
- **Live Demo Audit Drawer** (`src/components/DemoAuditDrawer.tsx`) & **Reset Demo** control

## Running Locally & Testing

```bash
npm install
npm test      # Runs 15 Vitest unit tests verifying all challenge scenarios
npm run build # Typechecks and builds dist/
npm run dev
```
