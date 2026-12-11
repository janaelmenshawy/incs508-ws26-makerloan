// App shell: demo controls (clock, reset, user), role-gated navigation and hash routing.
import { useEffect, useState } from 'react'
import { ROLE_LABELS } from './domain/rules.js'
import Health from './screens/Health.jsx'
import SignIn from './screens/SignIn.jsx'
import { SCREENS, screensFor } from './screens/screens.js'
import { signIn, store, useCurrentUser, useStore } from './state/useStore.js'
import { Req } from './ui/components.jsx'
import './ui/app.css'

function useHashRoute() {
  const read = () => globalThis.location.hash.replace(/^#\/?/, '')
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const onChange = () => setRoute(read())
    globalThis.addEventListener('hashchange', onChange)
    return () => globalThis.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

function DemoBar({ user }) {
  const { clock } = useStore()
  const shift = days => {
    const d = new Date(`${clock.date}T00:00:00Z`)
    d.setUTCDate(d.getUTCDate() + days)
    store.setClock(d.toISOString().slice(0, 10))
  }
  return (
    <div className="demo-bar" aria-label="Demo controls">
      <span className="demo-label">Demo clock <Req ids="R11" /></span>
      <input aria-label="Demo date" type="date" value={clock.date} onChange={e => e.target.value && store.setClock(e.target.value)} />
      <input aria-label="Demo time" type="time" value={clock.time} onChange={e => e.target.value && store.setClock(clock.date, e.target.value)} />
      <button type="button" onClick={() => shift(1)}>+1 day</button>
      <button type="button" onClick={() => shift(7)}>+7 days</button>
      <button type="button" onClick={() => { if (globalThis.confirm('Reset all demo data and the clock?')) store.reset() }}>Reset demo</button>
      {!store.isPersistent() && <span className="muted">Browser storage unavailable: changes last for this visit only.</span>}
      {user && <span className="who">{user.name} · {ROLE_LABELS[user.role]} · {user.id} <button type="button" onClick={() => signIn(null)}>Sign out</button></span>}
    </div>
  )
}

export default function App() {
  const user = useCurrentUser()
  const route = useHashRoute()

  let body
  if (route === 'health') body = <Health />
  else if (!user) body = <SignIn />
  else {
    const allowed = screensFor(user.role)
    const current = allowed.find(s => s.id === route) ?? allowed[0]
    // SRS 4.6.2: a role that may not open a screen is told no, not silently redirected.
    const denied = SCREENS.find(s => s.id === route && !allowed.includes(s))
    const Screen = current.Component
    body = (
      <>
        <nav className="nav" aria-label="Screens">
          {allowed.map(s => (
            <a key={s.id} href={`#/${s.id}`} aria-current={s.id === current.id ? 'page' : undefined}>
              <span className="feature-id">{s.feature}</span>{s.label}
            </a>
          ))}
        </nav>
        <main>
          {denied && <p role="alert" className="notice error">Not allowed: {denied.label} is not available to your role ({denied.reqs.split(' ')[0]}).</p>}
          <Screen key={current.id} user={user} />
        </main>
      </>
    )
  }

  return (
    <div className="app">
      <header className="top">
        <h1>MakerLoan</h1>
        <span className="muted">Equipment loans for the university makerspace · Milestone 2 prototype</span>
      </header>
      <DemoBar user={user} />
      {body}
    </div>
  )
}
