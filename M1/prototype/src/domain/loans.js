// F3 Desk check-out and check-in: R07 (check-out with BR-01 due date) and R08 (check-in with condition).
import { checkEligibility } from './eligibility.js'
import { dueDate } from './policy.js'
import { BORROWER_ROLES, CONDITIONS, LOAN_TYPES, ROLES, refusal } from './rules.js'
import { activeReservationsFor, itemById, openLoanFor, userById } from './status.js'

const DESK_ROLES = [ROLES.ASSISTANT, ROLES.MANAGER]

export function checkOut(state, { actorId, itemId, borrowerId, forCourse = false }, clock) {
  if (!DESK_ROLES.includes(userById(state, actorId)?.role)) return refusal('R07', 'only desk staff can check items out')
  const item = itemById(state, itemId)
  if (!item) return refusal('R07', `unknown item ID ${String(itemId ?? '').trim()}`)
  const borrower = userById(state, String(borrowerId ?? '').trim())
  if (!borrower || !BORROWER_ROLES.includes(borrower.role)) return refusal('R07', `unknown borrower ID ${String(borrowerId ?? '').trim()}`)
  if (openLoanFor(state, item.id)) return refusal('R07', 'this item is already on loan')
  if (item.lost || item.condition !== CONDITIONS.GOOD) return refusal('R08', 'this item is out of service')

  const today = clock.date
  const reservations = activeReservationsFor(state, item.id)
  const own = reservations.find(r => r.borrowerId === borrower.id) ?? null
  const course = borrower.role === ROLES.LECTURER && Boolean(forCourse || own?.forCourse)
  const due = dueDate(state.settings, { role: borrower.role, loanType: item.loanType, forCourse: course }, today)

  // Someone else's reservation that is being held now, or starts before this loan would end.
  const blocking = reservations.find(r => r.borrowerId !== borrower.id && r.pickupDate <= due)
  if (blocking) {
    const msg = blocking.pickupDate <= today ? 'this item is held for another borrower\'s reservation' : `this item is reserved by someone else from ${blocking.pickupDate}`
    return refusal(blocking.pickupDate <= today ? 'BR-03' : 'R04', msg)
  }

  const eligible = checkEligibility(state, borrower, item, today, { excludeReservationId: own?.id })
  if (!eligible.ok) return eligible

  const loan = {
    id: `LON-${state.seq + 1}`,
    itemId: item.id,
    borrowerId: borrower.id,
    assistantId: actorId,
    checkedOutAt: clock.now,
    dueOn: due,
    dueBy: item.loanType === LOAN_TYPES.MAKERSPACE_ONLY ? state.settings['BR-01'].deskClosingTime : null,
    forCourse: course,
    reservationId: own?.id ?? null,
    // BR-04 values are frozen on the loan so R13 changes only affect later loans.
    policy: { ...state.settings['BR-04'] },
    returnedAt: null,
    returnCondition: null,
    returnNote: '',
  }
  const nextReservations = own ? state.reservations.map(r => (r.id === own.id ? { ...r, status: 'Collected' } : r)) : state.reservations
  return {
    ok: true,
    state: { ...state, seq: state.seq + 1, loans: [...state.loans, loan], reservations: nextReservations },
    result: loan,
  }
}

export function checkIn(state, { actorId, itemId, condition, note = '' }, clock) {
  if (!DESK_ROLES.includes(userById(state, actorId)?.role)) return refusal('R08', 'only desk staff can check items in')
  const item = itemById(state, itemId)
  if (!item) return refusal('R08', `unknown item ID ${String(itemId ?? '').trim()}`)
  const loan = openLoanFor(state, item.id)
  if (!loan) return refusal('R08', 'this item is not on loan')
  if (!Object.values(CONDITIONS).includes(condition)) return refusal('R08', 'choose Good, Damaged or Incomplete')
  const closed = { ...loan, returnedAt: clock.now, returnCondition: condition, returnNote: String(note).trim(), checkedInBy: actorId }
  return {
    ok: true,
    state: {
      ...state,
      loans: state.loans.map(l => (l.id === loan.id ? closed : l)),
      // Good -> Available; Damaged/Incomplete -> Out of service. A Lost item that comes back is found again.
      items: state.items.map(i => (i.id === item.id ? { ...i, condition, lost: false } : i)),
    },
    result: closed,
  }
}
