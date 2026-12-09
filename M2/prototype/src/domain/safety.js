// F5 Safety clearance: R14 (record, validity) and the check used by R15.
import { addCalendarMonths, isDateString } from './dates.js'
import { ROLES, refusal } from './rules.js'
import { userById } from './status.js'

export function briefingValidUntil(settings, briefing) {
  return addCalendarMonths(briefing.date, Number(settings['BR-05'].validityMonths))
}

export function isBriefingValid(settings, briefing, today) {
  return briefing.date <= today && today < briefingValidUntil(settings, briefing)
}

export function hasValidBriefing(state, userId, category, today) {
  return state.briefings.some(b => b.userId === userId && b.category === category && isBriefingValid(state.settings, b, today))
}

// R14: the safety officer records a briefing for a borrower and category.
export function recordBriefing(state, { actorId, borrowerId, category, date }, clock) {
  if (userById(state, actorId)?.role !== ROLES.SAFETY) return refusal('R14', 'only the safety officer can record briefings')
  const borrower = userById(state, String(borrowerId ?? '').trim())
  if (!borrower) return refusal('R14', 'unknown university ID')
  if (!category) return refusal('R14', 'choose an equipment category')
  if (!isDateString(date)) return refusal('R14', 'enter a valid briefing date')
  if (date > clock.date) return refusal('R14', 'a briefing date cannot be in the future')
  const briefing = { id: `BRF-${state.seq + 1}`, userId: borrower.id, category, date, recordedBy: actorId }
  return { ok: true, state: { ...state, seq: state.seq + 1, briefings: [...state.briefings, briefing] }, result: briefing }
}
