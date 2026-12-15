export function formatDateTimeRange(
  startMs: number,
  durationMinutes: number
): string {
  const start = new Date(startMs)
  const end = new Date(startMs + durationMinutes * 60_000)

  const datePart = start.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })

  const startTime = start.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })

  const endTime = end.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })

  return `${datePart} · ${startTime} – ${endTime}`
}

export function formatShortTimestamp(ms: number): string {
  return new Date(ms).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function formatRelativeTime(targetMs: number, nowMs: number): string {
  const diffMs = targetMs - nowMs
  const absMins = Math.round(Math.abs(diffMs) / 60_000)

  if (absMins < 1) {
    return diffMs >= 0 ? 'starting now' : 'just started'
  }

  const days = Math.floor(absMins / (60 * 24))
  const hours = Math.floor((absMins % (60 * 24)) / 60)
  const mins = absMins % 60

  let label = ''
  if (days > 0) {
    label = hours > 0 ? `${days}d ${hours}h` : `${days}d`
  } else if (hours > 0) {
    label = mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
  } else {
    label = `${mins}m`
  }

  return diffMs >= 0 ? `in ${label}` : `${label} ago`
}

export function toLocalDateTimeInputValue(ms: number): string {
  const d = new Date(ms)
  const pad = (n: number) => String(n).padStart(2, '0')
  const year = d.getFullYear()
  const month = pad(d.getMonth() + 1)
  const day = pad(d.getDate())
  const hours = pad(d.getHours())
  const mins = pad(d.getMinutes())
  return `${year}-${month}-${day}T${hours}:${mins}`
}
