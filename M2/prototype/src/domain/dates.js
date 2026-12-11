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

// ISO 8601 calendar week label, e.g. '2026-W48' (used by F6 R17 usage report).
export function isoWeek(value) {
  const date = parseDate(value)
  date.setUTCDate(date.getUTCDate() + 4 - (date.getUTCDay() || 7))
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1))
  const week = Math.ceil(((date - yearStart) / 86400000 + 1) / 7)
  return `${date.getUTCFullYear()}-W${String(week).padStart(2, '0')}`
}

export function weeksInRange(start, end) {
  if (!isDateString(start) || !isDateString(end) || start > end) return []
  const weeks = []
  const seen = new Set()
  for (let d = start; d <= end; d = addDays(d, 1)) {
    const w = isoWeek(d)
    if (!seen.has(w)) {
      seen.add(w)
      weeks.push(w)
    }
  }
  return weeks
}
