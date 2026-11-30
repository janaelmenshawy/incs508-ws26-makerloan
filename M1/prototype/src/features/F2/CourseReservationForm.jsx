// OWNER: Member 2. R06: Lecturer Course Reservation form with category, quantity and date range, with errors for each limit in BR05.
import { useState } from 'react'
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { BR } from '../../shared/brRules.js'
import { addCalendarMonths, addDays } from '../../shared/dates.js'
import { RESERVATION_TYPES, ROLES } from '../../shared/demoConfig.js'
import { getActiveUser, updateDemoData, useDemoClock, useDemoStore } from '../../shared/store.js'
import { applyCourseReservation, daysBetween, validateCourseReservation } from './f2Logic.js'

export default function CourseReservationForm() {
  const { data } = useDemoStore()
  const clock = useDemoClock()
  const activeUser = getActiveUser()

  const [category, setCategory] = useState('')
  const [quantity, setQuantity] = useState(5)
  const [startDate, setStartDate] = useState(addDays(clock.date, 7))
  const [endDate, setEndDate] = useState(addDays(clock.date, 21))
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const isLecturer = activeUser && activeUser.role === ROLES.LECTURER
  const categories = [...new Set(data.items.map(i => i.category))].sort()

  const maxLeadDate = addCalendarMonths(clock.date, BR.BR05.maxLeadMonths)
  const maxUnits = BR.BR05.maxUnits
  const maxDurationWeeks = BR.BR05.maxDurationWeeks
  const maxDurationDays = maxDurationWeeks * 7

  // Computed helper for UI feedback
  const computedDuration = startDate && endDate ? daysBetween(startDate, endDate) : 0

  function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    const validation = validateCourseReservation({
      data,
      lecturer: activeUser,
      category,
      quantity,
      startDate,
      endDate,
      demoDate: clock.date,
    })

    if (!validation.ok) {
      setError(validation.reason)
      return
    }

    try {
      let created = null
      updateDemoData(draftData => {
        const result = applyCourseReservation(draftData, validation, clock.date)
        created = result.reservation
        return { reservations: result.reservations }
      })

      setSuccess(
        `Course reservation ${created?.id} created successfully! ${validation.quantity} units of ${validation.category} reserved for period ${validation.startDate} to ${validation.endDate}.`
      )
      setError(null)
    } catch (err) {
      setError(`Failed to save course reservation: ${err.message}`)
    }
  }

  // Filter course reservations in store
  const courseReservations = data.reservations.filter(
    r => r.type === RESERVATION_TYPES.COURSE
  )

  return (
    <section className="f2-section" aria-labelledby="f2-course-res-title">
      <div className="f2-section-header">
        <h3 id="f2-course-res-title">
          Lecturer Course Reservation <RequirementBadge id="R06" />
        </h3>
        <p className="f2-note">
          Lecturers can place block reservations for an equipment category to support scheduled teaching and lab courses.
          All four constraints of <strong>Business Rule BR05</strong> are strictly enforced.
        </p>
      </div>

      {/* Role Notice */}
      {!isLecturer ? (
        <div className="f2-warning-banner" role="alert">
          <p>
            <strong>Lecturer Role Required:</strong> Course reservations can only be submitted by a <strong>Lecturer</strong>.
          </p>
          <p>
            Current persona: <strong>{activeUser?.name ?? 'None'}</strong> (<em>{activeUser?.role ?? 'None'}</em>).
            To test this form, use the Role Switcher at the top of the page to switch to <strong>Prof. Hoffmann (Lecturer)</strong>.
          </p>
        </div>
      ) : null}

      <div className="f2-reservation-layout">
        {/* Form Card */}
        <div className="f2-form-card">
          <h4>New Course Reservation Form</h4>

          {/* BR05 Limits Explanatory Panel */}
          <div className="f2-br05-rules-box">
            <div className="f2-br05-title">
              <strong>Business Rule BR05 Limits Enforced:</strong>
            </div>
            <ul className="f2-br05-list">
              <li>
                <strong>Single Category:</strong> A reservation covers exactly one category (BR05).
              </li>
              <li>
                <strong>Quantity Limit:</strong> Maximum <strong>{maxUnits} units</strong> per reservation (BR05).
              </li>
              <li>
                <strong>Duration Limit:</strong> Maximum <strong>{maxDurationWeeks} weeks ({maxDurationDays} days)</strong> duration (BR05).
              </li>
              <li>
                <strong>Advance Notice Limit:</strong> Made at most <strong>{BR.BR05.maxLeadMonths} months ahead</strong> (max start date: {maxLeadDate}) (BR05).
              </li>
            </ul>
          </div>

          {error && (
            <div className="f2-error-banner" role="alert">
              <strong>BR05 Validation Error:</strong> {error}
            </div>
          )}

          {success && (
            <div className="f2-success-banner" role="status">
              <strong>Success:</strong> {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="f2-form">
            <div className="f2-field">
              <label htmlFor="f2-lecturer-name">Lecturer / Instructor:</label>
              <input
                id="f2-lecturer-name"
                type="text"
                className="f2-input f2-input-disabled"
                disabled
                value={`${activeUser?.name ?? 'No user'} (${activeUser?.role ?? 'None'})`}
              />
            </div>

            <div className="f2-field">
              <label htmlFor="f2-course-category">
                Equipment Category: <RequirementBadge id="R06" />
              </label>
              <select
                id="f2-course-category"
                className="f2-select"
                value={category}
                onChange={e => setCategory(e.target.value)}
                required
              >
                <option value="">-- Select One Category (BR05) --</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <small className="f2-hint">Rule: Must select exactly one category (BR05).</small>
            </div>

            <div className="f2-field">
              <label htmlFor="f2-course-quantity">
                Quantity (Units): <RequirementBadge id="R06" />
              </label>
              <input
                id="f2-course-quantity"
                type="number"
                min="1"
                className="f2-input"
                value={quantity}
                onChange={e => setQuantity(e.target.value)}
                required
              />
              <small className="f2-hint">
                Rule: Maximum <strong>{maxUnits} units</strong> allowed (BR05). Values &gt; {maxUnits} will be rejected.
              </small>
            </div>

            <div className="f2-grid-two">
              <div className="f2-field">
                <label htmlFor="f2-course-start">
                  Start Date: <RequirementBadge id="R06" />
                </label>
                <input
                  id="f2-course-start"
                  type="date"
                  className="f2-input-date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  required
                />
                <small className="f2-hint">
                  Cannot be in the past or more than 3 months ahead ({maxLeadDate}) (BR05).
                </small>
              </div>

              <div className="f2-field">
                <label htmlFor="f2-course-end">
                  End Date: <RequirementBadge id="R06" />
                </label>
                <input
                  id="f2-course-end"
                  type="date"
                  className="f2-input-date"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  required
                />
                <small className="f2-hint">
                  Duration: {computedDuration >= 0 ? `${computedDuration} days` : 'Invalid'} (Max 28 days / 4 weeks per BR05).
                </small>
              </div>
            </div>

            <div className="f2-form-actions">
              <button
                type="submit"
                className="f2-btn f2-btn-primary"
                disabled={!isLecturer}
              >
                Submit Course Reservation <RequirementBadge id="R06" />
              </button>
            </div>
          </form>
        </div>

        {/* Existing Course Reservations List */}
        <div className="f2-user-reservations-card">
          <h4>Active Course Reservations ({courseReservations.length})</h4>
          {courseReservations.length === 0 ? (
            <p className="f2-empty-message">No course reservations currently recorded.</p>
          ) : (
            <ul className="f2-reservation-list">
              {courseReservations.map(res => (
                <li key={res.id} className="f2-reservation-item">
                  <div className="f2-res-info">
                    <strong>{res.id}</strong>: {res.quantity}x units of <strong>{res.category}</strong>
                    <div className="f2-res-sub">
                      <span>Lecturer: {data.users.find(u => u.id === res.borrowerId)?.name ?? res.borrowerId}</span>
                      <span>Period: <strong>{res.startDate}</strong> to <strong>{res.endDate}</strong> ({daysBetween(res.startDate, res.endDate)} days)</span>
                      <span className="f2-status-pill f2-status-active">{res.status}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
