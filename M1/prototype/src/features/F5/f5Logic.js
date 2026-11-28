// OWNER: Member 5. Pure helper functions for F5 (R13, R14, R15). No React in this file.
import { BR, getPickupDeadline } from '../../shared/brRules.js'
import { addDays } from '../../shared/dates.js'
import { CONDITIONS, RESERVATION_STATUSES } from '../../shared/demoConfig.js'

// Must match the notification channel written in SRS 3.4 (Member 7). Change the text here if it differs.
export const NOTIFICATION_CHANNEL = 'In-app notification'

export function daysBetween(fromDate, toDate) {
  const from = Date.parse(`${fromDate}T00:00:00Z`)
  const to = Date.parse(`${toDate}T00:00:00Z`)
  return Math.round((to - from) / 86400000)
}

function dateOf(timestamp) {
  return timestamp ? timestamp.slice(0, 10) : null
}

// ---------- R13: reservation expiry ----------

export function isReservationExpired(reservation, now) {
  return reservation.status === RESERVATION_STATUSES.ACTIVE
    && now > getPickupDeadline(reservation.pickupDate)
}

export function getExpiredReservations(reservations, now) {
  return reservations.filter(reservation => isReservationExpired(reservation, now))
}

export function describeReservation(reservation, items) {
  if (reservation.itemId) {
    const item = items.find(candidate => candidate.id === reservation.itemId)
    return item ? `${item.name} (${item.id})` : reservation.itemId
  }
  return `${reservation.quantity ?? '?'} x ${reservation.category ?? 'items'}`
}

// Availability of one item, using the same idea as R04: condition Good, no open loan, no active reservation.
export function getItemAvailability(itemId, data) {
  if (!itemId) return { available: null, label: '-' }
  const item = data.items.find(candidate => candidate.id === itemId)
  if (!item) return { available: null, label: 'Unknown item' }
  if (item.condition !== CONDITIONS.GOOD) return { available: false, label: `Unavailable (${item.condition})` }
  if (data.loans.some(loan => loan.itemId === itemId && !loan.returnedAt)) {
    return { available: false, label: 'Unavailable (on loan)' }
  }
  if (data.reservations.some(reservation => reservation.itemId === itemId
    && reservation.status === RESERVATION_STATUSES.ACTIVE)) {
    return { available: false, label: 'Unavailable (reserved)' }
  }
  return { available: true, label: 'Available' }
}

// ---------- R14: overdue loans and reminders ----------

export function getOpenLoans(loans) {
  return loans.filter(loan => !loan.returnedAt)
}

export function getLoanState(loan, today) {
  if (!loan.dueOn) return { overdue: false, daysOverdue: 0, label: 'No due date' }
  const diff = daysBetween(loan.dueOn, today)
  if (diff > 0) return { overdue: true, daysOverdue: diff, label: `Overdue by ${diff} day${diff === 1 ? '' : 's'}` }
  if (diff === 0) return { overdue: false, daysOverdue: 0, label: 'Due today' }
  if (diff === -1) return { overdue: false, daysOverdue: 0, label: 'Due tomorrow' }
  return { overdue: false, daysOverdue: 0, label: `Due in ${-diff} days` }
}

function reminderLabel(offset) {
  if (offset < 0) return `${-offset} day before due date`
  return `${offset} day${offset === 1 ? '' : 's'} after due date`
}

// The log is derived from the loans and the demo date, so it cannot contain the same reminder twice
// and it is complete even when the demo date jumps several days at once.
export function getReminderLog(loans, today) {
  const entries = []
  for (const loan of loans) {
    if (!loan.dueOn) continue
    const returnedOn = dateOf(loan.returnedAt)
    for (const offset of BR.BR08.reminderOffsetsDays) {
      const sendOn = addDays(loan.dueOn, offset)
      if (sendOn > today) continue
      if (returnedOn && returnedOn <= sendOn) continue
      entries.push({
        key: `${loan.id}|${offset}|${sendOn}`,
        loanId: loan.id,
        itemId: loan.itemId,
        borrowerId: loan.borrowerId,
        offset,
        sendOn,
        label: reminderLabel(offset),
      })
    }
  }
  return entries.sort((a, b) => a.sendOn.localeCompare(b.sendOn) || a.loanId.localeCompare(b.loanId))
}

export function getNextReminderDate(loan, today) {
  if (!loan.dueOn || loan.returnedAt) return null
  const upcoming = BR.BR08.reminderOffsetsDays
    .map(offset => addDays(loan.dueOn, offset))
    .filter(sendOn => sendOn > today)
    .sort()
  return upcoming[0] ?? null
}

// ---------- R15: manager report ----------

// A loan is "in the range" when its check-out date is between start and end (both included).
// A loan counts as an overdue return when it came back after its due date,
// or when it is still open and its due date has passed.
export function buildReport(data, start, end, today) {
  const inRange = data.loans.filter(loan => {
    const checkedOutOn = dateOf(loan.checkedOutAt)
    return checkedOutOn >= start && checkedOutOn <= end
  })

  const counts = new Map()
  for (const loan of inRange) {
    const item = data.items.find(candidate => candidate.id === loan.itemId)
    const category = item?.category ?? 'Unknown'
    counts.set(category, (counts.get(category) ?? 0) + 1)
  }
  const perCategory = [...counts.entries()]
    .map(([category, loans]) => ({ category, loans }))
    .sort((a, b) => b.loans - a.loans || a.category.localeCompare(b.category))

  const overdueCount = inRange.filter(loan => {
    if (!loan.dueOn) return false
    const returnedOn = dateOf(loan.returnedAt)
    return returnedOn ? returnedOn > loan.dueOn : loan.dueOn < today
  }).length

  const problemItems = data.items.filter(item => item.condition !== CONDITIONS.GOOD)

  return { totalLoans: inRange.length, perCategory, overdueCount, problemItems }
}