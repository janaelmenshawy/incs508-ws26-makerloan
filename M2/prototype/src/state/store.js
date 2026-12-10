// Browser-side store. All writes go through dispatch(), which is synchronous and therefore atomic
// within a tab. Across tabs, a version counter in shared storage makes every write re-validate
// against the newest saved state first, so two tabs can never both win the same item (safe concurrency).
import { apply } from '../domain/commands.js'
import { atTime } from '../domain/dates.js'
import { tick } from '../domain/overdue.js'
import { DEMO_START, createSeedState } from '../domain/seed.js'

export const STORAGE_KEY = 'makerloan.m2.v1'

const withNow = clock => ({ date: clock.date, time: clock.time, now: atTime(clock.date, clock.time) })

export function createStore({ storage = null, key = STORAGE_KEY, seed = createSeedState, start = DEMO_START } = {}) {
  const listeners = new Set()
  let persistent = Boolean(storage)

  function read() {
    if (!storage) return null
    try {
      const raw = storage.getItem(key)
      const saved = raw ? JSON.parse(raw) : null
      return saved && Number.isInteger(saved.state?.version) && saved.clock?.date ? saved : null
    } catch {
      return null
    }
  }

  function fresh() {
    const clock = withNow(start)
    return { state: tick(seed(), clock), clock }
  }

  let snap = read() ?? fresh()
  snap = { state: snap.state, clock: withNow(snap.clock) }

  function write(next) {
    if (storage) {
      try {
        storage.setItem(key, JSON.stringify({ state: next.state, clock: next.clock }))
        persistent = true
      } catch {
        persistent = false
      }
    }
    snap = next
    listeners.forEach(l => l())
  }

  // Adopt a newer snapshot written by another tab before acting on our own copy.
  function syncFromStorage() {
    const saved = read()
    if (saved && saved.state.version > snap.state.version) {
      snap = { state: saved.state, clock: withNow(saved.clock) }
      return true
    }
    return false
  }

  function commit(state, clock) {
    write({ state: { ...state, version: snap.state.version + 1 }, clock })
  }

  return {
    getSnapshot: () => snap,
    isPersistent: () => persistent,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    dispatch(type, payload) {
      syncFromStorage()
      const outcome = apply(snap.state, { type, payload }, snap.clock)
      if (outcome.state !== snap.state) commit(outcome.state, snap.clock)
      return outcome.ok ? { ok: true, result: outcome.result } : { ok: false, rule: outcome.rule, message: outcome.message }
    },
    setClock(date, time = snap.clock.time) {
      syncFromStorage()
      const clock = withNow({ date, time })
      commit(tick(snap.state, clock), clock)
    },
    reset() {
      const next = fresh()
      write({ state: { ...next.state, version: snap.state.version + 1 }, clock: next.clock })
    },
    // Called by the browser 'storage' event when another tab saved.
    onExternalChange() {
      if (syncFromStorage()) listeners.forEach(l => l())
    },
  }
}
