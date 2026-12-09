// R13: the manager changes BR-01 to BR-04 values at runtime. New values apply to loans and
// reservations created afterwards; existing loans keep their frozen due date and BR-04 policy.
import { EDITABLE_RULES, ROLES, refusal } from './rules.js'
import { userById } from './status.js'

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/

export function updateSettings(state, { actorId, changes }) {
  if (userById(state, actorId)?.role !== ROLES.MANAGER) return refusal('R13', 'only the manager can change rule settings')
  const settings = { ...state.settings }
  for (const [rule, fields] of Object.entries(changes ?? {})) {
    const allowed = EDITABLE_RULES[rule]
    if (!allowed) return refusal('R13', `${rule} cannot be changed here`)
    const next = { ...settings[rule] }
    for (const [field, raw] of Object.entries(fields)) {
      if (!allowed.some(([name]) => name === field)) return refusal('R13', `${rule}.${field} cannot be changed here`)
      if (typeof settings[rule][field] === 'string') {
        if (!TIME.test(String(raw))) return refusal('R13', `${rule}.${field} must be a time like 18:00`)
        next[field] = String(raw)
      } else {
        const value = Number(raw)
        const min = field === 'reminderDaysBefore' ? 0 : 1
        if (!Number.isInteger(value) || value < min || value > 365) return refusal('R13', `${rule}.${field} must be a whole number from ${min} to 365`)
        next[field] = value
      }
    }
    settings[rule] = next
  }
  const o = settings['BR-04']
  if (o.overdueAfterDays >= o.lostAfterDays) return refusal('R13', 'the lost threshold must come after the first overdue notice')
  return { ok: true, state: { ...state, settings } }
}
