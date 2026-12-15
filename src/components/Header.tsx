import { useState } from 'react'
import {
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Coins,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  UserCheck,
  Wallet,
} from 'lucide-react'
import {
  getActiveBookingsForLearner,
  getMentorBookings,
  getWalletReconciliation,
} from '../domain/skillSwapEngine'
import { SkillSwapState } from '../domain/types'
import { ThemeMode } from '../state/useSkillSwapStore'

export type ActiveTab = 'marketplace' | 'wallet' | 'sessions' | 'mentor'

interface HeaderProps {
  state: SkillSwapState
  activeTab: ActiveTab
  onTabChange: (tab: ActiveTab) => void
  onSwitchMember: (memberId: string) => void
  theme: ThemeMode
  onToggleTheme: () => void
  onResetDemo: () => void
  onOpenAudit: () => void
  auditDoneCount: number
  auditTotalCount: number
  now: number
}

export function Header({
  state,
  activeTab,
  onTabChange,
  onSwitchMember,
  theme,
  onToggleTheme,
  onResetDemo,
  onOpenAudit,
  auditDoneCount,
  auditTotalCount,
  now,
}: HeaderProps) {
  const [confirmReset, setConfirmReset] = useState(false)

  const activeMember =
    state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0]
  const recon = getWalletReconciliation(state, activeMember.id)
  const activeBookings = getActiveBookingsForLearner(state, activeMember.id)
  const mentorPendingCount = getMentorBookings(state, activeMember.id).filter(
    (b) => b.status === 'Booked' && now >= b.startTime
  ).length

  const tabs: {
    id: ActiveTab
    label: string
    badge: string
    icon: typeof BookOpen
  }[] = [
    {
      id: 'marketplace',
      label: 'Marketplace',
      badge: `${state.offers.length}`,
      icon: BookOpen,
    },
    {
      id: 'wallet',
      label: 'Credit Wallet',
      badge: `${recon.balance} cr`,
      icon: Wallet,
    },
    {
      id: 'sessions',
      label: 'My Sessions',
      badge: `${activeBookings.length}/3`,
      icon: UserCheck,
    },
    {
      id: 'mentor',
      label: 'Mentor Desk',
      badge:
        mentorPendingCount > 0 ? `${mentorPendingCount} ready` : 'Manage',
      icon: Briefcase,
    },
  ]

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Utility & Identity Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          {/* Brand + Prominent Roll Number */}
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: 'var(--accent-primary)' }}
              aria-hidden="true"
            >
              <Coins className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-editorial text-xl font-bold tracking-tight">
                  SkillSwap
                </span>
                <span
                  data-testid="roll-number-badge"
                  className="font-mono-num inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary)',
                  }}
                >
                  ROLL NO: {state.rollNumber}
                </span>
              </div>
              <p className="hidden text-xs text-[var(--text-secondary)] sm:block">
                Peer Skill Exchange &amp; Honest Time-Credit Ledger
              </p>
            </div>
          </div>

          {/* Member Switcher & Utility Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="member-switcher" className="sr-only">
              Active Demo Member
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 shadow-xs">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Member
              </span>
              <select
                id="member-switcher"
                value={activeMember.id}
                onChange={(e) => onSwitchMember(e.target.value)}
                className="bg-transparent text-sm font-semibold text-[var(--text-primary)] outline-none cursor-pointer"
              >
                {state.members.map((m) => {
                  const mRecon = getWalletReconciliation(state, m.id)
                  const mActive = getActiveBookingsForLearner(state, m.id).length
                  return (
                    <option
                      key={m.id}
                      value={m.id}
                      className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
                    >
                      {m.name} ({mRecon.balance} cr · {mActive}/3)
                    </option>
                  )
                })}
              </select>
            </div>

            <button
              type="button"
              onClick={onOpenAudit}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-strong)] cursor-pointer"
              title="Open Self-Test & Demo Scenario Tracker"
            >
              <ClipboardCheck className="h-3.5 w-3.5 text-[var(--emerald-ok)]" />
              <span className="hidden sm:inline">Demo Audit</span>
              <span className="font-mono-num rounded bg-[var(--bg-muted)] px-1.5 py-0.5 text-[11px]">
                {auditDoneCount}/{auditTotalCount}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition hover:border-[var(--border-strong)] cursor-pointer"
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </button>

            {confirmReset ? (
              <div className="flex items-center gap-1 rounded-xl border border-[var(--crimson-err)] bg-[var(--crimson-soft)] px-2 py-1">
                <button
                  type="button"
                  onClick={() => {
                    onResetDemo()
                    setConfirmReset(false)
                  }}
                  className="text-xs font-bold text-[var(--crimson-err)] hover:underline cursor-pointer"
                >
                  Confirm Reset
                </button>
                <span className="text-xs text-[var(--text-secondary)]">/</span>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="text-xs font-medium text-[var(--text-secondary)] hover:underline cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
                title="Reset all demo data to starting state"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Reset Demo</span>
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav
          aria-label="Primary modules"
          className="flex gap-1 overflow-x-auto pb-0.5 pt-1 no-scrollbar"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`group relative flex shrink-0 items-center gap-2 rounded-t-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
                  isActive
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-t border-x border-[var(--border-subtle)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    isActive
                      ? 'text-[var(--accent-primary)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                />
                <span>{tab.label}</span>
                <span
                  className="font-mono-num rounded-full px-2 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: isActive
                      ? 'var(--accent-soft)'
                      : 'var(--bg-muted)',
                    color: isActive
                      ? 'var(--accent-primary)'
                      : 'var(--text-secondary)',
                  }}
                >
                  {tab.badge}
                </span>
              </button>
            )
          })}
        </nav>
      </div>
    </header>
  )
}

interface LandingSummaryStripProps {
  state: SkillSwapState
  onQuickNavigate: (tab: ActiveTab) => void
}

export function LandingSummaryStrip({
  state,
  onQuickNavigate,
}: LandingSummaryStripProps) {
  const activeMember =
    state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0]
  const recon = getWalletReconciliation(state, activeMember.id)
  const activeBookings = getActiveBookingsForLearner(state, activeMember.id)

  return (
    <section
      aria-label="Landing overview and student verification"
      className="surface-card rounded-2xl p-4 sm:p-6 shadow-xs"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--emerald-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--emerald-ok)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Roll Number: <span className="font-mono-num">{state.rollNumber}</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-muted)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
              <Award className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              Active: {activeMember.name} · {activeMember.major}
            </span>
          </div>
          <h1 className="font-editorial text-2xl font-semibold tracking-tight sm:text-3xl">
            Teach one hour. Learn one hour. Keep every credit honest.
          </h1>
          <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
            Every new member starts with <strong className="font-semibold text-[var(--text-primary)]">10 time credits</strong>. Book peer sessions with strict conflict protection, 2-hour fair refund rules, and escrow-backed mentor payouts.
          </p>
        </div>

        {/* Live Member Telemetry Strip */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:shrink-0">
          <button
            type="button"
            onClick={() => onQuickNavigate('wallet')}
            className="surface-muted rounded-xl px-3.5 py-2.5 text-left transition hover:border-[var(--border-strong)] cursor-pointer"
          >
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Balance
            </div>
            <div className="font-mono-num mt-0.5 text-xl font-bold text-[var(--text-primary)]">
              {recon.balance} <span className="text-xs font-medium">cr</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onQuickNavigate('wallet')}
            className="surface-muted rounded-xl px-3.5 py-2.5 text-left transition hover:border-[var(--border-strong)] cursor-pointer"
          >
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              In Escrow
            </div>
            <div className="font-mono-num mt-0.5 text-xl font-bold text-[var(--amber-warn)]">
              {recon.escrowHeld} <span className="text-xs font-medium">cr</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onQuickNavigate('sessions')}
            className="surface-muted rounded-xl px-3.5 py-2.5 text-left transition hover:border-[var(--border-strong)] cursor-pointer"
          >
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Active Cap
            </div>
            <div className="font-mono-num mt-0.5 text-xl font-bold text-[var(--text-primary)]">
              {activeBookings.length}/3
            </div>
          </button>

          <div className="surface-muted rounded-xl px-3.5 py-2.5 text-left">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Ledger Audit
            </div>
            <div className="mt-1 flex items-center gap-1 text-xs font-bold text-[var(--emerald-ok)]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{recon.isReconciled ? 'Verified' : 'Mismatch'}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
