// OWNER: Member 4. R10: desk preview of the check-out safety gate. F3 receives the same decision from canCheckout.
import { useState } from 'react'
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { getActiveUser, useDemoClock, useDemoStore } from '../../shared/store.js'
import AccessDenied from './AccessDenied.jsx'
import CheckoutSafetyNotice from './CheckoutSafetyNotice.jsx'
import { canAccessRecords, isBorrower } from './safetyRules.js'

export default function EligibilityCheck() {
  const snapshot = useDemoStore()
  const { date: today } = useDemoClock()
  const viewer = getActiveUser(snapshot)
  const { items, users } = snapshot.data
  const borrowers = users.filter(isBorrower)

  const [pickedBorrowerId, setBorrowerId] = useState('')
  const [pickedItemId, setItemId] = useState('')

  // A removed or reset record falls back to the first option.
  const borrower = borrowers.find(user => user.id === pickedBorrowerId) ?? borrowers[0] ?? null
  const item = items.find(candidate => candidate.id === pickedItemId)
    ?? items.find(candidate => candidate.requiresBriefing) ?? items[0] ?? null

  return (
    <section className="f4-card" aria-labelledby="f4-check-title">
      <h3 id="f4-check-title">Desk: check-out safety check <RequirementBadge id="R10" /></h3>
      <p className="f4-note">
        Before every check-out (F3) the desk runs this check. Items marked ⚠ are safety-flagged and need a valid briefing
        (BR07) for their category on the demo date ({today}).
      </p>
      {!canAccessRecords(viewer) ? (
        <AccessDenied what="the desk safety check, because it reveals briefing records" viewer={viewer} />
      ) : (
        <>
          <div className="f4-form">
            <label className="demo-field">
              Borrower
              <select value={borrower?.id ?? ''} onChange={event => setBorrowerId(event.target.value)}>
                {borrowers.map(user => <option key={user.id} value={user.id}>{user.name} ({user.role})</option>)}
              </select>
            </label>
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
          <CheckoutSafetyNotice item={item} borrower={borrower} />
        </>
      )}
    </section>
  )
}
