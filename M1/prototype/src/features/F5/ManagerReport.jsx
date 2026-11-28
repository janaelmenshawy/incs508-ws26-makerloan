// OWNER: Member 5. R15: manager report for a chosen date range.
import { useState } from 'react'
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { addDays } from '../../shared/dates.js'
import { ROLES } from '../../shared/demoConfig.js'
import { getActiveUser, useDemoClock, useDemoStore } from '../../shared/store.js'
import { buildReport } from './f5Logic.js'

export default function ManagerReport() {
  const snapshot = useDemoStore()
  const { date: today } = useDemoClock()
  const user = getActiveUser(snapshot)
  const [start, setStart] = useState(() => addDays(today, -30))
  const [end, setEnd] = useState(today)

  if (user?.role !== ROLES.MANAGER) {
    return (
      <section className="f5-section" aria-labelledby="f5-report-title">
        <h3 id="f5-report-title">Manager report <RequirementBadge id="R15" /></h3>
        <p className="f5-denied" role="alert">
          Access denied. Only the Manager can open reports. Switch the role to Manager in the bar above.
        </p>
      </section>
    )
  }

  const rangeInvalid = !start || !end || start > end
  const report = rangeInvalid ? null : buildReport(snapshot.data, start, end, today)

  return (
    <section className="f5-section" aria-labelledby="f5-report-title">
      <h3 id="f5-report-title">Manager report <RequirementBadge id="R15" /></h3>
      <div className="f5-range">
        <label className="demo-field">
          From
          <input type="date" value={start} max="9999-12-31" onChange={event => setStart(event.target.value)} />
        </label>
        <label className="demo-field">
          To
          <input type="date" value={end} max="9999-12-31" onChange={event => setEnd(event.target.value)} />
        </label>
      </div>
      <p className="f5-note">Loans are counted by check-out date. A loan is an overdue return if it came back after its due date or is still out past it.</p>

      {rangeInvalid ? (
        <p className="f5-denied" role="alert">Choose a start date that is on or before the end date.</p>
      ) : (
        <>
          <div className="f5-summary">
            <div><strong>{report.totalLoans}</strong><span>loans in range</span></div>
            <div><strong>{report.overdueCount}</strong><span>overdue returns</span></div>
            <div><strong>{report.problemItems.length}</strong><span>damaged or missing items</span></div>
          </div>

          <h4>Loans per category</h4>
          {report.perCategory.length === 0 ? (
            <p className="f5-empty">No loans were checked out between {start} and {end}. Try a wider date range.</p>
          ) : (
            <div className="f5-table-wrap">
              <table className="f5-table">
                <thead><tr><th>Category</th><th>Loans</th></tr></thead>
                <tbody>
                  {report.perCategory.map(row => (
                    <tr key={row.category}><td>{row.category}</td><td>{row.loans}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <h4>Damaged or missing items</h4>
          {report.problemItems.length === 0 ? (
            <p className="f5-empty">Every item is in Good condition.</p>
          ) : (
            <div className="f5-table-wrap">
              <table className="f5-table">
                <thead><tr><th>Item</th><th>Category</th><th>Condition</th><th>Note</th></tr></thead>
                <tbody>
                  {report.problemItems.map(item => (
                    <tr key={item.id}>
                      <td>{item.name} ({item.id})</td>
                      <td>{item.category}</td>
                      <td><span className="f5-status f5-status-overdue">{item.condition}</span></td>
                      <td>{item.notes || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  )
}