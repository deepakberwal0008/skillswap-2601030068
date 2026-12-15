import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  BookOpen,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Coins,
  Lock,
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
import { AnimatedNumber } from './AnimatedNumber'
import { CreditFlowVisual } from './CreditFlowVisual'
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
  const navRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<Record<ActiveTab, HTMLButtonElement | null>>({
    marketplace: null,
    wallet: null,
    sessions: null,
    mentor: null,
  })
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false })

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
      label: 'Wallet',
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
      badge: mentorPendingCount > 0 ? `${mentorPendingCount}` : 'Desk',
      icon: Briefcase,
    },
  ]

  const updateIndicator = useCallback(() => {
    const activeEl = tabRefs.current[activeTab]
    const container = navRef.current
    if (activeEl && container) {
      setIndicator({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
        ready: true,
      })
    }
  }, [activeTab])

  useLayoutEffect(() => {
    updateIndicator()
  }, [updateIndicator, recon.balance, activeBookings.length, mentorPendingCount])

  useEffect(() => {
    window.addEventListener('resize', updateIndicator)
    return () => window.removeEventListener('resize', updateIndicator)
  }, [updateIndicator])

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/75 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        {/* Left: Brand + Roll Number */}
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-md transition-transform duration-300 hover:scale-105"
            style={{
              background:
                'linear-gradient(135deg, var(--accent-primary), #38bdf8)',
              boxShadow: '0 8px 20px -6px var(--orb-1)',
            }}
            aria-hidden="true"
          >
            <Coins className="h-4.5 w-4.5" />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-editorial text-lg font-extrabold tracking-tight">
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
              {state.rollNumber}
            </span>
          </div>
        </div>

        {/* Center: Sliding Pill Dock Navigation */}
        <nav
          aria-label="Primary modules"
          className="order-3 w-full overflow-x-auto no-scrollbar lg:order-2 lg:w-auto"
        >
          <div
            ref={navRef}
            className="relative inline-flex min-w-full items-center gap-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-1 lg:min-w-0"
          >
            {indicator.ready && (
              <span
                aria-hidden="true"
                className="absolute top-1 bottom-1 rounded-xl bg-[var(--bg-surface-solid)] shadow-sm ring-1 ring-[var(--border-strong)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: `translateX(${indicator.left - 4}px)`,
                  width: `${indicator.width}px`,
                }}
              />
            )}

            {tabs.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el
                  }}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`relative z-10 flex flex-1 shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer lg:flex-initial ${
                    isActive
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      isActive
                        ? 'text-[var(--accent-primary)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  />
                  <span>{tab.label}</span>
                  <span
                    className="font-mono-num rounded-full px-1.5 py-0.5 text-[10px] font-bold"
                    style={{
                      backgroundColor: isActive
                        ? 'var(--accent-soft)'
                        : 'transparent',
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
          </div>
        </nav>

        {/* Right: Member Switcher & Utilities */}
        <div className="order-2 flex items-center gap-1.5 lg:order-3">
          <label htmlFor="member-switcher" className="sr-only">
            Active Demo Member
          </label>
          <div className="flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 transition hover:border-[var(--border-strong)]">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent-soft)] font-mono-num text-[10px] font-bold text-[var(--accent-primary)]">
              {activeMember.avatarInitials}
            </span>
            <select
              id="member-switcher"
              value={activeMember.id}
              onChange={(e) => onSwitchMember(e.target.value)}
              className="bg-transparent text-xs font-semibold text-[var(--text-primary)] outline-none cursor-pointer"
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
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--emerald-ok)]/50 cursor-pointer"
            title="Open Self-Test & Demo Scenario Tracker"
          >
            <ClipboardCheck className="h-3.5 w-3.5 text-[var(--emerald-ok)]" />
            <span className="hidden sm:inline">Audit</span>
            <span className="font-mono-num rounded bg-[var(--emerald-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--emerald-ok)]">
              {auditDoneCount}/{auditTotalCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition hover:rotate-12 hover:border-[var(--border-strong)] cursor-pointer"
          >
            {theme === 'light' ? (
              <Moon className="h-3.5 w-3.5" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-amber-400" />
            )}
          </button>

          {confirmReset ? (
            <div className="animate-toast-in flex items-center gap-1 rounded-xl border border-[var(--crimson-err)] bg-[var(--crimson-soft)] px-2 py-1">
              <button
                type="button"
                onClick={() => {
                  onResetDemo()
                  setConfirmReset(false)
                }}
                className="text-[11px] font-bold text-[var(--crimson-err)] hover:underline cursor-pointer"
              >
                Confirm
              </button>
              <span className="text-xs text-[var(--text-secondary)]">/</span>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-[11px] font-medium text-[var(--text-secondary)] hover:underline cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex h-8 items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
              title="Reset all demo data"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Reset</span>
            </button>
          )}
        </div>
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

  return (
    <SpotlightCard className="animate-rise-in surface-card overflow-hidden rounded-2xl p-4 sm:p-5">
      <div className="relative z-10 grid gap-5 lg:grid-cols-12 lg:items-center">
        {/* Left: Compact Precision Copy + Live SVG Protocol Diagram */}
        <div className="space-y-3 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge-shimmer inline-flex items-center gap-1.5 rounded-full bg-[var(--emerald-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--emerald-ok)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Roll Number:{' '}
              <span className="font-mono-num">{state.rollNumber}</span>
            </span>
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              10 starting credits · Max 3 active bookings · Instant ledger sync
            </span>
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="font-editorial text-2xl font-extrabold tracking-tight sm:text-3xl">
              Teach one hour. Learn one hour.{' '}
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    'linear-gradient(120deg, var(--accent-primary), var(--emerald-ok))',
                }}
              >
                Zero cash, zero guesswork.
              </span>
            </h1>
          </div>

          <CreditFlowVisual />
        </div>

        {/* Right: Compact Fintech Time-Credit Pass */}
        <div className="lg:col-span-5">
          <div className="wallet-pass rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-mono-num text-[10px] font-semibold uppercase tracking-[0.18em] text-white/55">
                  Time-Credit Pass · #{state.rollNumber}
                </div>
                <div className="mt-0.5 truncate text-sm font-bold text-white">
                  {activeMember.name}{' '}
                  <span className="font-normal text-white/60">
                    · {activeMember.major}
                  </span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="flex items-baseline justify-end gap-1">
                  <AnimatedNumber
                    value={recon.balance}
                    className="text-2xl font-extrabold text-white"
                  />
                  <span className="font-mono-num text-xs font-bold text-indigo-300">
                    CR
                  </span>
                </div>
                <div className="text-[10px] font-medium text-white/55">
                  Available
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={() => onQuickNavigate('wallet')}
                className="rounded-xl bg-white/5 px-2.5 py-1.5 text-left transition hover:bg-white/10 cursor-pointer"
              >
                <div className="flex items-center gap-1 text-[10px] font-semibold text-white/60">
                  <Lock className="h-2.5 w-2.5 text-amber-400" />
                  Escrow
                </div>
                <div className="mt-0.5 text-xs font-bold text-amber-300">
                  <AnimatedNumber value={recon.escrowHeld} suffix=" cr" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => onQuickNavigate('sessions')}
                className="rounded-xl bg-white/5 px-2.5 py-1.5 text-left transition hover:bg-white/10 cursor-pointer"
              >
                <div className="text-[10px] font-semibold text-white/60">
                  Active Cap
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 text-xs font-bold text-white">
                  <span>
                    <AnimatedNumber value={activeBookings.length} />/3
                  </span>
                  <span className="flex gap-0.5">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className={`h-1.5 w-2 rounded-full ${
                          i < activeBookings.length
                            ? 'bg-indigo-400'
                            : 'bg-white/20'
                        }`}
                      />
                    ))}
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={onOpenAudit}
                className="rounded-xl bg-white/5 px-2.5 py-1.5 text-left transition hover:bg-white/10 cursor-pointer"
              >
                <div className="text-[10px] font-semibold text-white/60">
                  Ledger
                </div>
                <div className="mt-0.5 flex items-center gap-1 text-xs font-bold text-emerald-400">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                  </span>
                  <CheckCircle2 className="h-3 w-3" />
                  <span>{recon.isReconciled ? 'Synced' : 'Err'}</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </SpotlightCard>
  )
}
