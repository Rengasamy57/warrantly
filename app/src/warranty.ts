// Warranty date maths. Dates are plain YYYY-MM-DD strings, so all
// calculations use UTC to avoid timezone shifts.

function parseDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))
  const valid =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  return valid ? date : null
}

function toDateString(date: Date): string {
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  return `${date.getUTCFullYear()}-${month}-${day}`
}

// Adds whole months to a date. If the target month is shorter, the day
// is clamped to its last day, so 31 Jan + 1 month lands on 28 or 29 Feb
// instead of spilling into March.
export function addMonths(value: string, months: number): string | null {
  const date = parseDate(value)
  if (!date || !Number.isInteger(months)) return null

  const target = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1),
  )
  const lastDay = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0),
  ).getUTCDate()
  target.setUTCDate(Math.min(date.getUTCDate(), lastDay))
  return toDateString(target)
}

export function expiryDate(
  purchaseDate: string,
  warrantyMonths: number,
): string | null {
  return addMonths(purchaseDate, warrantyMonths)
}

// Whole days from today until the expiry date. Negative once expired,
// zero on the expiry day itself.
export function remainingDays(expiry: string, today: string): number | null {
  const end = parseDate(expiry)
  const start = parseDate(today)
  if (!end || !start) return null
  return Math.round((end.getTime() - start.getTime()) / 86_400_000)
}

export type WarrantyStatus = 'active' | 'expiring-soon' | 'expired'

// Status from the days left: expired once the end date has passed,
// expiring soon at 30 days or less (including the end day itself),
// active otherwise.
export function warrantyStatus(days: number): WarrantyStatus {
  if (days < 0) return 'expired'
  if (days <= 30) return 'expiring-soon'
  return 'active'
}

export function remainingText(days: number): string {
  if (days > 1) return `${days} days left`
  if (days === 1) return '1 day left'
  if (days === 0) return 'Ends today'
  if (days === -1) return 'Expired 1 day ago'
  return `Expired ${Math.abs(days)} days ago`
}
