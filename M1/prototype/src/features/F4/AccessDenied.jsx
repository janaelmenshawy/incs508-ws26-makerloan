// OWNER: Member 4. R12: shown instead of briefing records or loan histories to roles without access.
import { RECORD_ACCESS_ROLES } from './safetyRules.js'

export default function AccessDenied({ what, viewer }) {
  return (
    <p className="f4-result f4-result-denied" role="alert">
      <strong>Access denied.</strong> {viewer ? `The ${viewer.role} role` : 'A signed-out user'} cannot open {what}. Only the{' '}
      {RECORD_ACCESS_ROLES.join(', ').replace(/, ([^,]*)$/, ' and $1').toLowerCase()} can.
    </p>
  )
}
