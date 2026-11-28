// OWNER: Member 4. R11: the safety officer, or a person they authorize, records a briefing for a borrower and a safety-flagged category.
import { useState } from 'react'
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { getActiveUser, getDemoClock, getDemoState, updateDemoData, useDemoClock, useDemoStore } from '../../shared/store.js'
import { canRecordBriefings, createBriefing, getLastValidDay, getSafetyCategories, isBorrower, validateBriefingInput } from './safetyRules.js'

export default function RecordBriefingForm() {
  const snapshot = useDemoStore()
  const { date: today } = useDemoClock()
  const recorder = getActiveUser(snapshot)
  const borrowers = snapshot.data.users.filter(isBorrower)
  const safetyCategories = getSafetyCategories(snapshot.data.items)

  const [borrowerId, setBorrowerId] = useState('')
  const [category, setCategory] = useState('')
  const [pickedDate, setPickedDate] = useState('')
  const [errors, setErrors] = useState([])
  const [saved, setSaved] = useState('')

  if (!canRecordBriefings(recorder)) return null

  const briefedOn = pickedDate || today

  function submit(event) {
    event.preventDefault()
    // Validate against the latest store state, not the render snapshot.
    const current = getDemoState()
    const now = getDemoClock(current).date
    const borrower = current.data.users.find(user => user.id === borrowerId) ?? null
    const currentRecorder = getActiveUser(current)
    const problems = validateBriefingInput({
      recorder: currentRecorder, borrower, category, briefedOn, briefings: current.data.briefings, today: now,
      safetyCategories: getSafetyCategories(current.data.items),
    })
    setErrors(problems)
    setSaved('')
    if (problems.length > 0) return

    const briefing = createBriefing({ id: crypto.randomUUID(), borrower, category, briefedOn, recorder: currentRecorder })
    updateDemoData(({ briefings }) => ({ briefings: [...briefings, briefing] }))
    setSaved(`Recorded a ${category} briefing for ${borrower.name} on ${briefedOn}, valid through ${getLastValidDay(briefedOn)}.`)
    setBorrowerId('')
    setCategory('')
    setPickedDate('')
  }

  return (
    <section className="f4-card" aria-labelledby="f4-record-title">
      <h3 id="f4-record-title">Record a briefing <RequirementBadge id="R11" /></h3>
      <p className="f4-note">
        Recorded by {recorder.name}. The date cannot be in the future or so old that the briefing is already expired.
        A renewal is recorded as a new briefing.
      </p>
      {safetyCategories.length === 0 ? (
        <p className="f4-empty">No items are safety-flagged in the catalog (F1), so no briefing can be recorded.</p>
      ) : (
        <form className="f4-form" onSubmit={submit} noValidate>
          <label className="demo-field">
            Borrower
            <select value={borrowerId} onChange={event => setBorrowerId(event.target.value)}>
              <option value="">Choose a borrower</option>
              {borrowers.map(user => <option key={user.id} value={user.id}>{user.name} ({user.role})</option>)}
            </select>
          </label>
          <label className="demo-field">
            Equipment category
            <select value={category} onChange={event => setCategory(event.target.value)}>
              <option value="">Choose a category</option>
              {safetyCategories.map(name => <option key={name} value={name}>{name}</option>)}
            </select>
          </label>
          <label className="demo-field">
            Briefing date
            <input type="date" value={briefedOn} max={today} onChange={event => setPickedDate(event.target.value)} />
          </label>
          <button type="submit" className="demo-button">Record briefing</button>
        </form>
      )}
      {errors.length > 0 && (
        <ul className="f4-errors" role="alert">
          {errors.map(error => <li key={error}>{error}</li>)}
        </ul>
      )}
      {saved && <p className="f4-result f4-result-ok" role="status">{saved}</p>}
    </section>
  )
}
