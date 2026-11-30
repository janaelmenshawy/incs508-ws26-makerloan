// Derived item status (SRS Appendix B). Status is never stored, so it can never drift from the records.
import { STATUSES, CONDITIONS } from './rules.js'

const indexCache = new WeakMap()

// Per-state lookup tables, rebuilt only when the loans or reservations arrays change (immutable updates).
export function indexes(state) {
  const key = state.loans
  const cached = indexCache.get(key)
  if (cached && cached.reservations === state.reservations) return cached
  const openLoanByItem = new Map()
  for (const loan of state.loans) if (!loan.returnedAt) openLoanByItem.set(loan.itemId, loan)
  const activeResByItem = new Map()
  for (const r of state.reservations) {
    if (r.status !== 'Active') continue
    if (!activeResByItem.has(r.itemId)) activeResByItem.set(r.itemId, [])
    activeResByItem.get(r.itemId).push(r)
  }
  for (const list of activeResByItem.values()) list.sort((a, b) => a.pickupDate.localeCompare(b.pickupDate))
  const built = { reservations: state.reservations, openLoanByItem, activeResByItem }
  indexCache.set(key, built)
  return built
}

export function openLoanFor(state, itemId) {
  return indexes(state).openLoanByItem.get(itemId) ?? null
}

export function activeReservationsFor(state, itemId) {
  return indexes(state).activeResByItem.get(itemId) ?? []
}

// The reservation currently holding the item on the given date (pickup date reached, not yet expired).
export function heldReservation(state, itemId, today) {
  return activeReservationsFor(state, itemId).find(r => r.pickupDate <= today) ?? null
}

export function itemStatus(state, item, today) {
  if (item.lost) return STATUSES.LOST
  if (openLoanFor(state, item.id)) return STATUSES.ON_LOAN
  if (item.condition !== CONDITIONS.GOOD) return STATUSES.OUT_OF_SERVICE
  if (heldReservation(state, item.id, today)) return STATUSES.RESERVED
  return STATUSES.AVAILABLE
}

export function userById(state, id) {
  return state.users.find(u => u.id === id) ?? null
}

export function itemById(state, id) {
  const wanted = String(id ?? '').trim().toLowerCase()
  return state.items.find(i => i.id.toLowerCase() === wanted) ?? null
}
