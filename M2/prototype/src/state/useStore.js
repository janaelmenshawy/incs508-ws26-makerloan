// React binding for the single app store, plus the per-tab signed-in user (fake university SSO, R05).
import { useSyncExternalStore } from 'react'
import { createStore } from './store.js'

function safeStorage(name) {
  try {
    const s = globalThis[name]
    const probe = '__makerloan_probe__'
    s.setItem(probe, '1')
    s.removeItem(probe)
    return s
  } catch {
    return null
  }
}

export const store = createStore({ storage: safeStorage('localStorage') })

// Another tab saved: adopt its newer state (the store re-validates every write anyway).
globalThis.addEventListener?.('storage', event => {
  if (event.key === null || event.key === 'makerloan.m2.v1') store.onExternalChange()
})

export function useStore() {
  return useSyncExternalStore(store.subscribe, store.getSnapshot)
}

// Session: who is signed in in this tab. Kept per tab so two tabs can act as two people.
const session = safeStorage('sessionStorage')
const sessionListeners = new Set()
let currentUserId = session?.getItem('makerloan.user') ?? null

export function signIn(userId) {
  currentUserId = userId
  try {
    if (userId) session?.setItem('makerloan.user', userId)
    else session?.removeItem('makerloan.user')
  } catch {
    // Session storage unavailable: the sign-in lasts until the tab reloads.
  }
  sessionListeners.forEach(l => l())
}

export function useCurrentUser() {
  const userId = useSyncExternalStore(
    l => { sessionListeners.add(l); return () => sessionListeners.delete(l) },
    () => currentUserId,
  )
  const { state } = useStore()
  return state.users.find(u => u.id === userId) ?? null
}
