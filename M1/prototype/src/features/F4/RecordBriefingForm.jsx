// OWNER: Member 4. R10: the safety officer records a completed briefing.
import { useState } from 'react'
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { getActiveUser, getDemoClock, getDemoState, updateDemoData, useDemoClock, useDemoStore } from '../../shared/store.js'
import { canRecordBriefings, getSafetyCategories, isBorrower, validateBriefingInput } from './safetyRules.js'

export default function RecordBriefingForm() {
  const snapshot = useDemoStore()
  const { date: today } = useDemoClock()
  const recorder = getActiveUser(snapshot)
  const borrowers = snapshot.data.users.filter(isBorrower)
  const safetyCategories = getSafetyCategories(snapshot.data.items)

  const [borrowerId, setBorrowerId] = useState('')
  const [category, setCategory] = useState('')
  const [briefedOn, setBriefedOn] = useState('')
  const [errors, setErrors] = useState([])
  const [saved, setSaved] = useState('')

  if (!canRecordBriefings(recorder)) {
    return (
      <section className="f4-panel">
        <h3>Record a briefing <RequirementBadge id="R10" /></h3>
        <p className="f4-muted">Only the safety officer can record briefings. Switch the role to Safety officer to try it.</p>
      </section>
    )
  }

  function submit(event) {
    event.preventDefault()
    // Read the latest state at submit time so a role or clock change in between is respected.
    const state = getDemoState()
    const now = getDemoClock().date
    const currentRecorder = getActiveUser(state)
    const borrower = state.data.users.find(user => user.id === borrowerId)
    const date = briefedOn || now
    const problems = validateBriefingInput({
      recorder: currentRecorder,
      borrower,
      category,
      briefedOn: date,
      safetyCategories: getSafetyCategories(state.data.items),
      today: now,
    })
    setErrors(problems)
    setSaved('')
    if (problems.length > 0) return

    const record = { id: crypto.randomUUID(), userId: borrower.id, category, briefedOn: date, recordedById: currentRecorder.id }
    updateDemoData(({ briefings }) => ({ briefings: [...briefings, record] }))
    setSaved(`Saved: ${borrower.name}, ${category}, ${date}.`)
    setBorrowerId('')
    setCategory('')
    setBriefedOn('')
  }

  return (
    <section className="f4-panel">
      <h3>Record a briefing <RequirementBadge id="R10" /></h3>
      <form className="f4-form" onSubmit={submit} noValidate>
        <div className="demo-field">
          <label htmlFor="f4-borrower">Borrower</label>
          <select id="f4-borrower" value={borrowerId} onChange={event => setBorrowerId(event.target.value)}>
            <option value="">Choose a borrower</option>
            {borrowers.map(user => <option key={user.id} value={user.id}>{user.name} ({user.role})</option>)}
          </select>
        </div>
        <div className="demo-field">
          <label htmlFor="f4-category">Equipment category</label>
          <select id="f4-category" value={category} onChange={event => setCategory(event.target.value)}>
            <option value="">Choose a category</option>
            {safetyCategories.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
        <div className="demo-field">
          <label htmlFor="f4-date">Briefing date</label>
          <input id="f4-date" type="date" value={briefedOn} max={today} onChange={event => setBriefedOn(event.target.value)} />
        </div>
        <button type="submit" className="demo-button">Save briefing</button>
      </form>
      <p className="f4-muted">Leave the date empty to use today ({today}). Categories come from items flagged in the catalog (F1).</p>
      {errors.length > 0 && (
        <ul className="f4-errors" role="alert">
          {errors.map(error => <li key={error}>{error}</li>)}
        </ul>
      )}
      {saved && <p className="f4-ok" role="status">{saved}</p>}
    </section>
  )
}
