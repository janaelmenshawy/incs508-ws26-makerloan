// OWNER: Member 5. R13: uncollected reservations expire and the item becomes available again.
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { BR, getPickupDeadline } from '../../shared/brRules.js'
import { DEMO } from '../../shared/demoConfig.js'
import { useDemoClock, useDemoStore } from '../../shared/store.js'
import { describeReservation, getItemAvailability } from './f5Logic.js'

export default function ReservationList() {
  const { data } = useDemoStore()
  const { now } = useDemoClock()
  const reservations = [...data.reservations].sort((a, b) => a.pickupDate.localeCompare(b.pickupDate))

  function borrowerName(id) {
    return data.users.find(user => user.id === id)?.name ?? id
  }

  return (
    <section className="f5-section" aria-labelledby="f5-reservations-title">
      <h3 id="f5-reservations-title">Reservation list <RequirementBadge id="R13" /></h3>
      <p className="f5-note">
        A reservation that is not collected expires {BR.BR04.hoursAfterDeskOpening} hours after the desk opens
        ({DEMO.deskOpeningTime}) on the pickup day (BR04). Move the demo date to see it expire.
      </p>

      {reservations.length === 0 ? (
        <p className="f5-empty">There are no reservations yet. Reserve an item on the Availability &amp; reservations tab.</p>
      ) : (
        <div className="f5-table-wrap">
          <table className="f5-table">
            <thead>
              <tr>
                <th>Reservation</th>
                <th>Item</th>
                <th>Borrower</th>
                <th>Pickup date</th>
                <th>Pickup deadline</th>
                <th>Status</th>
                <th>Item availability</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map(reservation => {
                const availability = getItemAvailability(reservation.itemId, data)
                const statusClass = `f5-status f5-status-${reservation.status.toLowerCase()}`
                return (
                  <tr key={reservation.id}>
                    <td>{reservation.id}</td>
                    <td>{describeReservation(reservation, data.items)}</td>
                    <td>{borrowerName(reservation.borrowerId)}</td>
                    <td>{reservation.pickupDate}</td>
                    <td>{getPickupDeadline(reservation.pickupDate).replace('T', ' ')}</td>
                    <td><span className={statusClass}>{reservation.status}</span></td>
                    <td className={availability.available ? 'f5-good' : undefined}>{availability.label}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="f5-clock">Demo time now: {now.replace('T', ' ')}</p>
    </section>
  )
}