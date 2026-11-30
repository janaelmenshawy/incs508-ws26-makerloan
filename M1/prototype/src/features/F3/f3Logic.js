// OWNER: Member 3. Pure check-out and check-in rules for F3 (R08, R09).
import { BR, getLoanDueDate } from '../../shared/brRules.js'
import { CONDITIONS, RESERVATION_STATUSES, ROLES } from '../../shared/demoConfig.js'
import { canCheckout } from '../../shared/store.js'

export const isOpenLoan = loan => loan.returnedAt === null

export function findOpenLoan(loans, itemId) {
  return loans.find(loan => loan.itemId === itemId && isOpenLoan(loan)) ?? null
}

export function findById(list, id) {
  const wanted = id.trim().toLowerCase()
  return list.find(entry => entry.id.toLowerCase() === wanted) ?? null
}

export function previewDueDate(borrower, checkedOutOn, courseEndDate) {
  if (!borrower) return null
  return getLoanDueDate({ role: borrower.role, checkedOutOn, courseEndDate: courseEndDate || null })
}

// Returns { ok: true, item, borrower, dueOn } or { ok: false, reason }.
export function validateCheckout({ data, itemId, borrowerId, assistant, today, courseEndDate }) {
  if (assistant?.role !== ROLES.DESK_ASSISTANT) {
    return { ok: false, reason: 'Only a desk assistant can check out items. Sign in as the desk assistant.' }
  }
  if (!itemId.trim() || !borrowerId.trim()) {
    return { ok: false, reason: 'Enter both an item ID and a borrower ID.' }
  }
  const item = findById(data.items, itemId)
  if (!item) return { ok: false, reason: `No item with ID ${itemId.trim()}.` }
  const borrower = findById(data.users, borrowerId)
  if (!borrower) return { ok: false, reason: `No borrower with ID ${borrowerId.trim()}.` }

  if (item.loanType !== BR.BR01.TAKE_HOME) {
    return { ok: false, reason: `${item.name} is Makerspace-only and cannot be taken home.` }
  }
  if (item.condition !== CONDITIONS.GOOD) {
    return { ok: false, reason: `${item.name} is ${item.condition}, not Good, so it cannot be checked out.` }
  }
  if (findOpenLoan(data.loans, item.id)) {
    return { ok: false, reason: `${item.name} is already on loan.` }
  }

  const dueOn = previewDueDate(borrower, today, courseEndDate)
  if (!dueOn) {
    return { ok: false, reason: 'Enter the course end date: it is the due date for a lecturer course loan.' }
  }
  if (dueOn < today) {
    return { ok: false, reason: 'The course end date is before today.' }
  }

  // Member 4's safety rule (R10). Only safety-flagged items need a briefing check.
  if (item.requiresBriefing) {
    const safety = canCheckout(item, borrower)
    if (!safety.allowed) {
      return { ok: false, safety: true, reason: safety.reason }
    }
  }
  return { ok: true, item, borrower, dueOn }
}

// Builds the store changes for a validated check-out.
export function applyCheckout(data, { item, borrower, dueOn }, assistant, now) {
  const reservation = data.reservations.find(res =>
    res.itemId === item.id && res.borrowerId === borrower.id && res.status === RESERVATION_STATUSES.ACTIVE)
  const loan = {
    id: `LON-${String(data.loans.length + 1).padStart(3, '0')}`,
    itemId: item.id,
    borrowerId: borrower.id,
    assistantId: assistant.id,
    checkedOutAt: now,
    dueOn,
    returnedAt: null,
    returnCondition: null,
    reservationId: reservation?.id ?? null,
  }
  const changes = { loans: [...data.loans, loan] }
  if (reservation) {
    changes.reservations = data.reservations.map(res =>
      res.id === reservation.id ? { ...res, status: RESERVATION_STATUSES.COLLECTED } : res)
  }
  return { changes, loan }
}

export function validateCheckin({ data, itemId, returnCondition, assistant }) {
  if (assistant?.role !== ROLES.DESK_ASSISTANT) {
    return { ok: false, reason: 'Only a desk assistant can check in items. Sign in as the desk assistant.' }
  }
  if (!itemId.trim()) return { ok: false, reason: 'Enter an item ID.' }
  const item = findById(data.items, itemId)
  if (!item) return { ok: false, reason: `No item with ID ${itemId.trim()}.` }
  if (!Object.values(CONDITIONS).includes(returnCondition)) {
    return { ok: false, reason: 'Choose the condition the item came back in.' }
  }
  const loan = findOpenLoan(data.loans, item.id)
  if (!loan) return { ok: false, reason: `${item.name} is not on loan, so there is nothing to check in.` }
  return { ok: true, item, loan }
}

// Good makes the item loanable again; Damaged or Missing keeps it unavailable (R02 condition drives availability).
export function applyCheckin(data, { item, loan }, returnCondition, now) {
  return {
    loans: data.loans.map(entry =>
      entry.id === loan.id ? { ...entry, returnedAt: now, returnCondition } : entry),
    items: data.items.map(entry =>
      entry.id === item.id ? { ...entry, condition: returnCondition } : entry),
  }
}
