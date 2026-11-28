// OWNER: Member 4. R12: briefing records, filtered by who is looking.
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { getActiveUser, useDemoClock, useDemoStore } from '../../shared/store.js'
import { getBriefingStatus, getLastValidDay, getRegisterScope } from './safetyRules.js'

export default function BriefingRegister() {
  const snapshot = useDemoStore()
  const { date: today } = useDemoClock()
  const viewer = getActiveUser(snapshot)
  const { briefings, users } = snapshot.data
  const scope = getRegisterScope(viewer)
  const nameOf = id => users.find(user => user.id === id)?.name ?? id

  if (scope === 'none') {
    return (
      <section className="f4-panel">
        <h3>Briefing register <RequirementBadge id="R12" /></h3>
        <p className="f4-muted">Briefing records are visible to the safety officer, the manager, and each borrower for their own records.</p>
      </section>
    )
  }

  const rows = briefings
    .filter(briefing => scope === 'all' || briefing.userId === viewer.id)
    .toSorted((a, b) => b.briefedOn.localeCompare(a.briefedOn))

  return (
    <section className="f4-panel">
      <h3>{scope === 'all' ? 'Briefing register' : 'My briefings'} <RequirementBadge id="R12" /></h3>
      {rows.length === 0 ? (
        <p className="f4-muted">No briefings on record.</p>
      ) : (
        <div className="f4-table-wrap">
          <table className="f4-table">
            <thead>
              <tr>
                {scope === 'all' && <th scope="col">Borrower</th>}
                <th scope="col">Category</th>
                <th scope="col">Briefed on</th>
                <th scope="col">Valid through</th>
                <th scope="col">Status</th>
                {scope === 'all' && <th scope="col">Recorded by</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map(briefing => {
                const status = getBriefingStatus(briefing, briefings, today)
                return (
                  <tr key={briefing.id}>
                    {scope === 'all' && <td>{nameOf(briefing.userId)}</td>}
                    <td>{briefing.category}</td>
                    <td>{briefing.briefedOn}</td>
                    <td>{getLastValidDay(briefing.briefedOn)}</td>
                    <td><span className={`f4-status f4-status-${status.toLowerCase()}`}>{status}</span></td>
                    {scope === 'all' && <td>{nameOf(briefing.recordedById)}</td>}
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
