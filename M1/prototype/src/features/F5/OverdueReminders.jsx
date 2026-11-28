// OWNER: Member 5. R14: reminders before the due date and on each of the days after it (BR08).
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { BR } from '../../shared/brRules.js'
import { useDemoClock, useDemoStore } from '../../shared/store.js'
import {
  getLoanState, getNextReminderDate, getOpenLoans, getReminderLog, NOTIFICATION_CHANNEL,
} from './f5Logic.js'

export default function OverdueReminders() {
  const { data } = useDemoStore()
  const { date: today } = useDemoClock()

  const openLoans = getOpenLoans(data.loans)
    .map(loan => ({ loan, state: getLoanState(loan, today) }))
    .sort((a, b) => b.state.daysOverdue - a.state.daysOverdue || (a.loan.dueOn ?? '').localeCompare(b.loan.dueOn ?? ''))
  const log = getReminderLog(data.loans, today)

  function borrowerName(id) {
    return data.users.find(user => user.id === id)?.name ?? id
  }
  function itemName(id) {
    return data.items.find(item => item.id === id)?.name ?? id
  }

  const offsets = BR.BR08.reminderOffsetsDays
  const beforeDays = offsets.filter(offset => offset < 0).map(offset => -offset)
  const afterDays = offsets.filter(offset => offset > 0)

  return (
    <section className="f5-section" aria-labelledby="f5-overdue-title">
      <h3 id="f5-overdue-title">Overdue loans and reminders <RequirementBadge id="R14" /></h3>
      <p className="f5-note">
        Reminders go out {beforeDays.join(', ')} day before the due date and on days {afterDays.join(', ')} after it (BR08).
        Channel: <strong>{NOTIFICATION_CHANNEL}</strong>. Reminders stop once the item is returned.
      </p>

      <h4>Open loans</h4>
      {openLoans.length === 0 ? (
        <p className="f5-empty">No items are on loan right now.</p>
      ) : (
        <div className="f5-table-wrap">
          <table className="f5-table">
            <thead>
              <tr>
                <th>Loan</th>
                <th>Item</th>
                <th>Borrower</th>
                <th>Due date</th>
                <th>Status</th>
                <th>Next reminder</th>
              </tr>
            </thead>
            <tbody>
              {openLoans.map(({ loan, state }) => (
                <tr key={loan.id}>
                  <td>{loan.id}</td>
                  <td>{itemName(loan.itemId)}</td>
                  <td>{borrowerName(loan.borrowerId)}</td>
                  <td>{loan.dueOn ?? '-'}</td>
                  <td><span className={state.overdue ? 'f5-status f5-status-overdue' : 'f5-status'}>{state.label}</span></td>
                  <td>{getNextReminderDate(loan, today) ?? 'None left'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h4>Reminder log</h4>
      {log.length === 0 ? (
        <p className="f5-empty">No reminders have been sent yet. Move the demo date to a reminder day.</p>
      ) : (
        <div className="f5-table-wrap">
          <table className="f5-table">
            <thead>
              <tr>
                <th>Sent on</th>
                <th>Loan</th>
                <th>Borrower</th>
                <th>Item</th>
                <th>Reminder</th>
                <th>Channel</th>
              </tr>
            </thead>
            <tbody>
              {log.map(entry => (
                <tr key={entry.key}>
                  <td>{entry.sendOn}</td>
                  <td>{entry.loanId}</td>
                  <td>{borrowerName(entry.borrowerId)}</td>
                  <td>{itemName(entry.itemId)}</td>
                  <td>{entry.label}</td>
                  <td>{NOTIFICATION_CHANNEL}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}