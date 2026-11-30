// OWNER: Member 2. R04: Catalog / Availability View on a chosen date.
import { useState } from 'react'
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { isDateString } from '../../shared/dates.js'
import { getActiveUser, useDemoClock, useDemoStore } from '../../shared/store.js'
import { checkItemAvailability } from './f2Logic.js'

export default function AvailabilityView({ onSelectForReservation }) {
  const { data } = useDemoStore()
  const clock = useDemoClock()
  const activeUser = getActiveUser()
  const [selectedDate, setSelectedDate] = useState(clock.date)
  const [categoryFilter, setCategoryFilter] = useState('All')

  const categories = ['All', ...new Set(data.items.map(i => i.category))]

  const filteredItems = data.items.filter(item => {
    if (categoryFilter !== 'All' && item.category !== categoryFilter) return false
    return true
  })

  return (
    <section className="f2-section" aria-labelledby="f2-availability-title">
      <div className="f2-section-header">
        <h3 id="f2-availability-title">
          Equipment Catalog &amp; Availability View <RequirementBadge id="R04" />
        </h3>
        <p className="f2-note">
          Check whether any equipment item is available on a chosen date. An item is Available only if its
          condition is <strong>Good</strong> and there is no loan or reservation overlapping the chosen date.
        </p>
      </div>

      <div className="f2-controls-bar">
        <label className="f2-control-label">
          <span>Target Date:</span>
          <input
            type="date"
            className="f2-input-date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
          />
        </label>
        {selectedDate !== clock.date && (
          <button
            type="button"
            className="f2-btn f2-btn-outline"
            onClick={() => setSelectedDate(clock.date)}
          >
            Reset to Demo Date ({clock.date})
          </button>
        )}

        <label className="f2-control-label" style={{ marginLeft: 'auto' }}>
          <span>Category:</span>
          <select
            className="f2-select"
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </label>
      </div>

      {!isDateString(selectedDate) ? (
        <p className="f2-error-banner">Please select a valid date to check equipment availability.</p>
      ) : (
        <div className="f2-table-wrap">
          <table className="f2-table">
            <thead>
              <tr>
                <th>Item ID</th>
                <th>Item Name</th>
                <th>Category</th>
                <th>Loan Type</th>
                <th>Condition</th>
                <th>Safety Flag</th>
                <th>Availability on {selectedDate} <RequirementBadge id="R04" /></th>
                <th>Reason / Details</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map(item => {
                const result = checkItemAvailability(item, selectedDate, data)
                const isAvailable = result.available

                return (
                  <tr key={item.id} className={isAvailable ? 'f2-row-available' : 'f2-row-unavailable'}>
                    <td className="f2-cell-id">{item.id}</td>
                    <td className="f2-cell-name">
                      <strong>{item.name}</strong>
                    </td>
                    <td>{item.category}</td>
                    <td>
                      <span className={`f2-pill f2-pill-type ${item.loanType === 'Take-home' ? 'f2-pill-takehome' : 'f2-pill-makerspace'}`}>
                        {item.loanType}
                      </span>
                    </td>
                    <td>
                      <span className={`f2-pill f2-pill-condition f2-cond-${item.condition.toLowerCase()}`}>
                        {item.condition}
                      </span>
                    </td>
                    <td>{item.requiresBriefing ? <span className="f2-badge-safety">Required</span> : 'None'}</td>
                    <td>
                      {isAvailable ? (
                        <span className="f2-status-pill f2-status-available">Available</span>
                      ) : (
                        <span className="f2-status-pill f2-status-unavailable">Unavailable</span>
                      )}
                    </td>
                    <td className="f2-cell-reason">
                      <span className={isAvailable ? 'f2-reason-ok' : 'f2-reason-alert'}>
                        {result.reason}
                      </span>
                    </td>
                    <td>
                      {item.loanType === 'Take-home' && isAvailable ? (
                        <button
                          type="button"
                          className="f2-btn f2-btn-sm f2-btn-primary"
                          onClick={() => onSelectForReservation && onSelectForReservation(item.id, selectedDate)}
                          title="Reserve this Take-home item"
                        >
                          Reserve
                        </button>
                      ) : item.loanType !== 'Take-home' ? (
                        <span className="f2-muted-text">Makerspace-only</span>
                      ) : (
                        <span className="f2-muted-text">Unavailable</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="f2-footer-info">
        <span>Current Active User: <strong>{activeUser?.name ?? 'None'}</strong> ({activeUser?.role ?? 'None'})</span>
        <span>Current Demo Date: <strong>{clock.date}</strong></span>
      </div>
    </section>
  )
}
