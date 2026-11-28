// OWNER: Member 4. R12: read-only, append-only briefing register. Borrowers see only their own rows.
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { getActiveUser, useDemoClock, useDemoStore } from '../../shared/store.js'
import { canViewAllBriefings, getLastValidDay, getLatestBriefing, isBorrower, isBriefingValid } from './safetyRules.js'

function statusOf(briefing, briefings, today) {
  const latest = getLatestBriefing(briefings, briefing.userId, briefing.category)
  if (latest?.id !== briefing.id) return { label: 'Superseded', className: 'f4-status' }
  if (isBriefingValid(briefing, today)) return { label: 'Valid', className: 'f4-status f4-status-valid' }
  return { label: 'Expired', className: 'f4-status f4-status-expired' }
}

export default function BriefingRegister() {
  const snapshot = useDemoStore()
  const { date: today } = useDemoClock()
  const viewer = getActiveUser(snapshot)
  const { briefings, users } = snapshot.data
  const nameOf = id => users.find(user => user.id === id)?.name ?? id

  let rows = []
  if (canViewAllBriefings(viewer)) rows = briefings
  else if (isBorrower(viewer)) rows = briefings.filter(briefing => briefing.userId === viewer.id)

  rows = [...rows].sort((a, b) => b.briefedOn.localeCompare(a.briefedOn) || nameOf(a.userId).localeCompare(nameOf(b.userId)))

  return (
    <section className="f4-section" aria-labelledby="f4-register-title">
      <h3 id="f4-register-title">Briefing register <RequirementBadge id="R12" /></h3>
      <p className="f4-note">
        Briefings cannot be edited or deleted. A briefing is valid until the day before its 12-month anniversary, and
        only the latest one per category counts (BR07). Today is {today}.
      </p>
      {!canViewAllBriefings(viewer) && !isBorrower(viewer) ? (
        <p className="f4-denied">Access denied. The register is visible to the safety officer, the manager and each borrower for their own briefings.</p>
      ) : rows.length === 0 ? (
        <p className="f4-empty">No briefings recorded{isBorrower(viewer) ? ' for you' : ''}.</p>
      ) : (
        <div className="f4-table-wrap">
          <table className="f4-table">
            <thead>
              <tr>
                <th>Borrower</th>
                <th>Category</th>
                <th>Briefed on</th>
                <th>Valid through</th>
                <th>Status</th>
                <th>Recorded by</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(briefing => {
                const status = statusOf(briefing, briefings, today)
                return (
                  <tr key={briefing.id}>
                    <td>{nameOf(briefing.userId)}</td>
                    <td>{briefing.category}</td>
                    <td>{briefing.briefedOn}</td>
                    <td>{getLastValidDay(briefing.briefedOn)}</td>
                    <td><span className={status.className}>{status.label}</span></td>
                    <td>{nameOf(briefing.recordedById)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
