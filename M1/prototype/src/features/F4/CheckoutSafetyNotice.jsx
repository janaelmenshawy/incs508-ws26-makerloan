// OWNER: Member 4. R10: the check-out safety decision shown to the desk assistant.
// F3 can render this in Desk: Check-out: <CheckoutSafetyNotice item={item} borrower={borrower} />
// It calls canCheckout(item, user) from store.js, the same function F3 must call before completing a check-out.
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { canCheckout } from '../../shared/store.js'

export default function CheckoutSafetyNotice({ item, borrower }) {
  const result = canCheckout(item, borrower)
  return (
    <p className={`f4-result ${result.allowed ? 'f4-result-ok' : 'f4-result-denied'}`} role="status" aria-live="polite">
      <strong>{result.allowed ? 'Safety check passed' : 'Check-out refused'}</strong> {result.reason} <RequirementBadge id="R10" />
    </p>
  )
}
