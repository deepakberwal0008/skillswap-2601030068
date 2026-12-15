import { useMemo, useState } from 'react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  Download,
  Lock,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'
import {
  exportMemberLedgerCsv,
  getMemberLedger,
  getWalletReconciliation,
} from '../domain/skillSwapEngine'
import { LedgerEntryType, SkillSwapState } from '../domain/types'
import { formatShortTimestamp } from '../utils/formatters'
import { AnimatedNumber } from './AnimatedNumber'
import { CreditRingChart } from './CreditRingChart'
import { SpotlightCard } from './SpotlightCard'

interface WalletViewProps {
  state: SkillSwapState
}

export function WalletView({ state }: WalletViewProps) {
  const [typeFilter, setTypeFilter] = useState<LedgerEntryType | 'all'>('all')

  const activeMember =
    state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0]
  const recon = getWalletReconciliation(state, activeMember.id)
  const allEntries = useMemo(
    () => getMemberLedger(state, activeMember.id),
    [state, activeMember.id]
  )

  const entriesWithRunningBalance = useMemo(() => {
    const chronological = allEntries.slice().reverse()
    let running = recon.startingCredits
    const withBalance = chronological.map((entry) => {
      running += entry.amount
      return { ...entry, runningBalance: running }
    })
    return withBalance.reverse()
  }, [allEntries, recon.startingCredits])

  const visibleEntries = useMemo(() => {
    if (typeFilter === 'all') return entriesWithRunningBalance
    return entriesWithRunningBalance.filter((e) => e.type === typeFilter)
  }, [entriesWithRunningBalance, typeFilter])

  const handleExportCsv = () => {
    const csv = exportMemberLedgerCsv(state, activeMember.id)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const slug = activeMember.name.toLowerCase().replace(/\s+/g, '-')
    link.href = url
    link.download = `skillswap-ledger-${slug}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Wallet Top Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SpotlightCard
          style={{ animationDelay: '0ms' }}
          className="animate-rise-in surface-card surface-card-interactive rounded-2xl p-5"
        >
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Available Balance
              </span>
              <Coins className="h-4 w-4 text-[var(--accent-primary)]" />
            </div>
            <div className="mt-2 text-3xl font-bold text-[var(--text-primary)]">
              <AnimatedNumber value={recon.balance} />{' '}
              <span className="text-sm font-medium text-[var(--text-secondary)]">
                credits
              </span>
            </div>
            <p className="font-mono-num mt-1 text-xs text-[var(--text-secondary)]">
              Base {recon.startingCredits} + Ledger (
              {recon.ledgerSum >= 0 ? `+${recon.ledgerSum}` : recon.ledgerSum})
            </p>
          </div>
        </SpotlightCard>

        <SpotlightCard
          style={{ animationDelay: '60ms' }}
          className="animate-rise-in surface-card surface-card-interactive rounded-2xl p-5"
        >
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Locked in Escrow
              </span>
              <Lock className="h-4 w-4 text-[var(--amber-warn)]" />
            </div>
            <div className="mt-2 text-3xl font-bold text-[var(--amber-warn)]">
              <AnimatedNumber value={recon.escrowHeld} />{' '}
              <span className="text-sm font-medium">credits</span>
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Held on active Booked sessions until completion
            </p>
          </div>
        </SpotlightCard>

        <SpotlightCard
          style={{ animationDelay: '120ms' }}
          className="animate-rise-in surface-card surface-card-interactive rounded-2xl p-5"
        >
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Earned Teaching
              </span>
              <ArrowDownLeft className="h-4 w-4 text-[var(--emerald-ok)]" />
            </div>
            <div className="mt-2 text-3xl font-bold text-[var(--emerald-ok)]">
              <AnimatedNumber value={recon.totalEarned} prefix="+" />{' '}
              <span className="text-sm font-medium">credits</span>
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Credited only after mentor completes session
            </p>
          </div>
        </SpotlightCard>

        <SpotlightCard
          style={{ animationDelay: '180ms' }}
          className="animate-rise-in surface-card surface-card-interactive rounded-2xl p-5"
        >
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Spent / Refunded
              </span>
              <RefreshCw className="h-4 w-4 text-[var(--text-secondary)]" />
            </div>
            <div className="font-mono-num mt-2 text-2xl font-bold text-[var(--text-primary)]">
              -{recon.totalSpent}{' '}
              <span className="text-base text-[var(--emerald-ok)]">
                (+{recon.totalRefunded} back)
              </span>
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Every booking &amp; cancellation is audited
            </p>
          </div>
        </SpotlightCard>
      </div>

      {/* Mathematical Reconciliation Audit + Animated SVG Ring Chart */}
      <SpotlightCard className="surface-card flex flex-wrap items-center justify-between gap-6 rounded-2xl px-5 py-4">
        <div className="relative z-10 flex flex-wrap items-center gap-5">
          <CreditRingChart
            available={recon.balance}
            escrow={recon.escrowHeld}
            earned={recon.totalEarned}
          />
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-bold">
              <ShieldCheck className="h-4 w-4 text-[var(--emerald-ok)]" />
              <span>Live Ledger Integrity Check</span>
              <span className="badge-shimmer inline-flex items-center gap-1.5 rounded-full bg-[var(--emerald-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--emerald-ok)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--emerald-ok)] animate-pulse" />
                <CheckCircle2 className="h-3 w-3" />
                {recon.isReconciled ? '100% Reconciled' : 'Error'}
              </span>
            </div>
            <p className="font-mono-num text-xs text-[var(--text-secondary)]">
              {recon.startingCredits} (starting) + (
              {recon.ledgerSum >= 0 ? `+${recon.ledgerSum}` : recon.ledgerSum}{' '}
              ledger sum) = {recon.balance} credits
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-semibold text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
                Available ({recon.balance})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[var(--amber-warn)]" />
                Escrow ({recon.escrowHeld})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[var(--emerald-ok)]" />
                Earned ({recon.totalEarned})
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="btn-shimmer relative z-10 inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-solid)] px-4 py-2.5 text-xs font-bold text-[var(--text-primary)] transition hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
        >
          <Download className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          Export Ledger CSV
        </button>
      </SpotlightCard>

      {/* Ledger Table */}
      <div className="surface-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
          <div>
            <h2 className="font-editorial text-xl font-semibold">
              Transaction Ledger — {activeMember.name}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Every credit movement is recorded immutably with booking references.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'booking', 'refund', 'earning'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition cursor-pointer ${
                  typeFilter === t
                    ? 'text-white shadow-xs'
                    : 'bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
                style={
                  typeFilter === t
                    ? { backgroundColor: 'var(--accent-primary)' }
                    : undefined
                }
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {visibleEntries.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-editorial text-lg font-semibold">
              No ledger entries yet
            </p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {allEntries.length === 0
                ? `${activeMember.name} starts with ${recon.startingCredits} credits. Book a session or complete teaching a session to record transactions.`
                : 'No transactions match this filter type.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-muted)]/60 text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3">Date &amp; Time</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Session / Reference</th>
                  <th className="px-5 py-3">Notes</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                  <th className="px-5 py-3 text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {visibleEntries.map((entry, idx) => {
                  const isPositive = entry.amount >= 0
                  return (
                    <tr
                      key={entry.id}
                      style={{ animationDelay: `${Math.min(idx * 25, 250)}ms` }}
                      className="animate-rise-in transition-colors hover:bg-[var(--bg-muted)]/55"
                    >
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs text-[var(--text-secondary)]">
                        <span className="font-mono-num">
                          {formatShortTimestamp(entry.timestamp)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                            entry.type === 'earning'
                              ? 'bg-[var(--emerald-soft)] text-[var(--emerald-ok)]'
                              : entry.type === 'refund'
                                ? 'bg-[var(--amber-soft)] text-[var(--amber-warn)]'
                                : 'bg-[var(--crimson-soft)] text-[var(--crimson-err)]'
                          }`}
                        >
                          {isPositive ? (
                            <ArrowDownLeft className="h-3 w-3" />
                          ) : (
                            <ArrowUpRight className="h-3 w-3" />
                          )}
                          {entry.type}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-[var(--text-primary)]">
                          {entry.offerTitle}
                        </div>
                        <div className="font-mono-num text-xs text-[var(--text-secondary)]">
                          {entry.bookingId} · with {entry.counterpartyName}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[var(--text-secondary)]">
                        {entry.note}
                      </td>
                      <td
                        className={`font-mono-num whitespace-nowrap px-5 py-3.5 text-right text-sm font-bold ${
                          isPositive
                            ? 'text-[var(--emerald-ok)]'
                            : 'text-[var(--crimson-err)]'
                        }`}
                      >
                        {isPositive ? `+${entry.amount}` : entry.amount}
                      </td>
                      <td className="font-mono-num whitespace-nowrap px-5 py-3.5 text-right text-sm font-semibold text-[var(--text-primary)]">
                        {entry.runningBalance} cr
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
