// OWNER: Member 6. Feature pages share this browser-side store.
import { useSyncExternalStore } from 'react'
import { seed } from '../data/seed.js'
import { addDays, atTime, isDateString } from './dates.js'
import { DEMO } from './demoConfig.js'

const storageKey = 'makerloan.demo.v1'
const collectionNames = Object.keys(seed)
const listeners = new Set()

function initialSnapshot() {
  return { data: structuredClone(seed), demoDate: DEMO.initialDate, activeUserId: DEMO.initialUserId }
}

function chooseActiveUser(users, preferredId) {
  if (users.some(user => user.id === preferredId)) return preferredId
  return users.find(user => user.id === DEMO.initialUserId)?.id ?? users[0]?.id ?? null
}

function loadState() {
  let raw
  try {
    raw = globalThis.localStorage.getItem(storageKey)
  } catch {
    return { ...initialSnapshot(), persistenceAvailable: false }
  }

  if (raw !== null) {
    try {
      const saved = JSON.parse(raw)
      if (isDateString(saved?.demoDate) && collectionNames.every(name => Array.isArray(saved.data?.[name]))) {
        const { data, demoDate } = saved
        const activeUserId = chooseActiveUser(data.users, saved.activeUserId)
        return { data, demoDate, activeUserId, persistenceAvailable: true }
      }
    } catch {
      // A damaged or incompatible snapshot falls back to the demo seed.
    }
  }

  return { ...initialSnapshot(), persistenceAvailable: true }
}

let state = loadState()

function commit({ data, demoDate, activeUserId }) {
  const snapshot = { data, demoDate, activeUserId }
  let persistenceAvailable = true
  try {
    globalThis.localStorage.setItem(storageKey, JSON.stringify(snapshot))
  } catch {
    persistenceAvailable = false
  }
  state = { ...snapshot, persistenceAvailable }
  listeners.forEach(listener => listener())
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getDemoState() {
  return state
}

export function useDemoStore() {
  return useSyncExternalStore(subscribe, getDemoState)
}

export function getActiveUser(snapshot = state) {
  return snapshot.data.users.find(user => user.id === snapshot.activeUserId) ?? null
}

export function setActiveUser(userId) {
  if (userId === state.activeUserId || !state.data.users.some(user => user.id === userId)) return
  commit({ ...state, activeUserId: userId })
}

export function getDemoClock(snapshot = state) {
  const { demoDate } = snapshot
  return { date: demoDate, time: DEMO.time, now: atTime(demoDate, DEMO.time) }
}

export function useDemoClock() {
  return getDemoClock(useDemoStore())
}

export function setDemoDate(demoDate) {
  if (!isDateString(demoDate) || demoDate === state.demoDate) return
  commit({ ...state, demoDate })
}

export function advanceDemoDay() {
  setDemoDate(addDays(state.demoDate, 1))
}

export function updateDemoData(updater) {
  const changes = updater(state.data)
  if (!changes || Object.keys(changes).length === 0) return
  for (const [name, collection] of Object.entries(changes)) {
    if (!collectionNames.includes(name) || !Array.isArray(collection)) {
      throw new TypeError(`Invalid demo collection: ${name}`)
    }
  }
  const data = { ...state.data, ...changes }
  const activeUserId = chooseActiveUser(data.users, state.activeUserId)
  commit({ ...state, data, activeUserId })
}

export function resetDemoData() {
  commit(initialSnapshot())
}

// Member 4 installs the real F4 checks. Until then the F3 contract denies checkout.
let safetyChecks

export function registerSafetyChecks(checks) {
  safetyChecks = checks
}

export function hasValidBriefing(user, category) {
  return safetyChecks?.hasValidBriefing(user, category) ?? false
}

export function canCheckout(item, user) {
  return safetyChecks?.canCheckout(item, user) ?? { allowed: false, reason: 'Safety checks are unavailable.' }
}
