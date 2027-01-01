const long = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' })
const relative = new Intl.RelativeTimeFormat('en-GB', { numeric: 'auto' })
const DAY = 24 * 60 * 60 * 1000

export const longDate = (iso: string) => long.format(new Date(iso))

/** "3 years ago" */
export function fuzzyDate(iso: string, now = Date.now()) {
  const days = Math.round((new Date(iso).getTime() - now) / DAY)
  if (Math.abs(days) < 31) return relative.format(days, 'day')
  if (Math.abs(days) < 365) return relative.format(Math.round(days / 30.4), 'month')
  return relative.format(Math.round(days / 365.25), 'year')
}
