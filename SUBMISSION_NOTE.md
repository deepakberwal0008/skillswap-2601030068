# SkillSwap — Submission Note

- **Roll Number:** `2601030068`
- **Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Vitest, LocalStorage persistence

## Completed Features

### Core Required Modules
- **Landing & Member Switching:** Prominently displays Roll No `2601030068`, live member telemetry, and a top-bar member switcher across 5 demo members (`Aarav Mehta`, `Priya Nair`, `Rohan Kulkarni`, `Maya Chen`, `Elena Rostova`) with instant state consistency across all views.
- **Skill Marketplace:** 15 seeded skill offers (`>= 12` required) with search by skill/mentor, Category & Level filters, sorting (rating, cost asc/desc, open slots), `Fully Booked` disabling, and self-booking protection.
- **Credit Wallet & Ledger:** 10 starting credits per member, escrow tracking, live reconciliation check (`10 + sum(ledger) === balance`), and full transaction history (`booking`, `refund`, `earning`) with booking IDs and timestamps.
- **Session Booking & Strict Validation:** Enforces all 5 blocking rules in `validateBooking()` and `bookSlot()` inside `src/domain/skillSwapEngine.ts` (insufficient credits, taken/past slot, 3 active booking cap, overlapping start/end intervals across 30m/60m durations, and self-offer block) with immediate ledger deduction and unique `BK-XXXX` confirmation.
- **My Sessions:** Status lifecycle (`Booked` → `Completed` / `Cancelled`), 2-hour cancellation rule (`>= 2h` full refund; `< 2h` `Math.floor(cost * 0.5)`), slot release on cancel, and single-submission 1–5 star ratings updating offer averages.
- **Mentor Desk:** Validated offer creation (`title`, `category`, `level`, `duration`, `creditCost 1..5`, `>= 1` future non-overlapping slot), chronologically sorted bookings, and real-time `Mark Completed` guard (`now >= startTime`, blocked on `Cancelled`).
- **Persistence & Reset:** Automatic `localStorage` persistence surviving page refreshes, cross-tab storage sync, and a `Reset Demo` button.

### Optional Enhancements Implemented
- Category-based skill recommendations in Marketplace
- 7-Day Calendar View toggle in *My Sessions* and *Mentor Desk*
- One-click RFC-4180 CSV ledger export in *Credit Wallet*
- Live Top Mentors leaderboard
- Persisted Light / Dark theme toggle
- Live Evaluation Audit drawer mapping directly to self-test checkpoints

## AI Tools Used
- **Google Antigravity & Gemini** for architecture analysis, single-engine TypeScript implementation, UI engineering, automated Vitest verification, and deployment.

## Known Issues / Notes
- All data is stored locally in browser `localStorage` (no external backend database), as permitted by the challenge guidelines; clearing browser storage or clicking **Reset Demo** re-anchors demo slots relative to the current clock (`Date.now()`).
- In the Marketplace, `Fully Booked` offer cards disable booking directly (`Fully Booked — Cannot Be Booked`), while individual taken/past slots inside multi-slot offers remain clickable in the Booking Modal so reviewers can directly observe the engine's rejection banners.
