import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  Coins,
  Lock,
  ShieldAlert,
  Star,
  X,
  XCircle,
} from 'lucide-react'
import {
  getMemberById,
  getOfferRatingSummary,
  getOfferSlots,
  validateBooking,
} from '../domain/skillSwapEngine'
import { Booking, SkillOffer, SkillSwapState } from '../domain/types'
import { formatDateTimeRange, formatRelativeTime } from '../utils/formatters'

interface BookingModalProps {
  state: SkillSwapState
  offer: SkillOffer
  now: number
  onClose: () => void
  onBookSlot: (
    offerId: string,
    slotId: string
  ) => { ok: boolean; message: string; data?: Booking }
  onGoToSessions: () => void
}

export function BookingModal({
  state,
  offer,
  now,
  onClose,
  onBookSlot,
  onGoToSessions,
}: BookingModalProps) {
  const slots = getOfferSlots(state, offer.id)
  const defaultSlot =
    slots.find((s) => s.bookedByBookingId === null && s.startTime > now) ??
    slots[0] ??
    null

  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    defaultSlot?.id ?? ''
  )
  const [feedback, setFeedback] = useState<{
    ok: boolean
    message: string
    bookingId?: string
  } | null>(null)

  useEffect(() => {
    setFeedback(null)
    if (!slots.some((s) => s.id === selectedSlotId)) {
      const next =
        slots.find((s) => s.bookedByBookingId === null && s.startTime > now) ??
        slots[0] ??
        null
      setSelectedSlotId(next?.id ?? '')
    }
  }, [offer.id, now, selectedSlotId, slots])

  const mentor = getMemberById(state, offer.mentorId)
  const activeMember = getMemberById(state, state.activeMemberId)
  const rating = getOfferRatingSummary(state, offer.id)

  const validation = selectedSlotId
    ? validateBooking(state, state.activeMemberId, offer.id, selectedSlotId, now)
    : null

  const handleConfirm = () => {
    if (!selectedSlotId) return
    const result = onBookSlot(offer.id, selectedSlotId)
    setFeedback({
      ok: result.ok,
      message: result.message,
      bookingId: result.data?.id,
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="animate-modal-in surface-card relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-solid)]/95 px-6 py-4 backdrop-blur-md">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded-full bg-[var(--bg-muted)] px-2.5 py-0.5 text-[var(--text-secondary)]">
                {offer.category}
              </span>
              <span className="rounded-full bg-[var(--bg-muted)] px-2.5 py-0.5 text-[var(--text-secondary)]">
                {offer.level}
              </span>
              <span className="font-mono-num inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[var(--accent-primary)]">
                <Coins className="h-3 w-3" />
                {offer.creditCost} credit{offer.creditCost > 1 ? 's' : ''}
              </span>
              <span className="inline-flex items-center gap-1 text-[var(--text-secondary)]">
                <Clock className="h-3 w-3" />
                {offer.durationMinutes} min
              </span>
            </div>
            <h2
              id="booking-modal-title"
              className="font-editorial mt-1.5 text-2xl font-semibold"
            >
              {offer.title}
            </h2>
            <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
              Mentor:{' '}
              <strong className="text-[var(--text-primary)]">
                {mentor?.name}
              </strong>{' '}
              ·{' '}
              {rating.average !== null ? (
                <span className="inline-flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                  <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                    {rating.average}
                  </span>{' '}
                  ({rating.count})
                </span>
              ) : (
                <span>New offer</span>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="rounded-xl p-1.5 text-[var(--text-secondary)] transition hover:rotate-90 hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-12">
          {/* Left: Slot Selection */}
          <div className="space-y-4 md:col-span-6">
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {offer.description}
            </p>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Select a Time Slot
                </h3>
                <span className="text-[11px] text-[var(--text-secondary)]">
                  1 learner per slot
                </span>
              </div>

              {slots.length === 0 ? (
                <div className="surface-muted rounded-xl p-4 text-sm text-[var(--text-secondary)]">
                  No time slots configured for this offer yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {slots.map((slot) => {
                    const isTaken = slot.bookedByBookingId !== null
                    const isPast = slot.startTime <= now
                    const isSelected = slot.id === selectedSlotId
                    const takenBooking = isTaken
                      ? state.bookings.find((b) => b.id === slot.bookedByBookingId)
                      : null
                    const takenByMember = takenBooking
                      ? getMemberById(state, takenBooking.learnerId)
                      : null

                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => {
                          setSelectedSlotId(slot.id)
                          setFeedback(null)
                        }}
                        className={`w-full rounded-xl border p-3 text-left transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? 'scale-[1.01] border-[var(--accent-primary)] bg-[var(--accent-soft)]/55 ring-2 ring-[var(--accent-primary)]/35 shadow-sm'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] hover:-translate-y-0.5 hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[var(--text-primary)]">
                            {formatDateTimeRange(
                              slot.startTime,
                              offer.durationMinutes
                            )}
                          </span>
                          {isTaken ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--crimson-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--crimson-err)]">
                              <Lock className="h-3 w-3" />
                              Taken
                            </span>
                          ) : isPast ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--amber-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--amber-warn)]">
                              Past
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--emerald-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--emerald-ok)]">
                              <span className="h-1.5 w-1.5 rounded-full bg-[var(--emerald-ok)] animate-pulse" />
                              Available
                            </span>
                          )}
                        </div>
                        <div className="mt-1 flex items-center justify-between text-xs text-[var(--text-secondary)]">
                          <span className="font-mono-num">
                            {formatRelativeTime(slot.startTime, now)}
                          </span>
                          {isTaken && takenByMember && (
                            <span>Booked by {takenByMember.name}</span>
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right: 5-Rule Pre-Flight Validation Matrix */}
          <div className="space-y-4 md:col-span-6">
            <div className="surface-muted rounded-2xl p-4">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                <div className="flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 text-[var(--accent-primary)]" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    Pre-Flight Rule Check ({activeMember?.name})
                  </h3>
                </div>
                {validation && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-colors ${
                      validation.valid
                        ? 'bg-[var(--emerald-soft)] text-[var(--emerald-ok)]'
                        : 'bg-[var(--crimson-soft)] text-[var(--crimson-err)]'
                    }`}
                  >
                    {validation.valid ? 'Eligible' : 'Blocked'}
                  </span>
                )}
              </div>

              {validation && validation.checks.length > 0 ? (
                <ul className="mt-3 space-y-2.5">
                  {validation.checks.map((check) => (
                    <li
                      key={check.code}
                      className="flex items-start gap-2.5 text-xs transition-opacity"
                    >
                      {check.passed ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--emerald-ok)]" />
                      ) : (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--crimson-err)] animate-pulse" />
                      )}
                      <div>
                        <div className="font-semibold text-[var(--text-primary)]">
                          {check.label}
                        </div>
                        <div
                          className={
                            check.passed
                              ? 'text-[var(--text-secondary)]'
                              : 'font-medium text-[var(--crimson-err)]'
                          }
                        >
                          {check.detail}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-xs text-[var(--text-secondary)]">
                  Select a slot to run booking validation rules.
                </p>
              )}
            </div>

            {/* Action Result Banner */}
            {feedback && (
              <div
                role="alert"
                className={`animate-toast-in rounded-2xl border p-4 text-sm ${
                  feedback.ok
                    ? 'border-[var(--emerald-ok)]/40 bg-[var(--emerald-soft)] text-[var(--emerald-ok)]'
                    : 'border-[var(--crimson-err)]/40 bg-[var(--crimson-soft)] text-[var(--crimson-err)]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {feedback.ok ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                  ) : (
                    <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
                  )}
                  <div className="space-y-2">
                    <p className="font-semibold">{feedback.message}</p>
                    {feedback.ok && feedback.bookingId && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="font-mono-num rounded-lg bg-[var(--bg-surface-solid)] px-2.5 py-1 text-xs font-bold text-[var(--text-primary)]">
                          Booking ID: {feedback.bookingId}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onClose()
                            onGoToSessions()
                          }}
                          className="btn-shimmer rounded-lg bg-[var(--emerald-ok)] px-3 py-1 text-xs font-bold text-white hover:opacity-90 cursor-pointer"
                        >
                          View in My Sessions →
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-xl border border-[var(--border-subtle)] p-3 text-xs text-[var(--text-secondary)]">
              <div className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                <AlertTriangle className="h-3.5 w-3.5 text-[var(--amber-warn)]" />
                Fair Cancellation Rule
              </div>
              <p className="mt-1">
                Cancel ≥2 hours before start for a <strong>100% refund</strong>;
                cancel &lt;2 hours before for a{' '}
                <strong>50% refund (rounded down)</strong>.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-sm font-semibold text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={!selectedSlotId}
                className="btn-shimmer rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50 cursor-pointer"
                style={{
                  backgroundColor:
                    validation && !validation.valid
                      ? 'var(--crimson-err)'
                      : 'var(--accent-primary)',
                }}
              >
                {validation && !validation.valid
                  ? 'Attempt Booking (Check Block)'
                  : `Confirm Booking (${offer.creditCost} cr)`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
