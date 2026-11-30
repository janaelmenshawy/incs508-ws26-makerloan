// The only entry point for state changes. Every command runs against the latest state after the
// time-driven rules (BR-03 expiry, BR-04 notices) have caught up, and returns a whole new state.
import { saveItem } from './catalog.js'
import { checkIn, checkOut } from './loans.js'
import { tick } from './overdue.js'
import { cancelReservation, reserve } from './reservations.js'
import { recordBriefing } from './safety.js'
import { updateSettings } from './settings.js'

const handlers = {
  saveItem,
  reserve,
  cancelReservation,
  checkOut,
  checkIn,
  recordBriefing,
  updateSettings,
}

export const COMMANDS = Object.freeze(Object.keys(handlers))

export function apply(state, command, clock) {
  const handler = handlers[command?.type]
  if (!handler) return { ok: false, rule: 'internal', message: `Unknown command ${command?.type}` }
  const current = tick(state, clock)
  const outcome = handler(current, command.payload ?? {}, clock)
  if (!outcome.ok) return { ...outcome, state: current }
  // Time-driven rules run again so a new loan that is already late is handled immediately.
  return { ...outcome, state: tick(outcome.state, clock) }
}
