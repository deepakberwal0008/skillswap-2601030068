interface CreditRingChartProps {
  available: number
  escrow: number
  earned: number
}

export function CreditRingChart({
  available,
  escrow,
  earned,
}: CreditRingChartProps) {
  const total = Math.max(available + escrow + earned, 1)
  const radius = 38
  const circumference = 2 * Math.PI * radius

  const availLen = (available / total) * circumference
  const escrowLen = (escrow / total) * circumference
  const earnedLen = (earned / total) * circumference

  return (
    <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
      <svg
        viewBox="0 0 100 100"
        className="h-full w-full -rotate-90"
        aria-label="Credit allocation ring"
      >
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth="10"
        />
        {/* Available */}
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="var(--accent-primary)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${availLen} ${circumference}`}
          strokeDashoffset={0}
          className="transition-all duration-700 ease-out"
        />
        {/* Escrow */}
        {escrow > 0 && (
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="var(--amber-warn)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${escrowLen} ${circumference}`}
            strokeDashoffset={-availLen}
            className="transition-all duration-700 ease-out"
          />
        )}
        {/* Earned */}
        {earned > 0 && (
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="var(--emerald-ok)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${earnedLen} ${circumference}`}
            strokeDashoffset={-(availLen + escrowLen)}
            className="transition-all duration-700 ease-out"
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono-num text-xl font-extrabold leading-none text-[var(--text-primary)]">
          {available}
        </span>
        <span className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          Avail
        </span>
      </div>
    </div>
  )
}
