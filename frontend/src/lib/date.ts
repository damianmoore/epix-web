// Dates are entered in UK time, so midnight in summer is still the day before in UTC.
const long = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'Europe/London' })

export const longDate = (iso: string) => long.format(new Date(iso))

/** The latest of some ISO dates, whatever their offsets. */
export const latest = (dates: string[]): Date | undefined =>
  dates.length > 0 ? new Date(Math.max(...dates.map((date) => Date.parse(date)))) : undefined
