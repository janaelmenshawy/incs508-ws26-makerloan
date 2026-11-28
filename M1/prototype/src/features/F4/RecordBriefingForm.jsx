// OWNER: Member 4. R10: the safety officer records a briefing for a borrower and a safety-flagged category.
import { useState } from 'react'
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { getActiveUser, updateDemoData, useDemoClock, useDemoStore } from '../../shared/store.js'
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
      <section className="f4-section" aria-labelledby="f4-record-title">
        <h3 id="f4-record-title">Record a briefing <RequirementBadge id="R10" /></h3>
        <p className="f4-denied">Only the safety officer can record briefings. Switch the role to Safety officer.</p>
      </section>
    )
  }

  const date = briefedOn || today

  function submit(event) {
    event.preventDefault()
    const borrower = borrowers.find(user => user.id === borrowerId)
    const problems = validateBriefingInput({ recorder, borrower, category, briefedOn: date, safetyCategories, today })
    setErrors(problems)
    setSaved('')
    if (problems.length > 0) return

    const briefing = { id: crypto.randomUUID(), userId: borrower.id, category, briefedOn: date, recordedById: recorder.id }
    updateDemoData(({ briefings }) => ({ briefings: [...briefings, briefing] }))
    setSaved(`Recorded a ${category} briefing for ${borrower.name} on ${date}.`)
    setBorrowerId('')
    setCategory('')
    setBriefedOn('')
  }

  return (
    <section className="f4-section" aria-labelledby="f4-record-title">
      <h3 id="f4-record-title">Record a briefing <RequirementBadge id="R10" /></h3>
      <p className="f4-note">
        Recorded by {recorder.name}. The date cannot be later than today ({today}). A renewal is a new briefing (R12).
      </p>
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
          <input type="date" value={date} max={today} onChange={event => setBriefedOn(event.target.value)} />
        </label>
        <button type="submit" className="demo-button">Record briefing</button>
      </form>
      {errors.length > 0 && (
        <ul className="f4-errors" role="alert">
          {errors.map(error => <li key={error}>{error}</li>)}
        </ul>
      )}
      {saved && <p className="f4-ok" role="status">{saved}</p>}
    </section>
  )
}
