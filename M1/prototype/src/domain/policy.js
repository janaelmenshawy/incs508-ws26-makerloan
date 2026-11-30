// Pure rule evaluations shared by every feature (BR-01 to BR-04). No feature re-implements these.
import { addDays, atTime } from './dates.js'
import { LOAN_TYPES, ROLES } from './rules.js'

// BR-01: due date for a loan starting on `startDate`.
export function dueDate(settings, { role, loanType, forCourse }, startDate) {
  const r = settings['BR-01']
  if (loanType === LOAN_TYPES.MAKERSPACE_ONLY) return startDate
  if (role === ROLES.LECTURER && forCourse) return addDays(startDate, Number(r.lecturerCourseDays))
  if (role === ROLES.STUDENT) return addDays(startDate, Number(r.studentDays))
  return addDays(startDate, Number(r.staffDays))
}

// BR-02: maximum loans + reservations held at once.
export function maxItems(settings, role) {
  return Number(settings['BR-02'][role] ?? 0)
}

// BR-03: when an uncollected reservation is released.
export function holdUntil(settings, pickupDate) {
  const r = settings['BR-03']
  return atTime(addDays(pickupDate, Number(r.holdDaysAfterPickup)), r.holdUntilTime)
}

// BR-04: first day a loan counts as overdue (borrower blocked, overdue notice sent).
export function overdueFrom(loan) {
  return addDays(loan.dueOn, Number(loan.policy.overdueAfterDays))
}

export function isOverdue(loan, today) {
  return !loan.returnedAt && today >= overdueFrom(loan)
}

// BR-04 schedule for one loan: every notice step with its date. Used by the R11 engine.
export function noticeSchedule(loan) {
  const p = loan.policy
  const steps = []
  const checkoutDay = loan.checkedOutAt.slice(0, 10)
  const reminder = addDays(loan.dueOn, -Number(p.reminderDaysBefore))
  if (reminder > checkoutDay) steps.push({ date: reminder, type: 'reminder' })
  const first = overdueFrom(loan)
  const lost = addDays(loan.dueOn, Number(p.lostAfterDays))
  const every = Math.max(1, Number(p.repeatEveryDays))
  for (let d = first, n = 0; d < lost; d = addDays(first, every * ++n)) {
    steps.push({ date: d, type: n === 0 ? 'overdue' : 'overdue-repeat' })
  }
  steps.push({ date: lost, type: 'lost' })
  return steps
}
