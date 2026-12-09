// F1 Equipment catalog and availability: R01 (create/edit), R02 (search, status, next free date), R03 (fast search).
import { dueDate } from './policy.js'
import { CONDITIONS, LOAN_TYPES, ROLES, STATUSES, refusal } from './rules.js'
import { activeReservationsFor, itemStatus, openLoanFor, userById } from './status.js'

function validate(state, input, isNew) {
  for (const field of ['id', 'name', 'category', 'assetNumber']) {
    if (!String(input[field] ?? '').trim()) return refusal('R01', `${field} is required`)
  }
  if (!Object.values(LOAN_TYPES).includes(input.loanType)) return refusal('R01', 'choose a valid loan type')
  if (!Object.values(CONDITIONS).includes(input.condition)) return refusal('R01', 'choose a valid condition')
  const id = input.id.trim().toLowerCase()
  if (isNew && state.items.some(i => i.id.toLowerCase() === id)) return refusal('R01', `item ID ${input.id.trim()} already exists`)
  return null
}

// R01: only the manager creates or edits item records. The item ID is fixed once created.
export function saveItem(state, { actorId, item: input, isNew }) {
  if (userById(state, actorId)?.role !== ROLES.MANAGER) return refusal('R01', 'only the manager can edit the catalog')
  const error = validate(state, input, isNew)
  if (error) return error
  const clean = {
    id: input.id.trim(),
    name: input.name.trim(),
    category: input.category.trim(),
    loanType: input.loanType,
    safetyRelevant: Boolean(input.safetyRelevant),
    condition: input.condition,
    assetNumber: input.assetNumber.trim(),
  }
  if (isNew) return { ok: true, state: { ...state, items: [...state.items, { ...clean, lost: false }] }, result: clean }
  if (!state.items.some(i => i.id === clean.id)) return refusal('R01', `item ${clean.id} does not exist`)
  const items = state.items.map(i => (i.id === clean.id ? { ...i, ...clean } : i))
  return { ok: true, state: { ...state, items }, result: clean }
}

// R03: precomputed lowercase search keys, rebuilt only when the items array changes.
const searchIndex = new WeakMap()
function indexFor(items) {
  let index = searchIndex.get(items)
  if (!index) {
    index = items.map(item => ({ item, key: `${item.name} ${item.id}`.toLowerCase() }))
    searchIndex.set(items, index)
  }
  return index
}

// R02: the next date the item is expected to be free, or null when unknown (Out of service, Lost).
export function nextFreeDate(state, item, status) {
  if (status === STATUSES.ON_LOAN) return openLoanFor(state, item.id).dueOn
  if (status === STATUSES.RESERVED) {
    const [held] = activeReservationsFor(state, item.id)
    const borrower = userById(state, held.borrowerId)
    return dueDate(state.settings, { role: borrower?.role, loanType: item.loanType, forCourse: held.forCourse }, held.pickupDate)
  }
  return null
}

export function describeItem(state, item, today) {
  const status = itemStatus(state, item, today)
  return { item, status, nextFree: status === STATUSES.AVAILABLE ? null : nextFreeDate(state, item, status) }
}

export function searchItems(state, { query = '', category = '' } = {}, today) {
  const q = query.trim().toLowerCase()
  const results = []
  for (const { item, key } of indexFor(state.items)) {
    if (category && item.category !== category) continue
    if (q && !key.includes(q)) continue
    results.push(describeItem(state, item, today))
  }
  return results
}

// R03: the same search with its duration, shown on the Catalog screen.
export function searchItemsTimed(state, filters, today) {
  const t0 = globalThis.performance.now()
  const results = searchItems(state, filters, today)
  return { results, timing: globalThis.performance.now() - t0 }
}

export function categories(state) {
  return [...new Set(state.items.map(i => i.category))].sort()
}
