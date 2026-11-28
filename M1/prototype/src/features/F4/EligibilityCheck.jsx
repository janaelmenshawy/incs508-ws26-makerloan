// OWNER: Member 4. R11: the same safety check F3 runs at check-out, available before the borrower reaches the desk.
import { useState } from 'react'
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { canCheckout, getActiveUser, useDemoClock, useDemoStore } from '../../shared/store.js'
import { canCheckAnyBorrower, isBorrower } from './safetyRules.js'

export default function EligibilityCheck() {
  const snapshot = useDemoStore()
  useDemoClock() // re-render when the demo date changes
  const viewer = getActiveUser(snapshot)
  const { items, users } = snapshot.data
  const deskView = canCheckAnyBorrower(viewer)

  const [pickedBorrowerId, setBorrowerId] = useState('')
  const [itemId, setItemId] = useState('')

  if (!deskView && !isBorrower(viewer)) {
    return (
      <section className="f4-panel">
        <h3>Check-out safety check <RequirementBadge id="R11" /></h3>
        <p className="f4-muted">This role cannot run the check.</p>
      </section>
    )
  }

  const borrowers = deskView ? users.filter(isBorrower) : [viewer]
  const borrowerId = deskView ? pickedBorrowerId : viewer.id
  const borrower = users.find(user => user.id === borrowerId)
  const item = items.find(candidate => candidate.id === itemId)
  const result = borrower && item ? canCheckout(item, borrower) : null

  return (
    <section className="f4-panel">
      <h3>Check-out safety check <RequirementBadge id="R11" /></h3>
      <div className="f4-form">
        <div className="demo-field">
          <label htmlFor="f4-check-borrower">Borrower</label>
          <select id="f4-check-borrower" value={borrowerId} disabled={!deskView} onChange={event => setBorrowerId(event.target.value)}>
            {deskView && <option value="">Choose a borrower</option>}
            {borrowers.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
          </select>
        </div>
        <div className="demo-field">
          <label htmlFor="f4-check-item">Item</label>
          <select id="f4-check-item" value={itemId} onChange={event => setItemId(event.target.value)}>
            <option value="">Choose an item</option>
            {items.map(candidate => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.id} {candidate.name}{candidate.requiresBriefing ? ' (briefing needed)' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>
      {result && (
        <p className={result.allowed ? 'f4-ok' : 'f4-refused'} role="status">
          <strong>{result.allowed ? 'Allowed.' : 'Refused.'}</strong> {result.reason}
        </p>
      )}
      <p className="f4-muted">This covers the safety rule only. Loan limits and availability are checked at the desk (F3).</p>
    </section>
  )
}
