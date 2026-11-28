// OWNER: Member 5. Build only inside this folder.
import { useState } from 'react'
import './F5.css'
import ManagerReport from './ManagerReport.jsx'
import OverdueReminders from './OverdueReminders.jsx'
import ReservationList from './ReservationList.jsx'
import useReservationExpiry from './useReservationExpiry.js'

const screens = [
  { id: 'reservations', label: 'Reservation list', Screen: ReservationList },
  { id: 'reminders', label: 'Overdue and reminders', Screen: OverdueReminders },
  { id: 'report', label: 'Manager report', Screen: ManagerReport },
]

export default function F5Page() {
  const [screenId, setScreenId] = useState('reservations')
  const { Screen } = screens.find(screen => screen.id === screenId)
  useReservationExpiry()

  return (
    <div className="f5-page">
      <nav className="f5-subnav" aria-label="F5 screens">
        {screens.map(({ id, label }) => (
          <button key={id} type="button" aria-current={screenId === id ? 'page' : undefined} onClick={() => setScreenId(id)}>
            {label}
          </button>
        ))}
      </nav>
      <Screen />
    </div>
  )
}