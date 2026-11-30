// OWNER: Member 2. Build only inside this folder.
// Availability and Reservations (R04, R05, R06).
import { useState } from 'react'
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import AvailabilityView from './AvailabilityView.jsx'
import CourseReservationForm from './CourseReservationForm.jsx'
import './F2.css'
import ReservationForm from './ReservationForm.jsx'

const TABS = [
  { id: 'availability', label: 'Catalog / Availability', badgeId: 'R04' },
  { id: 'reservation', label: 'Take-home Reservation', badgeId: 'R05' },
  { id: 'course', label: 'Lecturer Course Reservation', badgeId: 'R06' },
]

export default function F2Page() {
  const [activeTab, setActiveTab] = useState('availability')
  const [preselectedItem, setPreselectedItem] = useState(null)
  const [preselectedDate, setPreselectedDate] = useState(null)

  function handleSelectForReservation(itemId, date) {
    setPreselectedItem(itemId)
    setPreselectedDate(date)
    setActiveTab('reservation')
  }

  return (
    <div className="f2-container">
      <nav className="f2-subnav" aria-label="F2 feature navigation">
        {TABS.map(tab => (
          <button
            key={tab.id}
            type="button"
            aria-current={activeTab === tab.id ? 'page' : undefined}
            className={activeTab === tab.id ? 'active' : ''}
            onClick={() => setActiveTab(tab.id)}
          >
            <span>{tab.label}</span>
            <RequirementBadge id={tab.badgeId} />
          </button>
        ))}
      </nav>

      {activeTab === 'availability' && (
        <AvailabilityView onSelectForReservation={handleSelectForReservation} />
      )}

      {activeTab === 'reservation' && (
        <ReservationForm
          preselectedItemId={preselectedItem}
          preselectedDate={preselectedDate}
          onDone={() => {
            setPreselectedItem(null)
            setPreselectedDate(null)
          }}
        />
      )}

      {activeTab === 'course' && <CourseReservationForm />}
    </div>
  )
}
