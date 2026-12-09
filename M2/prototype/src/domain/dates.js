// Calendar arithmetic uses UTC internally to keep demo dates independent of the host time zone.
const datePattern = /^(?!0000)\d{4}-\d{2}-\d{2}$/

function formatDate(date) {
  return date.toISOString().split('T')[0]
}

export function isDateString(value) {
  if (typeof value !== 'string' || !datePattern.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isFinite(date.getTime()) && formatDate(date) === value
}

function parseDate(value) {
  if (!isDateString(value)) throw new RangeError(`Invalid calendar date: ${value}`)
  return new Date(`${value}T00:00:00Z`)
}

export function addDays(value, days) {
  const date = parseDate(value)
  date.setUTCDate(date.getUTCDate() + days)
  return formatDate(date)
}

export function addCalendarMonths(value, months) {
  const date = parseDate(value)
  const day = date.getUTCDate()
  date.setUTCDate(1)
  date.setUTCMonth(date.getUTCMonth() + months + 1, 0)
  date.setUTCDate(Math.min(day, date.getUTCDate()))
  return formatDate(date)
}

export function atTime(date, time) {
  return `${date}T${time}`
}

export function addHours(dateTime, hours) {
  const date = new Date(`${dateTime}Z`)
  date.setUTCHours(date.getUTCHours() + hours)
  return date.toISOString().slice(0, -8)
}

export function daysBetween(from, to) {
  return Math.round((parseDate(to) - parseDate(from)) / 86400000)
}

export function compareDates(a, b) {
  return a < b ? -1 : a > b ? 1 : 0
}
