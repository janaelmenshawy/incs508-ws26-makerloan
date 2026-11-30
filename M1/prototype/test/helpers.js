import { apply } from '../src/domain/commands.js'
import { atTime, addDays } from '../src/domain/dates.js'
import { tick } from '../src/domain/overdue.js'
import { createSeedState, DEMO_START } from '../src/domain/seed.js'

export const TODAY = DEMO_START.date
export const clockAt = (date = TODAY, time = '10:00') => ({ date, time, now: atTime(date, time) })
export const plus = days => addDays(TODAY, days)

export function seeded() {
  return tick(createSeedState(), clockAt())
}

// Runs a command and returns the outcome; throws on unexpected refusal when `expectOk` is set.
export function run(state, type, payload, clock = clockAt()) {
  return apply(state, { type, payload }, clock)
}

export function must(state, type, payload, clock) {
  const outcome = run(state, type, payload, clock)
  if (!outcome.ok) throw new Error(`${type} refused: ${outcome.message}`)
  return outcome.state
}

export function memoryStorage() {
  const map = new Map()
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: k => map.delete(k),
  }
}

export const IDS = {
  leila: 's1001', omar: 's1002', mariam: 's1003', karim: 's1004',
  nadia: 'st2001', lea: 'l3001', samir: 'a4001', richter: 'm5001', okafor: 'o6001',
}
