// F2 Online reservations: R04 (reserve with overlap and BR-01/02/03 checks, release after the BR-03 hold).
import { addDays, isDateString } from './dates.js'
import { checkEligibility } from './eligibility.js'
import { dueDate, holdUntil } from './policy.js'
import { BORROWER_ROLES, CONDITIONS, LOAN_TYPES, ROLES, refusal } from './rules.js'
import { activeReservationsFor, itemById, openLoanFor, userById } from './status.js'

// The days a reservation will occupy once collected: [pickup date, due date by BR-01].
export function reservationWindow(state, reservation, item) {
  const borrower = userById(state, reservation.borrowerId)
  const end = dueDate(state.settings, { role: borrower?.role, loanType: item.loanType, forCourse: reservation.forCourse }, reservation.pickupDate)
  return [reservation.pickupDate, end]
}

const overlaps = ([a1, a2], [b1, b2]) => a1 <= b2 && b1 <= a2

export function findConflict(state, item, window, today, { ignoreReservationId } = {}) {
  const loan = openLoanFor(state, item.id)
  // An open loan blocks until its due date, or until today if it is already late.
  if (loan && overlaps(window, [today, loan.dueOn > today ? loan.dueOn : today])) return { kind: 'loan', until: loan.dueOn }
  for (const r of activeReservationsFor(state, item.id)) {
    if (r.id === ignoreReservationId) continue
    if (overlaps(window, reservationWindow(state, r, item))) return { kind: 'reservation', from: r.pickupDate }
  }
  return null
}

export function reserve(state, { actorId, itemId, pickupDate, forCourse = false }, clock) {
  const borrower = userById(state, actorId)
  if (!borrower || !BORROWER_ROLES.includes(borrower.role)) return refusal('R04', 'only borrowers can reserve items')
  const item = itemById(state, itemId)
  if (!item) return refusal('R04', 'unknown item')
  if (item.loanType !== LOAN_TYPES.TAKE_HOME) return refusal('BR-01', 'makerspace-only items cannot be reserved for take-home')
  if (item.lost || item.condition !== CONDITIONS.GOOD) return refusal('R04', 'this item is out of service')
  const today = clock.date
  const maxLead = Number(state.settings['BR-03'].maxLeadDays)
  if (!isDateString(pickupDate) || pickupDate < today || pickupDate > addDays(today, maxLead)) {
    return refusal('BR-03', `pick a pickup date from today up to ${maxLead} days ahead`)
  }
  const eligible = checkEligibility(state, borrower, item, today)
  if (!eligible.ok) return eligible
  const reservation = {
    id: `RES-${state.seq + 1}`,
    itemId: item.id,
    borrowerId: borrower.id,
    pickupDate,
    forCourse: borrower.role === ROLES.LECTURER && Boolean(forCourse),
    createdAt: clock.now,
    holdUntil: holdUntil(state.settings, pickupDate),
    status: 'Active',
  }
  const conflict = findConflict(state, item, reservationWindow(state, reservation, item), today)
  if (conflict) {
    const detail = conflict.kind === 'loan' ? `on loan until ${conflict.until}` : `already reserved from ${conflict.from}`
    return refusal('R04', `those dates overlap another booking, the item is ${detail}`)
  }
  return { ok: true, state: { ...state, seq: state.seq + 1, reservations: [...state.reservations, reservation] }, result: reservation }
}

export function cancelReservation(state, { actorId, reservationId }) {
  const target = state.reservations.find(r => r.id === reservationId)
  if (!target || target.borrowerId !== actorId || target.status !== 'Active') return refusal('R04', 'this reservation cannot be cancelled')
  const reservations = state.reservations.map(r => (r.id === reservationId ? { ...r, status: 'Cancelled' } : r))
  return { ok: true, state: { ...state, reservations } }
}

// BR-03: release every uncollected reservation once its hold time is reached.
export function expireReservations(state, clock) {
  let changed = false
  const reservations = state.reservations.map(r => {
    if (r.status !== 'Active' || clock.now < r.holdUntil) return r
    changed = true
    return { ...r, status: 'Expired', expiredAt: clock.now }
  })
  return changed ? { ...state, reservations } : state
}
