const long = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' })

export const longDate = (iso: string) => long.format(new Date(iso))
