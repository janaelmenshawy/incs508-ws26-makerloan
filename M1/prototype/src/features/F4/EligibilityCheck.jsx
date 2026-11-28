// OWNER: Member 4. R11: shows the same safety decision F3 receives from canCheckout(item, user) at check-out.
import { useState } from 'react'
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { canCheckout, getActiveUser, useDemoClock, useDemoStore } from '../../shared/store.js'
import { isBorrower } from './safetyRules.js'

export default function EligibilityCheck() {
  const snapshot = useDemoStore()
  const { date: today } = useDemoClock()
  const viewer = getActiveUser(snapshot)
  const { items, users } = snapshot.data
  const borrowers = users.filter(isBorrower)
  const viewerIsBorrower = isBorrower(viewer)

  const [pickedBorrowerId, setBorrowerId] = useState('')
  const [pickedItemId, setItemId] = useState('')

  // Borrowers can only check themselves. A removed or reset record falls back to the first option.
  const borrower = viewerIsBorrower ? viewer : borrowers.find(user => user.id === pickedBorrowerId) ?? borrowers[0] ?? null
  const item = items.find(candidate => candidate.id === pickedItemId)
    ?? items.find(candidate => candidate.requiresBriefing) ?? items[0] ?? null
  const result = canCheckout(item, borrower)

  return (
    <section className="f4-card" aria-labelledby="f4-check-title">
      <h3 id="f4-check-title">{viewerIsBorrower ? 'Am I cleared to borrow?' : 'Check-out safety check'} <RequirementBadge id="R11" /></h3>
      <p className="f4-note">
        The desk runs this check before every loan (F3). Items marked ⚠ need a valid briefing for their category on the
        demo date ({today}).
      </p>
      <div className="f4-form">
        {viewerIsBorrower ? (
          <p className="f4-fixed-field"><span>Borrower</span>{viewer.name}</p>
        ) : (
          <label className="demo-field">
            Borrower
            <select value={borrower?.id ?? ''} onChange={event => setBorrowerId(event.target.value)}>
              {borrowers.map(user => <option key={user.id} value={user.id}>{user.name} ({user.role})</option>)}
            </select>
          </label>
        )}
        <label className="demo-field">
          Item
          <select value={item?.id ?? ''} onChange={event => setItemId(event.target.value)}>
            {items.map(candidate => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.requiresBriefing ? '⚠ ' : ''}{candidate.name} ({candidate.category})
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className={`f4-result ${result.allowed ? 'f4-result-ok' : 'f4-result-denied'}`} role="status" aria-live="polite">
        <strong>{result.allowed ? 'Allowed' : 'Refused'}</strong> {result.reason}
      </p>
    </section>
  )
}
