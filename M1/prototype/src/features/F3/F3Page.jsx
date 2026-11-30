// OWNER: Member 3. Build only inside this folder.
import { useState } from 'react'
import DeskCheckin from './DeskCheckin.jsx'
import DeskCheckout from './DeskCheckout.jsx'
import Login from './Login.jsx'

const screens = [
  { id: 'login', label: 'Login', Screen: Login },
  { id: 'checkout', label: 'Desk: Check-out', Screen: DeskCheckout },
  { id: 'checkin', label: 'Desk: Check-in', Screen: DeskCheckin },
]

export default function F3Page() {
  const [screen, setScreen] = useState('login')
  const { Screen } = screens.find(s => s.id === screen)
  return (
    <div>
      <h2>Sign-in and desk check-out / check-in</h2>
      <div role="tablist" aria-label="F3 screens">
        {screens.map(s => (
          <button key={s.id} type="button" role="tab" aria-selected={screen === s.id} onClick={() => setScreen(s.id)}>
            {s.label}
          </button>
        ))}
      </div>
      <Screen />
    </div>
  )
}
