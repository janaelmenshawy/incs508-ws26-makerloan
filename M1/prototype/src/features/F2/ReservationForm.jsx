// OWNER: Member 2. R05: Reservation Form for students and staff (Take-home items only).
import { useState } from 'react'
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { BR } from '../../shared/brRules.js'
import { addDays } from '../../shared/dates.js'
import { ROLES } from '../../shared/demoConfig.js'
import { getActiveUser, updateDemoData, useDemoClock, useDemoStore } from '../../shared/store.js'
import { applyIndividualReservation, getActiveReservationsForUser, validateIndividualReservation } from './f2Logic.js'

export default function ReservationForm({ preselectedItemId, preselectedDate, onDone }) {
  const { data } = useDemoStore()
  const clock = useDemoClock()
  const activeUser = getActiveUser()

  const [itemId, setItemId] = useState(preselectedItemId || '')
  const [pickupDate, setPickupDate] = useState(preselectedDate || addDays(clock.date, 1))
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const activeReservations = activeUser ? getActiveReservationsForUser(data.reservations, activeUser.id) : []
  const maxReservations = BR.BR03.maxActiveReservations
  const maxPickupDate = addDays(clock.date, BR.BR02.maxPickupLeadDays)

  const isEligibleRole = activeUser && (activeUser.role === ROLES.STUDENT || activeUser.role === ROLES.STAFF_BORROWER)
  const takeHomeItems = data.items.filter(i => i.loanType === BR.BR01.TAKE_HOME)

  function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    const validation = validateIndividualReservation({
      data,
      borrower: activeUser,
      itemId,
      pickupDate,
      demoDate: clock.date,
    })

    if (!validation.ok) {
      setError(validation.reason)
      return
    }

    try {
      let createdRes = null
      updateDemoData(draftData => {
        const result = applyIndividualReservation(draftData, validation, clock.date)
        createdRes = result.reservation
        return { reservations: result.reservations }
      })

      setSuccess(`Reservation ${createdRes?.id} successfully placed for ${validation.item.name}! Pickup date: ${pickupDate}.`)
      setItemId('')
      if (onDone) onDone()
    } catch (err) {
      setError(`Failed to save reservation: ${err.message}`)
    }
  }

  function handleCancelReservation(resId) {
    updateDemoData(draftData => {
      const reservations = draftData.reservations.map(r =>
        r.id === resId ? { ...r, status: 'Cancelled' } : r
      )
      return { reservations }
    })
    setSuccess(`Reservation ${resId} was cancelled.`)
  }

  return (
    <section className="f2-section" aria-labelledby="f2-reservation-title">
      <div className="f2-section-header">
        <h3 id="f2-reservation-title">
          Take-Home Reservation Form <RequirementBadge id="R05" />
        </h3>
        <p className="f2-note">
          Students and staff borrowers can reserve available Take-home items in advance. Pickup dates must be within
          the <strong>{BR.BR02.maxPickupLeadDays}-day window (BR02)</strong>, and each borrower may hold at most{' '}
          <strong>{maxReservations} active reservations (BR03)</strong>.
        </p>
      </div>

      {/* Role Notice */}
      {!isEligibleRole ? (
        <div className="f2-warning-banner" role="alert">
          <p>
            <strong>Role Restriction:</strong> Individual reservations are only available for <strong>Student</strong> and{' '}
            <strong>Staff borrower</strong> roles.
          </p>
          <p>
            Current active persona: <strong>{activeUser?.name ?? 'None'}</strong> (
            <em>{activeUser?.role ?? 'None'}</em>). Please use the Role Switcher at the top of the page to switch to a Student
            (e.g., Leila Hassan or Omar Nabil) or Staff borrower (Nadia Salem).
          </p>
        </div>
      ) : null}

      <div className="f2-reservation-layout">
        {/* Reservation Form */}
        <div className="f2-form-card">
          <h4>New Reservation</h4>

          {/* Active Reservations Counter Badge (BR03) */}
          <div className="f2-counter-container">
            <span className="f2-counter-label">Active Reservations Counter:</span>
            <div
              className={`f2-counter-badge ${
                activeReservations.length >= maxReservations ? 'f2-counter-full' : 'f2-counter-ok'
              }`}
            >
              <strong className="f2-counter-number">
                {activeReservations.length} of {maxReservations}
              </strong>
              <span className="f2-counter-sub">active reservations (BR03)</span>
            </div>
            {activeReservations.length >= maxReservations && (
              <span className="f2-badge-danger">Limit Reached</span>
            )}
          </div>

          {error && (
            <div className="f2-error-banner" role="alert">
              <strong>Error:</strong> {error}
            </div>
          )}

          {success && (
            <div className="f2-success-banner" role="status">
              <strong>Success:</strong> {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="f2-form">
            <div className="f2-field">
              <label htmlFor="f2-borrower-field">Borrower Account:</label>
              <input
                id="f2-borrower-field"
                type="text"
                className="f2-input f2-input-disabled"
                disabled
                value={`${activeUser?.name ?? 'No user'} (${activeUser?.role ?? 'None'}) [${activeUser?.id ?? ''}]`}
              />
            </div>

            <div className="f2-field">
              <label htmlFor="f2-item-select">
                Select Take-Home Item: <RequirementBadge id="R05" />
              </label>
              <select
                id="f2-item-select"
                className="f2-select"
                value={itemId}
                onChange={e => setItemId(e.target.value)}
                required
              >
                <option value="">-- Choose an item --</option>
                {takeHomeItems.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.id}) - {item.category} [{item.condition}]
                  </option>
                ))}
              </select>
              <small className="f2-hint">
                Note: Makerspace-only items (such as soldering stations) cannot be reserved for Take-home use (BR01).
              </small>
            </div>

            <div className="f2-field">
              <label htmlFor="f2-pickup-date">
                Pickup Date: <RequirementBadge id="R05" />
              </label>
              <input
                id="f2-pickup-date"
                type="date"
                className="f2-input-date"
                value={pickupDate}
                onChange={e => setPickupDate(e.target.value)}
                required
              />
              <small className="f2-hint">
                Reservation date is today ({clock.date}). Under <strong>BR02</strong>, pickup date must be on or between{' '}
                <strong>{clock.date}</strong> and <strong>{maxPickupDate}</strong> (at most {BR.BR02.maxPickupLeadDays} days ahead).
              </small>
            </div>

            <div className="f2-form-actions">
              <button
                type="submit"
                className="f2-btn f2-btn-primary"
                disabled={!isEligibleRole}
              >
                Confirm Reservation <RequirementBadge id="R05" />
              </button>
            </div>
          </form>
        </div>

        {/* Existing Reservations for Active User */}
        <div className="f2-user-reservations-card">
          <h4>
            Current Active Reservations for {activeUser?.name ?? 'User'} ({activeReservations.length} of {maxReservations})
          </h4>
          {activeReservations.length === 0 ? (
            <p className="f2-empty-message">No active reservations currently held by this borrower.</p>
          ) : (
            <ul className="f2-reservation-list">
              {activeReservations.map(res => {
                const item = data.items.find(i => i.id === res.itemId)
                return (
                  <li key={res.id} className="f2-reservation-item">
                    <div className="f2-res-info">
                      <strong>{res.id}</strong>: {item?.name ?? res.itemId} ({item?.category ?? 'Item'})
                      <div className="f2-res-sub">
                        <span>Reserved on: {res.reservedOn}</span>
                        <span>Pickup: <strong>{res.pickupDate}</strong></span>
                        <span className="f2-status-pill f2-status-active">{res.status}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="f2-btn f2-btn-sm f2-btn-outline"
                      onClick={() => handleCancelReservation(res.id)}
                    >
                      Cancel
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
