import { useMemo } from 'react'
import { CalendarDays } from 'lucide-react'
import { getMemberById, getOfferById } from '../domain/skillSwapEngine'
import { Booking, SkillSwapState } from '../domain/types'

interface CalendarGridProps {
  state: SkillSwapState
  bookings: Booking[]
  role: 'learner' | 'mentor'
}

export function CalendarGrid({ state, bookings, role }: CalendarGridProps) {
  const groupedDays = useMemo(() => {
    const map = new Map<
      string,
      { label: string; sortKey: number; items: Booking[] }
    >()
    const active = bookings
      .filter((b) => b.status !== 'Cancelled')
      .slice()
      .sort((a, b) => a.startTime - b.startTime)

    for (const booking of active) {
      const d = new Date(booking.startTime)
      const dayStart = new Date(
        d.getFullYear(),
        d.getMonth(),
        d.getDate()
      ).getTime()
      const key = String(dayStart)
      const label = d.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      })
      if (!map.has(key)) {
        map.set(key, { label, sortKey: dayStart, items: [] })
      }
      map.get(key)!.items.push(booking)
    }

    return Array.from(map.values()).sort((a, b) => a.sortKey - b.sortKey)
  }, [bookings])

  if (groupedDays.length === 0) {
    return (
      <div className="surface-card rounded-2xl p-10 text-center">
        <CalendarDays className="mx-auto h-8 w-8 text-[var(--text-secondary)]" />
        <p className="font-editorial mt-2 text-lg font-semibold">
          No upcoming or completed sessions on your calendar
        </p>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Booked and completed sessions appear here grouped by day.
        </p>
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {groupedDays.map((day) => (
        <div key={day.sortKey} className="surface-card rounded-2xl p-4">
          <div className="border-b border-[var(--border-subtle)] pb-2 text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
            {day.label}
          </div>
          <div className="mt-3 space-y-2.5">
            {day.items.map((b) => {
              const offer = getOfferById(state, b.offerId)
              const peer = getMemberById(
                state,
                role === 'learner' ? b.mentorId : b.learnerId
              )
              const startTime = new Date(b.startTime).toLocaleTimeString(
                undefined,
                { hour: 'numeric', minute: '2-digit' }
              )
              const endTime = new Date(b.endTime).toLocaleTimeString(undefined, {
                hour: 'numeric',
                minute: '2-digit',
              })
              return (
                <div
                  key={b.id}
                  className="surface-muted rounded-xl p-3 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-num font-bold text-[var(--text-primary)]">
                      {startTime}–{endTime}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        b.status === 'Completed'
                          ? 'bg-[var(--emerald-soft)] text-[var(--emerald-ok)]'
                          : 'bg-[var(--amber-soft)] text-[var(--amber-warn)]'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <div className="font-semibold text-[var(--text-primary)]">
                    {offer?.title}
                  </div>
                  <div className="flex items-center justify-between text-[var(--text-secondary)]">
                    <span>
                      {role === 'learner' ? 'Mentor' : 'Learner'}: {peer?.name}
                    </span>
                    <span className="font-mono-num font-semibold">
                      {b.creditCost} cr
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
