// OWNER: Member 4. R12: append-only briefing register. No edit or delete controls exist.
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { getActiveUser, useDemoClock, useDemoStore } from '../../shared/store.js'
import {
  BRIEFING_STATUS, canViewAllBriefings, canViewRegister, getBriefingStatus, getLastValidDay, getLatestBriefing,
  getSafetyCategories, isBorrower, isBriefingValid, visibleBriefings,
} from './safetyRules.js'

const statusClass = {
  [BRIEFING_STATUS.VALID]: 'f4-pill f4-pill-ok',
  [BRIEFING_STATUS.EXPIRED]: 'f4-pill f4-pill-denied',
  [BRIEFING_STATUS.SUPERSEDED]: 'f4-pill',
}

// Officer and manager overview: one cell per borrower and safety category.
function ClearanceMatrix({ users, briefings, categories, today }) {
  const borrowers = users.filter(isBorrower)
  if (categories.length === 0 || borrowers.length === 0) return null

  function cell(user, category) {
    const latest = getLatestBriefing(briefings, user.id, category)
    if (!latest) return <span className="f4-pill">None</span>
    if (isBriefingValid(latest, today)) return <span className="f4-pill f4-pill-ok">Until {getLastValidDay(latest.briefedOn)}</span>
    return <span className="f4-pill f4-pill-denied">Expired</span>
  }

  return (
    <div className="f4-table-wrap">
      <table className="f4-table">
        <caption>Clearance overview on {today}</caption>
        <thead>
          <tr><th scope="col">Borrower</th>{categories.map(category => <th scope="col" key={category}>{category}</th>)}</tr>
        </thead>
        <tbody>
          {borrowers.map(user => (
            <tr key={user.id}>
              <th scope="row">{user.name}</th>
              {categories.map(category => <td key={category}>{cell(user, category)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function BriefingRegister() {
  const snapshot = useDemoStore()
  const { date: today } = useDemoClock()
  const viewer = getActiveUser(snapshot)
  const { briefings, users, items } = snapshot.data
  const nameOf = id => users.find(user => user.id === id)?.name ?? id

  if (!canViewRegister(viewer)) {
    return (
      <section className="f4-card" aria-labelledby="f4-register-title">
        <h3 id="f4-register-title">Briefing register <RequirementBadge id="R12" /></h3>
        <p className="f4-result f4-result-denied">
          Access denied. The register is open to the safety officer, the manager and each borrower for their own briefings.
        </p>
      </section>
    )
  }

  const rows = [...visibleBriefings(briefings, viewer)]
    .sort((a, b) => b.briefedOn.localeCompare(a.briefedOn) || nameOf(a.userId).localeCompare(nameOf(b.userId)))

  return (
    <section className="f4-card" aria-labelledby="f4-register-title">
      <h3 id="f4-register-title">{canViewAllBriefings(viewer) ? 'Briefing register' : 'My briefings'} <RequirementBadge id="R12" /></h3>
      <p className="f4-note">
        Entries cannot be edited or deleted. Only the latest briefing per borrower and category counts; older ones are
        shown as Superseded.
      </p>
      {canViewAllBriefings(viewer) && (
        <ClearanceMatrix users={users} briefings={briefings} categories={getSafetyCategories(items)} today={today} />
      )}
      {rows.length === 0 ? (
        <p className="f4-empty">No briefings recorded{isBorrower(viewer) ? ' for you' : ''}.</p>
      ) : (
        <div className="f4-table-wrap">
          <table className="f4-table">
            <caption>Recorded briefings</caption>
            <thead>
              <tr>
                <th scope="col">Borrower</th>
                <th scope="col">Category</th>
                <th scope="col">Briefed on</th>
                <th scope="col">Valid through</th>
                <th scope="col">Status</th>
                <th scope="col">Recorded by</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(briefing => {
                const status = getBriefingStatus(briefing, briefings, today)
                return (
                  <tr key={briefing.id}>
                    <td>{nameOf(briefing.userId)}</td>
                    <td>{briefing.category}</td>
                    <td>{briefing.briefedOn}</td>
                    <td>{getLastValidDay(briefing.briefedOn)}</td>
                    <td><span className={statusClass[status]}>{status}</span></td>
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
