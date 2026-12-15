import { useState } from 'react'
import {
  Activity,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Coins,
  Lock,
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
import { SpotlightCard } from './SpotlightCard'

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
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/75 backdrop-blur-2xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          {/* Brand + Roll Number */}
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-lg transition-transform duration-300 hover:scale-105 hover:rotate-3"
              style={{
                background:
                  'linear-gradient(135deg, var(--accent-primary), #f0944d)',
                boxShadow: '0 8px 20px -6px var(--orb-1)',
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
                  className="badge-shimmer font-mono-num inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wider"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary)',
                  }}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
                  ROLL {state.rollNumber}
                </span>
              </div>
              <p className="hidden text-[11px] font-medium text-[var(--text-secondary)] sm:block">
                Peer Skill Exchange &amp; Escrow Time-Credit Protocol
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="member-switcher" className="sr-only">
              Active Demo Member
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 shadow-xs backdrop-blur-md transition hover:border-[var(--border-strong)]">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent-soft)] font-mono-num text-[10px] font-bold text-[var(--accent-primary)]">
                {activeMember.avatarInitials}
              </span>
              <select
                id="member-switcher"
                value={activeMember.id}
                onChange={(e) => onSwitchMember(e.target.value)}
                className="bg-transparent text-xs sm:text-sm font-semibold text-[var(--text-primary)] outline-none cursor-pointer"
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
              className="btn-shimmer inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[var(--emerald-ok)]/50 cursor-pointer"
              title="Open Self-Test & Demo Scenario Tracker"
            >
              <ClipboardCheck className="h-3.5 w-3.5 text-[var(--emerald-ok)]" />
              <span className="hidden sm:inline">Demo Audit</span>
              <span className="font-mono-num rounded-md bg-[var(--emerald-soft)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--emerald-ok)]">
                {auditDoneCount}/{auditTotalCount}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:rotate-12 hover:border-[var(--border-strong)] cursor-pointer"
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4 text-amber-400" />
              )}
            </button>

            {confirmReset ? (
              <div className="animate-toast-in flex items-center gap-1.5 rounded-xl border border-[var(--crimson-err)] bg-[var(--crimson-soft)] px-2.5 py-1">
                <button
                  type="button"
                  onClick={() => {
                    onResetDemo()
                    setConfirmReset(false)
                  }}
                  className="text-xs font-bold text-[var(--crimson-err)] hover:underline cursor-pointer"
                >
                  Confirm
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
                title="Reset all demo data to starting state"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Navigation Dock */}
        <nav
          aria-label="Primary modules"
          className="flex gap-1.5 overflow-x-auto pb-2.5 pt-0.5 no-scrollbar"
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
                    ? 'bg-[var(--bg-surface-solid)] text-[var(--text-primary)] shadow-sm ring-1 ring-[var(--border-strong)]'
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
                    className="animate-gradient-line absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full"
                    style={{
                      background:
                        'linear-gradient(90deg, var(--accent-primary), var(--emerald-ok), var(--accent-primary))',
                    }}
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
  onOpenAudit: () => void
}

export function LandingSummaryStrip({
  state,
  onQuickNavigate,
  onOpenAudit,
}: LandingSummaryStripProps) {
  const activeMember =
    state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0]
  const recon = getWalletReconciliation(state, activeMember.id)
  const activeBookings = getActiveBookingsForLearner(state, activeMember.id)

  const tickerItems = [
    `${state.offers.length} Active Skill Offers`,
    '10 Credits Starting Baseline',
    'Max 3 Active Learner Bookings',
    '≥2h Cancel = 100% Refund · <2h = 50% Floored',
    'Escrow-Protected Mentor Payouts',
    `Roll No ${state.rollNumber} Verified`,
  ]

  return (
    <SpotlightCard className="animate-rise-in surface-card overflow-hidden rounded-3xl">
      {/* Animated gradient hairline */}
      <div
        className="animate-gradient-line h-[3px] w-full"
        style={{
          backgroundImage:
            'linear-gradient(90deg, var(--accent-primary), var(--amber-warn), var(--emerald-ok), var(--accent-primary))',
        }}
      />

      {/* Moving Exchange Pulse Ticker */}
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-muted)]/55 py-1.5 overflow-hidden">
        <div className="animate-marquee items-center gap-8 text-[11px] font-semibold tracking-wide text-[var(--text-secondary)]">
          {[...tickerItems, ...tickerItems].map((item, idx) => (
            <span key={idx} className="inline-flex shrink-0 items-center gap-2">
              <Activity className="h-3 w-3 text-[var(--accent-primary)]" />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Split Asymmetric Bento Hero */}
      <div className="relative z-10 grid gap-6 p-5 sm:p-8 lg:grid-cols-12 lg:items-center">
        {/* Left: Editorial Copy & Flow */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge-shimmer inline-flex items-center gap-1.5 rounded-full bg-[var(--emerald-soft)] px-3 py-1 text-xs font-bold text-[var(--emerald-ok)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Roll Number:{' '}
              <span className="font-mono-num">{state.rollNumber}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1 text-xs font-semibold text-[var(--text-secondary)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              Real-Time Conflict &amp; Escrow Engine
            </span>
          </div>

          <h1 className="font-editorial text-3xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
            Teach one hour. Learn one hour.{' '}
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  'linear-gradient(120deg, var(--accent-primary), var(--amber-warn))',
              }}
            >
              Keep every credit honest.
            </span>
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
            Zero-cash peer mentoring powered by an immutable transaction ledger.
            Every member begins with{' '}
            <strong className="font-semibold text-[var(--text-primary)]">
              10 credits
            </strong>
            , protected by live overlap detection and fair 2-hour cancellation
            math.
          </p>

          {/* 3-Step Visual Protocol Bar */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5">
              <span className="font-mono-num text-[var(--accent-primary)]">
                01
              </span>
              Book &amp; Escrow
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5">
              <span className="font-mono-num text-[var(--amber-warn)]">02</span>
              Session Starts
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5">
              <span className="font-mono-num text-[var(--emerald-ok)]">03</span>
              Mentor Earns &amp; Rates
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onQuickNavigate('marketplace')}
              className="btn-shimmer inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-lg transition hover:-translate-y-0.5 cursor-pointer"
              style={{
                background:
                  'linear-gradient(135deg, var(--accent-primary), #e97543)',
                boxShadow: '0 10px 24px -8px var(--orb-1)',
              }}
            >
              Explore {state.offers.length} Offers
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onOpenAudit}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-bold text-[var(--text-primary)] transition hover:-translate-y-0.5 cursor-pointer"
            >
              Launch 12-Point Demo Audit
            </button>
          </div>
        </div>

        {/* Right: Flagship 3D Time-Credit Pass Card */}
        <div className="lg:col-span-5">
          <div className="wallet-pass rounded-3xl p-5 sm:p-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-mono-num text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">
                  SkillSwap Time-Credit Pass
                </div>
                <div className="mt-1 text-lg font-bold tracking-tight text-white">
                  {activeMember.name}
                </div>
                <div className="text-xs text-white/65">
                  {activeMember.major} · {activeMember.year}
                </div>
              </div>
              <div className="badge-shimmer font-mono-num rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-bold text-white">
                #{state.rollNumber}
              </div>
            </div>

            <div className="my-5 flex items-baseline justify-between border-y border-white/10 py-4">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
                  Available Balance
                </div>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <AnimatedNumber
                    value={recon.balance}
                    className="text-4xl font-extrabold tracking-tight text-white"
                  />
                  <span className="font-mono-num text-sm font-semibold text-[#ff8262]">
                    CREDITS
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onQuickNavigate('wallet')}
                className="rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20 cursor-pointer"
              >
                Ledger →
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-left">
              <button
                type="button"
                onClick={() => onQuickNavigate('wallet')}
                className="rounded-xl border border-white/10 bg-white/5 p-2.5 transition hover:bg-white/10 cursor-pointer"
              >
                <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-white/60">
                  <Lock className="h-3 w-3 text-amber-400" />
                  Escrow
                </div>
                <div className="mt-1 text-base font-bold text-amber-300">
                  <AnimatedNumber value={recon.escrowHeld} suffix=" cr" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => onQuickNavigate('sessions')}
                className="rounded-xl border border-white/10 bg-white/5 p-2.5 transition hover:bg-white/10 cursor-pointer"
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                  Active Cap
                </div>
                <div className="mt-1 flex items-baseline gap-0.5 text-base font-bold text-white">
                  <AnimatedNumber value={activeBookings.length} />
                  <span className="font-mono-num text-xs text-white/55">/3</span>
                </div>
                <div className="mt-1 grid grid-cols-3 gap-1">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className={`h-1 rounded-full ${
                        i < activeBookings.length
                          ? 'bg-[#ff6b45]'
                          : 'bg-white/15'
                      }`}
                    />
                  ))}
                </div>
              </button>

              <div className="rounded-xl border border-white/10 bg-white/5 p-2.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                  Integrity
                </div>
                <div className="mt-1.5 flex items-center gap-1.5 text-xs font-bold text-[#2dd496]">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2dd496] opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#2dd496]" />
                  </span>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{recon.isReconciled ? 'Synced' : 'Error'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SpotlightCard>
  )
}
