// F4 Overdue handling: R11 (BR-04 notice schedule, Lost marking) and the daily tick.
// The engine is idempotent: each (loan, step) is logged at most once, so re-running a day,
// jumping the clock forward or running in two tabs never sends a duplicate notice.
import { noticeSchedule } from './policy.js'
import { ROLES } from './rules.js'
import { expireReservations } from './reservations.js'

export function noticeKey(loanId, type, date) {
  return `${loanId}|${type}|${date}`
}

export function runOverdueEngine(state, clock) {
  const sent = new Set(state.notices.map(n => n.key))
  const manager = state.users.find(u => u.role === ROLES.MANAGER)
  const notices = []
  const lostItemIds = new Set()
  for (const loan of state.loans) {
    if (loan.returnedAt) continue
    for (const step of noticeSchedule(loan)) {
      if (step.date > clock.date) break
      const key = noticeKey(loan.id, step.type, step.date)
      if (sent.has(key)) continue
      sent.add(key)
      const lost = step.type === 'lost'
      if (lost) lostItemIds.add(loan.itemId)
      notices.push({
        key,
        loanId: loan.id,
        itemId: loan.itemId,
        type: step.type,
        dueStep: step.date,
        // Notices go to the borrower; the lost notice goes to the manager (BR-04). Channel: SRS 3.4.
        to: lost ? manager?.id ?? null : loan.borrowerId,
        channel: 'e-mail',
        sentAt: clock.now,
      })
    }
  }
  if (notices.length === 0) return state
  const items = lostItemIds.size ? state.items.map(i => (lostItemIds.has(i.id) ? { ...i, lost: true } : i)) : state.items
  return { ...state, items, notices: [...state.notices, ...notices] }
}

// Everything time-driven, run whenever the clock moves and before every command.
export function tick(state, clock) {
  return runOverdueEngine(expireReservations(state, clock), clock)
}
