import { useMemo, useState } from 'react'
import {
  Ban,
  CalendarDays,
  CheckCircle2,
  Clock,
  List,
  Lock,
  Star,
  XCircle,
} from 'lucide-react'
import {
  getLearnerBookings,
  getMemberById,
  getOfferById,
  previewCancellationRefund,
} from '../domain/skillSwapEngine'
import { Booking, BookingStatus, SkillSwapState } from '../domain/types'
import { formatDateTimeRange, formatRelativeTime } from '../utils/formatters'
import { CalendarGrid } from './CalendarGrid'

interface MySessionsViewProps {
  state: SkillSwapState
  now: number
  onCancelBooking: (bookingId: string) => void
  onRateSession: (bookingId: string, rating: number, note?: string) => void
  onGoToMarketplace: () => void
}

export function MySessionsView({
  state,
  now,
  onCancelBooking,
  onRateSession,
  onGoToMarketplace,
}: MySessionsViewProps) {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list')
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'All'>('All')
  const [confirmCancelBooking, setConfirmCancelBooking] =
    useState<Booking | null>(null)
  const [ratingDrafts, setRatingDrafts] = useState<Record<string, number>>({})
  const [reviewDrafts, setReviewDrafts] = useState<Record<string, string>>({})

  const activeMember =
    state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0]

  const allBookings = useMemo(
    () => getLearnerBookings(state, activeMember.id),
    [state, activeMember.id]
  )

  const filteredBookings = useMemo(() => {
    if (statusFilter === 'All') return allBookings
    return allBookings.filter((b) => b.status === statusFilter)
  }, [allBookings, statusFilter])

  const activeCount = allBookings.filter((b) => b.status === 'Booked').length

  return (
    <div className="space-y-5">
      {/* Header Controls */}
      <div className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4 sm:px-5">
        <div>
          <h2 className="font-editorial text-xl font-semibold">
            My Learning Sessions — {activeMember.name}
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Active bookings:{' '}
            <strong className="font-mono-num text-[var(--text-primary)]">
              {activeCount}/3
            </strong>{' '}
            · Cancel ≥2h ahead for 100% refund, &lt;2h for 50% rounded down.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl bg-[var(--bg-muted)] p-1">
            {(['All', 'Booked', 'Completed', 'Cancelled'] as const).map(
              (status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                    statusFilter === status
                      ? 'bg-[var(--bg-surface-solid)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {status}
                </button>
              )
            )}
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
      </div>

      {/* Cancel Confirmation Modal */}
      {confirmCancelBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="animate-modal-in surface-card w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="font-editorial text-xl font-semibold">
              Cancel Session {confirmCancelBooking.id}?
            </h3>
            {(() => {
              const preview = previewCancellationRefund(confirmCancelBooking, now)
              const offer = getOfferById(state, confirmCancelBooking.offerId)
              return (
                <>
                  <p className="text-sm text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">
                      {offer?.title}
                    </strong>{' '}
                    starts{' '}
                    <span className="font-mono-num font-semibold">
                      {formatRelativeTime(confirmCancelBooking.startTime, now)}
                    </span>
                    .
                  </p>
                  <div
                    className={`rounded-xl border p-3.5 text-sm ${
                      preview.isFullRefund
                        ? 'border-[var(--emerald-ok)]/40 bg-[var(--emerald-soft)] text-[var(--emerald-ok)]'
                        : 'border-[var(--amber-warn)]/40 bg-[var(--amber-soft)] text-[var(--amber-warn)]'
                    }`}
                  >
                    <div className="font-bold">
                      {preview.isFullRefund
                        ? '≥ 2 hours before start → 100% Full Refund'
                        : '< 2 hours before start → 50% Refund (rounded down)'}
                    </div>
                    <div className="font-mono-num mt-1 text-xs">
                      Session cost: {confirmCancelBooking.creditCost} cr → You
                      receive{' '}
                      <strong>+{preview.refundAmount} credit(s)</strong>, and
                      the slot reopens.
                    </div>
                  </div>
                </>
              )
            })()}
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmCancelBooking(null)}
                className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={() => {
                  onCancelBooking(confirmCancelBooking.id)
                  setConfirmCancelBooking(null)
                }}
                className="btn-shimmer rounded-xl bg-[var(--crimson-err)] px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'calendar' ? (
        <CalendarGrid state={state} bookings={allBookings} role="learner" />
      ) : filteredBookings.length === 0 ? (
        <div className="animate-rise-in surface-card rounded-2xl p-10 text-center">
          <p className="font-editorial text-xl font-semibold">
            {allBookings.length === 0
              ? 'No booked sessions yet'
              : `No ${statusFilter.toLowerCase()} sessions`}
          </p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Browse the Skill Marketplace to book an open slot with a peer mentor.
          </p>
          {allBookings.length === 0 && (
            <button
              type="button"
              onClick={onGoToMarketplace}
              className="btn-shimmer mt-4 rounded-xl px-4 py-2 text-sm font-bold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Explore Marketplace →
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredBookings.map((booking, idx) => {
            const offer = getOfferById(state, booking.offerId)
            const mentor = getMemberById(state, booking.mentorId)
            const preview = previewCancellationRefund(booking, now)
            const selectedStars = ratingDrafts[booking.id] ?? 5

            return (
              <article
                key={booking.id}
                style={{ animationDelay: `${Math.min(idx * 45, 270)}ms` }}
                className="animate-rise-in surface-card surface-card-interactive rounded-2xl p-4 sm:p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-num rounded-md bg-[var(--bg-muted)] px-2 py-0.5 text-xs font-bold text-[var(--text-primary)]">
                        {booking.id}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          booking.status === 'Booked'
                            ? 'bg-[var(--amber-soft)] text-[var(--amber-warn)]'
                            : booking.status === 'Completed'
                              ? 'bg-[var(--emerald-soft)] text-[var(--emerald-ok)]'
                              : 'bg-[var(--crimson-soft)] text-[var(--crimson-err)]'
                        }`}
                      >
                        {booking.status === 'Booked' && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[var(--amber-warn)] animate-pulse" />
                        )}
                        {booking.status === 'Completed' && (
                          <CheckCircle2 className="h-3 w-3" />
                        )}
                        {booking.status === 'Cancelled' && (
                          <XCircle className="h-3 w-3" />
                        )}
                        {booking.status}
                      </span>
                      <span className="font-mono-num text-xs font-semibold text-[var(--accent-primary)]">
                        {booking.creditCost} credit
                        {booking.creditCost > 1 ? 's' : ''}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-[var(--text-primary)]">
                      {offer?.title ?? 'Skill Session'}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-secondary)]">
                      <span>
                        Mentor:{' '}
                        <strong className="text-[var(--text-primary)]">
                          {mentor?.name}
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDateTimeRange(
                          booking.startTime,
                          booking.durationMinutes
                        )}
                      </span>
                      <span className="font-mono-num font-medium">
                        ({formatRelativeTime(booking.startTime, now)})
                      </span>
                    </div>
                  </div>

                  {/* Action Controls */}
                  <div className="flex flex-wrap items-center gap-3">
                    {booking.status === 'Booked' && (
                      <div className="flex flex-col items-start gap-1 sm:items-end">
                        <button
                          type="button"
                          onClick={() => setConfirmCancelBooking(booking)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--crimson-err)]/40 bg-[var(--crimson-soft)] px-3.5 py-2 text-xs font-bold text-[var(--crimson-err)] transition hover:-translate-y-0.5 hover:shadow-xs cursor-pointer"
                        >
                          <Ban className="h-3.5 w-3.5" />
                          Cancel Session
                        </button>
                        <span className="font-mono-num text-[11px] text-[var(--text-secondary)]">
                          {preview.isFullRefund
                            ? `Full refund: +${preview.refundAmount} cr (≥2h)`
                            : `50% floored: +${preview.refundAmount} cr (<2h)`}
                        </span>
                      </div>
                    )}

                    {booking.status === 'Cancelled' && (
                      <span className="font-mono-num text-xs text-[var(--text-secondary)]">
                        Refunded +{booking.refundAmount ?? 0} cr · Slot reopened
                      </span>
                    )}

                    {booking.status === 'Completed' && (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onCancelBooking(booking.id)}
                          className="inline-flex items-center gap-1 rounded-xl border border-dashed border-[var(--border-strong)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                          title="Completed sessions cannot be cancelled"
                        >
                          <Lock className="h-3 w-3" />
                          Cancel Locked
                        </button>

                        {booking.rating !== null ? (
                          <button
                            type="button"
                            onClick={() => onRateSession(booking.id, 5)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--emerald-ok)]/30 bg-[var(--emerald-soft)] px-3 py-1.5 text-xs font-bold text-[var(--emerald-ok)] cursor-pointer"
                            title="Already rated — clicking verifies duplicate rating is blocked"
                          >
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                            Rated {booking.rating}/5 (Locked)
                          </button>
                        ) : (
                          <div className="surface-muted flex flex-wrap items-center gap-2 rounded-xl p-2">
                            <div
                              className="flex items-center gap-0.5"
                              role="group"
                              aria-label="Select star rating from 1 to 5"
                            >
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  aria-label={`Rate ${star} stars`}
                                  onClick={() =>
                                    setRatingDrafts((prev) => ({
                                      ...prev,
                                      [booking.id]: star,
                                    }))
                                  }
                                  className="p-0.5 transition-transform hover:scale-125 cursor-pointer"
                                >
                                  <Star
                                    className={`h-4 w-4 ${
                                      star <= selectedStars
                                        ? 'fill-amber-400 text-amber-500'
                                        : 'text-[var(--text-secondary)]'
                                    }`}
                                  />
                                </button>
                              ))}
                            </div>
                            <input
                              type="text"
                              value={reviewDrafts[booking.id] ?? ''}
                              onChange={(e) =>
                                setReviewDrafts((prev) => ({
                                  ...prev,
                                  [booking.id]: e.target.value,
                                }))
                              }
                              placeholder="Optional note..."
                              className="w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2 py-1 text-xs focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                onRateSession(
                                  booking.id,
                                  selectedStars,
                                  reviewDrafts[booking.id] ?? ''
                                )
                              }
                              className="btn-shimmer rounded-lg bg-[var(--emerald-ok)] px-2.5 py-1 text-xs font-bold text-white cursor-pointer"
                            >
                              Submit Rating
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
