import { FormEvent, useMemo, useState } from 'react'
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  Coins,
  List,
  Lock,
  Plus,
  Trash2,
} from 'lucide-react'
import {
  ALL_CATEGORIES,
  ALL_DURATIONS,
  ALL_LEVELS,
  getMemberById,
  getMentorBookings,
  getOfferById,
  getOpenSlotsForOffer,
} from '../domain/skillSwapEngine'
import {
  CreateOfferInput,
  SessionDuration,
  SkillCategory,
  SkillLevel,
  SkillSwapState,
} from '../domain/types'
import {
  formatDateTimeRange,
  formatRelativeTime,
  toLocalDateTimeInputValue,
} from '../utils/formatters'
import { CalendarGrid } from './CalendarGrid'

interface MentorDeskViewProps {
  state: SkillSwapState
  now: number
  onCreateOffer: (input: Omit<CreateOfferInput, 'mentorId'>) => {
    ok: boolean
    message: string
  }
  onCompleteSession: (bookingId: string) => void
}

export function MentorDeskView({
  state,
  now,
  onCreateOffer,
  onCompleteSession,
}: MentorDeskViewProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<SkillCategory>('Programming')
  const [level, setLevel] = useState<SkillLevel>('Beginner')
  const [durationMinutes, setDurationMinutes] = useState<SessionDuration>(30)
  const [creditCost, setCreditCost] = useState<string>('2')
  const [slotInput, setSlotInput] = useState<string>(() =>
    toLocalDateTimeInputValue(Date.now() + 3 * 60 * 60_000)
  )
  const [slotTimes, setSlotTimes] = useState<number[]>([])
  const [formError, setFormError] = useState<string | null>(null)
  const [formSuccess, setFormSuccess] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list')

  const activeMember =
    state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0]

  const mentorOffers = useMemo(
    () => state.offers.filter((o) => o.mentorId === activeMember.id),
    [state.offers, activeMember.id]
  )

  const mentorBookings = useMemo(
    () => getMentorBookings(state, activeMember.id),
    [state, activeMember.id]
  )

  const addCustomSlot = () => {
    setFormError(null)
    if (!slotInput) {
      setFormError('Pick a date and time before adding a slot.')
      return
    }
    const parsed = new Date(slotInput).getTime()
    if (!Number.isFinite(parsed)) {
      setFormError('Invalid date/time entered.')
      return
    }
    if (parsed <= Date.now()) {
      setFormError('Rejected: Time slots must be in the future.')
      return
    }
    if (slotTimes.includes(parsed)) {
      setFormError('That exact slot time is already in your list.')
      return
    }
    setSlotTimes((prev) => [...prev, parsed].sort((a, b) => a - b))
  }

  const addQuickRelativeSlot = (hoursOffset: number) => {
    setFormError(null)
    const snapped =
      Math.floor((Date.now() + hoursOffset * 60 * 60_000) / 60_000) * 60_000
    if (!slotTimes.includes(snapped)) {
      setSlotTimes((prev) => [...prev, snapped].sort((a, b) => a - b))
    }
  }

  const removeSlot = (ts: number) => {
    setSlotTimes((prev) => prev.filter((item) => item !== ts))
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)
    setFormSuccess(null)

    const parsedCost = Number(creditCost)
    const res = onCreateOffer({
      title,
      description,
      category,
      level,
      durationMinutes,
      creditCost: Number.isInteger(parsedCost) ? parsedCost : -1,
      slotStartTimes: slotTimes,
    })

    if (!res.ok) {
      setFormError(res.message)
      return
    }

    setFormSuccess(res.message)
    setTitle('')
    setDescription('')
    setCreditCost('2')
    setSlotTimes([])
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Create Offer Form */}
      <section className="surface-card rounded-2xl p-5 lg:col-span-5 h-fit">
        <div className="border-b border-[var(--border-subtle)] pb-3">
          <h2 className="font-editorial text-xl font-semibold">
            Create a Skill Offer
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Publishing as{' '}
            <strong className="text-[var(--text-primary)]">
              {activeMember.name}
            </strong>
            . Add at least 1 future time slot.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
          <div>
            <label
              htmlFor="offer-title"
              className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]"
            >
              Skill Title *
            </label>
            <input
              id="offer-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. TypeScript Generics & Narrowing"
              className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm transition focus:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="offer-category"
                className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]"
              >
                Category
              </label>
              <select
                id="offer-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as SkillCategory)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm font-medium focus:border-[var(--accent-primary)] focus:outline-none cursor-pointer"
              >
                {ALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="offer-level"
                className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]"
              >
                Level
              </label>
              <select
                id="offer-level"
                value={level}
                onChange={(e) => setLevel(e.target.value as SkillLevel)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm font-medium focus:border-[var(--accent-primary)] focus:outline-none cursor-pointer"
              >
                {ALL_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="offer-duration"
                className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]"
              >
                Duration
              </label>
              <select
                id="offer-duration"
                value={durationMinutes}
                onChange={(e) =>
                  setDurationMinutes(Number(e.target.value) as SessionDuration)
                }
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm font-medium focus:border-[var(--accent-primary)] focus:outline-none cursor-pointer"
              >
                {ALL_DURATIONS.map((d) => (
                  <option key={d} value={d}>
                    {d} minutes
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="offer-cost"
                className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]"
              >
                Credits (1–5) *
              </label>
              <input
                id="offer-cost"
                type="number"
                min={1}
                max={5}
                value={creditCost}
                onChange={(e) => setCreditCost(e.target.value)}
                className="font-mono-num mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="offer-desc"
              className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]"
            >
              Session Summary
            </label>
            <textarea
              id="offer-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What learners will build or practice..."
              className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          {/* Slot Builder */}
          <div className="surface-muted rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="slot-datetime-input"
                className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]"
              >
                Time Slots ({slotTimes.length}) *
              </label>
              <span className="text-[11px] text-[var(--text-secondary)]">
                Quick add or custom
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { label: '+3h', hours: 3 },
                { label: '+6h', hours: 6 },
                { label: '+1 day', hours: 24 },
                { label: '+2 days', hours: 48 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => addQuickRelativeSlot(preset.hours)}
                  className="font-mono-num rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] transition hover:-translate-y-0.5 hover:border-[var(--accent-primary)] cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                id="slot-datetime-input"
                type="datetime-local"
                value={slotInput}
                onChange={(e) => setSlotInput(e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-1.5 text-xs focus:border-[var(--accent-primary)] focus:outline-none"
              />
              <button
                type="button"
                onClick={addCustomSlot}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[var(--text-primary)] px-3 py-1.5 text-xs font-bold text-[var(--bg-canvas)] transition hover:opacity-90 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Slot
              </button>
            </div>

            {slotTimes.length > 0 && (
              <ul className="space-y-1.5 pt-1">
                {slotTimes.map((ts) => (
                  <li
                    key={ts}
                    className="animate-rise-in flex items-center justify-between rounded-lg bg-[var(--bg-surface-solid)] px-2.5 py-1.5 text-xs"
                  >
                    <span>{formatDateTimeRange(ts, durationMinutes)}</span>
                    <button
                      type="button"
                      onClick={() => removeSlot(ts)}
                      aria-label="Remove slot"
                      className="text-[var(--crimson-err)] hover:opacity-80 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {formError && (
            <div
              role="alert"
              className="animate-toast-in flex items-start gap-2 rounded-xl border border-[var(--crimson-err)]/40 bg-[var(--crimson-soft)] p-3 text-xs font-semibold text-[var(--crimson-err)]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {formSuccess && (
            <div
              role="status"
              className="animate-toast-in flex items-start gap-2 rounded-xl border border-[var(--emerald-ok)]/40 bg-[var(--emerald-soft)] p-3 text-xs font-semibold text-[var(--emerald-ok)]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formSuccess}</span>
            </div>
          )}

          <button
            type="submit"
            className="btn-shimmer w-full rounded-xl py-2.5 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            Publish Skill Offer
          </button>
        </form>
      </section>

      {/* Right: Mentor Bookings & Active Offers */}
      <div className="space-y-6 lg:col-span-7">
        {/* Incoming Bookings */}
        <section className="surface-card rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
            <div>
              <h2 className="font-editorial text-xl font-semibold">
                Bookings on Your Offers ({mentorBookings.length})
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Sorted chronologically by start time. Mark Completed after start
                time to earn credits.
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-xl bg-[var(--bg-muted)] p-1">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-[var(--bg-surface-solid)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                List
              </button>
              <button
                type="button"
                onClick={() => setViewMode('calendar')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  viewMode === 'calendar'
                    ? 'bg-[var(--bg-surface-solid)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <CalendarDays className="h-3.5 w-3.5" />
                Calendar
              </button>
            </div>
          </div>

          <div className="mt-4">
            {viewMode === 'calendar' ? (
              <CalendarGrid
                state={state}
                bookings={mentorBookings}
                role="mentor"
              />
            ) : mentorBookings.length === 0 ? (
              <div className="surface-muted rounded-xl p-8 text-center text-sm text-[var(--text-secondary)]">
                No learners have booked {activeMember.name}&apos;s offers yet.
              </div>
            ) : (
              <div className="space-y-3">
                {mentorBookings.map((booking, idx) => {
                  const offer = getOfferById(state, booking.offerId)
                  const learner = getMemberById(state, booking.learnerId)
                  const hasStarted = now >= booking.startTime
                  const canComplete =
                    booking.status === 'Booked' && hasStarted

                  return (
                    <div
                      key={booking.id}
                      style={{ animationDelay: `${Math.min(idx * 45, 270)}ms` }}
                      className="animate-rise-in surface-muted flex flex-col gap-3 rounded-xl p-4 transition hover:-translate-y-0.5 hover:border-[var(--border-strong)] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-num rounded bg-[var(--bg-surface-solid)] px-2 py-0.5 text-xs font-bold">
                            {booking.id}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              booking.status === 'Booked'
                                ? 'bg-[var(--amber-soft)] text-[var(--amber-warn)]'
                                : booking.status === 'Completed'
                                  ? 'bg-[var(--emerald-soft)] text-[var(--emerald-ok)]'
                                  : 'bg-[var(--crimson-soft)] text-[var(--crimson-err)]'
                            }`}
                          >
                            {booking.status}
                          </span>
                          <span className="font-mono-num inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-primary)]">
                            <Coins className="h-3 w-3" />
                            +{booking.creditCost} cr payout
                          </span>
                        </div>
                        <div className="font-bold text-sm text-[var(--text-primary)]">
                          {offer?.title}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-secondary)]">
                          <span>
                            Learner:{' '}
                            <strong className="text-[var(--text-primary)]">
                              {learner?.name}
                            </strong>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDateTimeRange(
                              booking.startTime,
                              booking.durationMinutes
                            )}
                          </span>
                          <span className="font-mono-num">
                            ({formatRelativeTime(booking.startTime, now)})
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {booking.status === 'Completed' ? (
                          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--emerald-soft)] px-3 py-2 text-xs font-bold text-[var(--emerald-ok)]">
                            <CheckCircle2 className="h-4 w-4" />
                            Completed (+{booking.creditCost} cr)
                          </span>
                        ) : canComplete ? (
                          <button
                            type="button"
                            onClick={() => onCompleteSession(booking.id)}
                            className="btn-shimmer inline-flex items-center gap-1.5 rounded-xl bg-[var(--emerald-ok)] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
                          >
                            <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                            Mark Completed (+{booking.creditCost} cr)
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onCompleteSession(booking.id)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface-solid)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                            title={
                              booking.status === 'Cancelled'
                                ? 'Cancelled sessions cannot be completed'
                                : 'Available only after session start time'
                            }
                          >
                            <Lock className="h-3.5 w-3.5" />
                            {booking.status === 'Cancelled'
                              ? 'Cancelled (Locked)'
                              : `Starts ${formatRelativeTime(booking.startTime, now)}`}
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </section>

        {/* Mentor's Published Offers Summary */}
        <section className="surface-card rounded-2xl p-5">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Your Listed Offers ({mentorOffers.length})
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {mentorOffers.map((offer) => {
              const open = getOpenSlotsForOffer(state, offer.id, now).length
              return (
                <div
                  key={offer.id}
                  className="surface-muted rounded-xl p-3.5 text-xs space-y-1 transition hover:border-[var(--border-strong)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-[var(--text-primary)]">
                      {offer.title}
                    </span>
                    <span className="font-mono-num font-bold text-[var(--accent-primary)]">
                      {offer.creditCost} cr
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[var(--text-secondary)]">
                    <span>
                      {offer.category} · {offer.level} · {offer.durationMinutes}m
                    </span>
                    <span
                      className={`font-mono-num font-semibold ${
                        open === 0
                          ? 'text-[var(--crimson-err)]'
                          : 'text-[var(--emerald-ok)]'
                      }`}
                    >
                      {open === 0 ? 'Fully Booked' : `${open} open`}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}
