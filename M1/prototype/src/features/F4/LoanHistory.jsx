// OWNER: Member 4. R12: read-only loan histories, open only to the desk assistant, the safety officer and the manager.
// Loans are created and closed by F3. This view only reads them from the shared store.
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { getActiveUser, useDemoClock, useDemoStore } from '../../shared/store.js'
import AccessDenied from './AccessDenied.jsx'
import { canAccessRecords } from './safetyRules.js'

export default function LoanHistory() {
  const snapshot = useDemoStore()
  const { date: today } = useDemoClock()
  const viewer = getActiveUser(snapshot)
  const { loans, items, users } = snapshot.data
  const nameOf = (list, id) => list.find(record => record.id === id)?.name ?? id

  if (!canAccessRecords(viewer)) {
    return (
      <section className="f4-card" aria-labelledby="f4-loans-title">
        <h3 id="f4-loans-title">Loan histories <RequirementBadge id="R12" /></h3>
        <AccessDenied what="loan histories" viewer={viewer} />
      </section>
    )
  }

  const rows = [...loans].sort((a, b) => b.checkedOutAt.localeCompare(a.checkedOutAt))

  function status(loan) {
    if (loan.returnedAt) return `Returned ${loan.returnedAt.replace('T', ' ')}`
    if (loan.dueOn && loan.dueOn < today) return 'Overdue'
    return 'Open'
  }

  return (
    <section className="f4-card" aria-labelledby="f4-loans-title">
      <h3 id="f4-loans-title">Loan histories <RequirementBadge id="R12" /></h3>
      {rows.length === 0 ? (
        <p className="f4-empty">No loans recorded.</p>
      ) : (
        <div className="f4-table-wrap">
          <table className="f4-table">
            <caption>All loans on {today}</caption>
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Borrower</th>
                <th scope="col">Checked out</th>
                <th scope="col">Due</th>
                <th scope="col">Status</th>
                <th scope="col">Return condition</th>
                <th scope="col">Desk assistant</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(loan => (
                <tr key={loan.id}>
                  <td>{nameOf(items, loan.itemId)}</td>
                  <td>{nameOf(users, loan.borrowerId)}</td>
                  <td>{loan.checkedOutAt.replace('T', ' ')}</td>
                  <td>{loan.dueOn ?? '—'}</td>
                  <td>{status(loan)}</td>
                  <td>{loan.returnCondition ?? '—'}</td>
                  <td>{nameOf(users, loan.assistantId)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
