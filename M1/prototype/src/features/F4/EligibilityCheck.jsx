// OWNER: Member 4. R11: shows the same safety decision F3 gets from canCheckout(item, user) at check-out.
import { useState } from 'react'
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { canCheckout, useDemoClock, useDemoStore } from '../../shared/store.js'
import { isBorrower } from './safetyRules.js'

export default function EligibilityCheck() {
  const { data } = useDemoStore()
  const { date: today } = useDemoClock()
  const borrowers = data.users.filter(isBorrower)
  const [borrowerId, setBorrowerId] = useState(borrowers[0]?.id ?? '')
  const [itemId, setItemId] = useState(data.items.find(item => item.requiresBriefing)?.id ?? '')

  const borrower = borrowers.find(user => user.id === borrowerId) ?? null
  const item = data.items.find(candidate => candidate.id === itemId) ?? null
  const result = canCheckout(item, borrower)

  return (
    <section className="f4-section" aria-labelledby="f4-check-title">
      <h3 id="f4-check-title">Check-out safety check <RequirementBadge id="R11" /></h3>
      <p className="f4-note">
        The desk (F3) calls this check before a loan. Items marked ⚠ need a briefing. The result follows the demo date ({today}).
      </p>
      <div className="f4-form">
        <label className="demo-field">
          Borrower
          <select value={borrowerId} onChange={event => setBorrowerId(event.target.value)}>
            {borrowers.map(user => <option key={user.id} value={user.id}>{user.name} ({user.role})</option>)}
          </select>
        </label>
        <label className="demo-field">
          Item
          <select value={itemId} onChange={event => setItemId(event.target.value)}>
            {data.items.map(candidate => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.requiresBriefing ? '⚠ ' : ''}{candidate.name} ({candidate.category})
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className={result.allowed ? 'f4-ok' : 'f4-denied'} role="status">
        {result.allowed ? 'Allowed: ' : 'Refused: '}{result.reason}
      </p>
    </section>
  )
}
