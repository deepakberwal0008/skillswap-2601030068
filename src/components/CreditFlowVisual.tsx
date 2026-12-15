import { CheckCircle2, Lock, Wallet } from 'lucide-react'

export function CreditFlowVisual() {
  return (
    <div className="surface-muted rounded-2xl px-3.5 py-2.5">
      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
        {/* Node 1 */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)]">
            <Wallet className="h-3.5 w-3.5" />
          </span>
          <div>
            <div className="text-[var(--text-primary)] leading-tight">Book</div>
            <div className="font-mono-num text-[10px] text-[var(--text-secondary)]">
              -1..5 cr
            </div>
          </div>
        </div>

        {/* Animated SVG Flow Line 1 */}
        <div className="relative flex-1 min-w-6">
          <svg
            viewBox="0 0 80 12"
            className="h-3 w-full overflow-visible"
            aria-hidden="true"
          >
            <line
              x1="2"
              y1="6"
              x2="78"
              y2="6"
              stroke="var(--border-strong)"
              strokeWidth="1.5"
            />
            <line
              x1="2"
              y1="6"
              x2="78"
              y2="6"
              stroke="var(--accent-primary)"
              strokeWidth="2"
              strokeLinecap="round"
              className="animate-flow-line"
            />
          </svg>
        </div>

        {/* Node 2 */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--amber-soft)] text-[var(--amber-warn)]">
            <Lock className="h-3.5 w-3.5" />
          </span>
          <div>
            <div className="text-[var(--text-primary)] leading-tight">Escrow</div>
            <div className="font-mono-num text-[10px] text-[var(--text-secondary)]">
              2h refund rule
            </div>
          </div>
        </div>

        {/* Animated SVG Flow Line 2 */}
        <div className="relative flex-1 min-w-6">
          <svg
            viewBox="0 0 80 12"
            className="h-3 w-full overflow-visible"
            aria-hidden="true"
          >
            <line
              x1="2"
              y1="6"
              x2="78"
              y2="6"
              stroke="var(--border-strong)"
              strokeWidth="1.5"
            />
            <line
              x1="2"
              y1="6"
              x2="78"
              y2="6"
              stroke="var(--emerald-ok)"
              strokeWidth="2"
              strokeLinecap="round"
              className="animate-flow-line"
            />
          </svg>
        </div>

        {/* Node 3 */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--emerald-soft)] text-[var(--emerald-ok)]">
            <CheckCircle2 className="h-3.5 w-3.5" />
          </span>
          <div>
            <div className="text-[var(--text-primary)] leading-tight">
              Complete
            </div>
            <div className="font-mono-num text-[10px] text-[var(--emerald-ok)]">
              Mentor earns
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
