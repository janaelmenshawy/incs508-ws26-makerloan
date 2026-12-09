// One guard chain shared by reservation (R04) and check-out (R07), so BR-02, BR-04 and BR-05
// are evaluated identically everywhere (DRY; S + D from the PDRE lecture).
import { isOverdue, maxItems } from './policy.js'
import { refusal } from './rules.js'
import { hasValidBriefing } from './safety.js'

export function holdings(state, borrowerId, { excludeReservationId } = {}) {
  const loans = state.loans.filter(l => l.borrowerId === borrowerId && !l.returnedAt).length
  const reservations = state.reservations.filter(r => r.borrowerId === borrowerId && r.status === 'Active' && r.id !== excludeReservationId).length
  return loans + reservations
}

export function hasOverdueItem(state, borrowerId, today) {
  return state.loans.some(l => l.borrowerId === borrowerId && isOverdue(l, today))
}

export function checkEligibility(state, borrower, item, today, options = {}) {
  // R12 / BR-04: a late item blocks every new reservation and check-out.
  if (hasOverdueItem(state, borrower.id, today)) return refusal('BR-04', 'you still have an overdue item')
  // R15 / BR-05: safety-relevant items need a valid briefing for their category.
  if (item.safetyRelevant && !hasValidBriefing(state, borrower.id, item.category, today)) {
    return refusal('BR-05', `no valid safety briefing for ${item.category}`)
  }
  // BR-02: loans and reservations together stay within the role's limit.
  const limit = maxItems(state.settings, borrower.role)
  if (holdings(state, borrower.id, options) >= limit) return refusal('BR-02', `you already hold the maximum of ${limit} items`)
  return { ok: true }
}
