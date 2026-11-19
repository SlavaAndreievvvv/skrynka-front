const ukrainianDateFormat = new Intl.DateTimeFormat('uk', { day: 'numeric', month: 'long', year: 'numeric' })

/** «18 листопада 2026 р.»; an unreadable timestamp is shown as it is. */
export function formatDate(isoTimestamp: string): string {
  const date = new Date(isoTimestamp)
  if (Number.isNaN(date.getTime())) return isoTimestamp
  return ukrainianDateFormat.format(date)
}
