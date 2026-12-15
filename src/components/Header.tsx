import { useState } from 'react'
import {
  Activity,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Coins,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sparkles,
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
import { AnimatedNumber } from './AnimatedNumber'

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
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Utility & Identity Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          {/* Brand + Prominent Shimmering Roll Number */}
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-md transition-transform duration-300 hover:scale-105 hover:rotate-3"
              style={{
                background:
                  'linear-gradient(135deg, var(--accent-primary), #e57c4b)',
              }}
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
                  className="badge-shimmer font-mono-num inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold tracking-wide shadow-xs"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary)',
                  }}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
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
            <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 shadow-xs transition hover:border-[var(--border-strong)]">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent-soft)] font-mono-num text-[10px] font-bold text-[var(--accent-primary)]">
                {activeMember.avatarInitials}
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
                      className="bg-[var(--bg-surface-solid)] text-[var(--text-primary)]"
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
              className="btn-shimmer inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:-translate-y-0.5 hover:border-[var(--emerald-ok)]/50 hover:shadow-sm cursor-pointer"
              title="Open Self-Test & Demo Scenario Tracker"
            >
              <ClipboardCheck className="h-3.5 w-3.5 text-[var(--emerald-ok)]" />
              <span className="hidden sm:inline">Demo Audit</span>
              <span className="font-mono-num rounded bg-[var(--emerald-soft)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--emerald-ok)]">
                {auditDoneCount}/{auditTotalCount}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-all duration-200 hover:-translate-y-0.5 hover:rotate-12 hover:border-[var(--border-strong)] cursor-pointer"
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4 text-amber-400" />
              )}
            </button>

            {confirmReset ? (
              <div className="animate-toast-in flex items-center gap-1 rounded-xl border border-[var(--crimson-err)] bg-[var(--crimson-soft)] px-2.5 py-1">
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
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
          className="flex gap-1.5 overflow-x-auto pb-2 pt-1 no-scrollbar"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`group relative flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-[var(--bg-surface-solid)] text-[var(--text-primary)] shadow-sm ring-1 ring-[var(--border-subtle)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]/60 hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 transition-transform duration-200 group-hover:scale-110 ${
                    isActive
                      ? 'text-[var(--accent-primary)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                />
                <span>{tab.label}</span>
                <span
                  className="font-mono-num rounded-full px-2 py-0.5 text-[11px] font-bold transition-colors"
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
                {isActive && (
                  <span
                    className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full"
                    style={{ backgroundColor: 'var(--accent-primary)' }}
                  />
                )}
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

  const tickerItems = [
    `${state.offers.length} Active Skill Offers`,
    '10 Credits Starting Baseline',
    '3-Booking Conflict Guard',
    '≥2h Cancel = 100% Refund · <2h = 50% Floored',
    'Escrow-Protected Mentor Payouts',
    `Roll No ${state.rollNumber} Verified`,
  ]

  return (
    <section
      aria-label="Landing overview and student verification"
      className="animate-rise-in surface-card relative overflow-hidden rounded-3xl shadow-sm"
    >
      {/* Animated top shimmer accent bar */}
      <div
        className="h-1 w-full"
        style={{
          background:
            'linear-gradient(90deg, var(--accent-primary), var(--amber-warn), var(--emerald-ok), var(--accent-primary))',
        }}
      />

      {/* Moving Exchange Pulse Ticker */}
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-muted)]/60 py-1.5 overflow-hidden">
        <div className="animate-marquee items-center gap-8 text-[11px] font-semibold tracking-wide text-[var(--text-secondary)]">
          {[...tickerItems, ...tickerItems].map((item, idx) => (
            <span key={idx} className="inline-flex shrink-0 items-center gap-2">
              <Activity className="h-3 w-3 text-[var(--accent-primary)]" />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="p-5 sm:p-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge-shimmer inline-flex items-center gap-1.5 rounded-full bg-[var(--emerald-soft)] px-3 py-1 text-xs font-bold text-[var(--emerald-ok)]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Roll Number:{' '}
                <span className="font-mono-num">{state.rollNumber}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-muted)] px-3 py-1 text-xs font-semibold text-[var(--text-secondary)]">
                <Award className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                {activeMember.name} · {activeMember.major}
              </span>
            </div>

            <h1 className="font-editorial text-2xl font-semibold tracking-tight sm:text-4xl">
              Teach one hour. Learn one hour.{' '}
              <span style={{ color: 'var(--accent-primary)' }}>
                Keep every credit honest.
              </span>
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
              Every new member starts with{' '}
              <strong className="font-semibold text-[var(--text-primary)]">
                10 time credits
              </strong>
              . Book peer sessions with real-time overlap checks, 2-hour refund
              protection, and escrow-backed mentor earnings.
            </p>
          </div>

          {/* Live Animated Member Telemetry Tiles */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:shrink-0">
            <button
              type="button"
              onClick={() => onQuickNavigate('wallet')}
              className="surface-muted group rounded-2xl px-4 py-3 text-left transition hover:-translate-y-0.5 hover:border-[var(--accent-primary)]/50 hover:shadow-sm cursor-pointer"
            >
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                <span>Balance</span>
                <Sparkles className="h-3 w-3 text-[var(--accent-primary)] opacity-70 transition group-hover:scale-125" />
              </div>
              <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                <AnimatedNumber value={recon.balance} />{' '}
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  cr
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onQuickNavigate('wallet')}
              className="surface-muted group rounded-2xl px-4 py-3 text-left transition hover:-translate-y-0.5 hover:border-[var(--amber-warn)]/50 hover:shadow-sm cursor-pointer"
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                In Escrow
              </div>
              <div className="mt-1 text-2xl font-bold text-[var(--amber-warn)]">
                <AnimatedNumber value={recon.escrowHeld} />{' '}
                <span className="text-xs font-semibold">cr</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onQuickNavigate('sessions')}
              className="surface-muted rounded-2xl px-4 py-3 text-left transition hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:shadow-sm cursor-pointer"
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Active Cap
              </div>
              <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                <AnimatedNumber value={activeBookings.length} />
                <span className="font-mono-num text-sm font-semibold text-[var(--text-secondary)]">
                  /3
                </span>
              </div>
              {/* 3-segment live cap bar */}
              <div className="mt-1.5 grid grid-cols-3 gap-1">
                {[0, 1, 2].map((idx) => (
                  <span
                    key={idx}
                    className={`h-1 rounded-full transition-all duration-300 ${
                      idx < activeBookings.length
                        ? 'bg-[var(--accent-primary)]'
                        : 'bg-[var(--border-subtle)]'
                    }`}
                  />
                ))}
              </div>
            </button>

            <div className="surface-muted rounded-2xl px-4 py-3 text-left">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Ledger Audit
              </div>
              <div className="mt-1.5 flex items-center gap-1.5 text-xs font-bold text-[var(--emerald-ok)]">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--emerald-ok)] opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[var(--emerald-ok)]" />
                </span>
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{recon.isReconciled ? 'Verified' : 'Mismatch'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
