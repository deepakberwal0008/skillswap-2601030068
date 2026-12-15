import { CheckCircle2, Circle, Sparkles, X } from 'lucide-react'
import { AuditProgress } from '../state/useSkillSwapStore'
import { ActiveTab } from './Header'

interface DemoAuditDrawerProps {
  open: boolean
  audit: AuditProgress
  onClose: () => void
  onJumpToScenario: (memberId: string, tab: ActiveTab) => void
}

export function DemoAuditDrawer({
  open,
  audit,
  onClose,
  onJumpToScenario,
}: DemoAuditDrawerProps) {
  if (!open) return null

  const items: {
    key: keyof AuditProgress
    label: string
    hint: string
    memberId: string
    tab: ActiveTab
  }[] = [
    {
      key: 'bookedSuccess',
      label: 'Book session & deduct credits (10 → 7)',
      hint: 'Priya (10 cr) → Book any 3-credit offer in Marketplace',
      memberId: 'm-priya',
      tab: 'marketplace',
    },
    {
      key: 'blockedCredits',
      label: 'Block 5-credit booking with 4 credits',
      hint: 'Aarav (4 cr) → Try booking "SQL Joins" (5 cr)',
      memberId: 'm-aarav',
      tab: 'marketplace',
    },
    {
      key: 'blockedSelf',
      label: 'Block booking your own offer',
      hint: 'Priya → Click "Your Offer" on React Hooks → Attempt',
      memberId: 'm-priya',
      tab: 'marketplace',
    },
    {
      key: 'blockedTakenOrPast',
      label: 'Block taken or past time slot',
      hint: 'Rohan → Open React Hooks → Click Taken or Past slot',
      memberId: 'm-rohan',
      tab: 'marketplace',
    },
    {
      key: 'blockedLimit3',
      label: 'Block 4th active booking (max 3)',
      hint: 'Aarav (2/3) → Book 1 cheap slot (1–4 cr) → Try another',
      memberId: 'm-aarav',
      tab: 'marketplace',
    },
    {
      key: 'blockedOverlap',
      label: 'Block overlapping session time',
      hint: 'Rohan → Book React Hooks (+24h) → Try UI Typography (+24h30m)',
      memberId: 'm-rohan',
      tab: 'marketplace',
    },
    {
      key: 'cancelledFullRefund',
      label: 'Cancel ≥2h before → 100% refund & slot opens',
      hint: 'Aarav → My Sessions → Cancel BK-1001 (+5h, cost 3)',
      memberId: 'm-aarav',
      tab: 'sessions',
    },
    {
      key: 'cancelledHalfRefund',
      label: 'Cancel <2h before → 50% rounded down (3 → 1)',
      hint: 'Aarav → My Sessions → Cancel BK-1002 (+55m, cost 3)',
      memberId: 'm-aarav',
      tab: 'sessions',
    },
    {
      key: 'mentorCompleted',
      label: 'Mentor completes session after start → earns credits',
      hint: 'Priya → Mentor Desk → Mark BK-1003 (-45m) Completed',
      memberId: 'm-priya',
      tab: 'mentor',
    },
    {
      key: 'ratedOnce',
      label: 'Rate completed session (1–5) & update average',
      hint: 'Rohan → My Sessions → Rate BK-1005',
      memberId: 'm-rohan',
      tab: 'sessions',
    },
    {
      key: 'blockedSecondRating',
      label: 'Block second rating on same session',
      hint: 'Rohan → My Sessions → Click locked rating on BK-1005/1006',
      memberId: 'm-rohan',
      tab: 'sessions',
    },
    {
      key: 'createdOffer',
      label: 'Create validated mentor offer with future slots',
      hint: 'Any member → Mentor Desk → Publish valid offer',
      memberId: 'm-priya',
      tab: 'mentor',
    },
  ]

  const doneCount = items.filter((item) => audit[item.key]).length
  const pct = Math.round((doneCount / items.length) * 100)

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Live Evaluation Audit Checklist"
    >
      <div className="animate-drawer-in surface-card flex h-full w-full max-w-md flex-col shadow-2xl">
        <div className="border-b border-[var(--border-subtle)] px-5 py-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
                <h2 className="font-editorial text-xl font-semibold">
                  Live Evaluation Audit
                </h2>
              </div>
              <p className="font-mono-num text-xs text-[var(--text-secondary)]">
                {doneCount} / {items.length} checkpoints verified ({pct}%)
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close audit checklist"
              className="rounded-xl p-1.5 text-[var(--text-secondary)] transition hover:rotate-90 hover:bg-[var(--bg-muted)] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          {/* Smooth progress bar */}
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
            <div
              className="h-full rounded-full bg-[var(--emerald-ok)] transition-all duration-500 ease-out"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {items.map((item, idx) => {
            const passed = audit[item.key]
            return (
              <div
                key={item.key}
                style={{ animationDelay: `${Math.min(idx * 25, 250)}ms` }}
                className={`animate-rise-in rounded-xl border p-3 transition ${
                  passed
                    ? 'border-[var(--emerald-ok)]/40 bg-[var(--emerald-soft)]/60'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-muted)]/50 hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    {passed ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--emerald-ok)]" />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
                    )}
                    <div>
                      <div className="text-xs font-bold text-[var(--text-primary)]">
                        {item.label}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                        {item.hint}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onJumpToScenario(item.memberId, item.tab)
                      onClose()
                    }}
                    className="shrink-0 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-solid)] px-2.5 py-1 text-[11px] font-bold text-[var(--text-primary)] transition hover:-translate-y-0.5 hover:border-[var(--accent-primary)] cursor-pointer"
                  >
                    Go →
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
