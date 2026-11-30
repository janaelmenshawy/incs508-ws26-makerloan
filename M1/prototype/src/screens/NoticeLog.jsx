// F4 R11: every reminder, overdue and lost notice with its loan, type and time.
// Use the demo clock in the top bar to move time across a loan's BR-04 timeline.
import { useState } from 'react'
import { userById } from '../domain/status.js'
import { useStore } from '../state/useStore.js'
import { Field, ScreenHeader } from '../ui/components.jsx'

export default function NoticeLog() {
  const { state } = useStore()
  const [type, setType] = useState('')
  const rows = state.notices.filter(n => !type || n.type === type).slice().reverse()
  const o = state.settings['BR-04']
  return (
    <section>
      <ScreenHeader title="Notice log" reqs="R11">
        BR-04: reminder {o.reminderDaysBefore} day before the due date, overdue notice {o.overdueAfterDays} day after, repeated every {o.repeatEveryDays} days,
        Lost at {o.lostAfterDays} days (the manager is told). Move the demo clock to see notices appear.
      </ScreenHeader>
      <div className="toolbar">
        <Field label="Type">
          <select value={type} onChange={e => setType(e.target.value)}>
            <option value="">All</option><option value="reminder">reminder</option><option value="overdue">overdue</option>
            <option value="overdue-repeat">overdue-repeat</option><option value="lost">lost</option>
          </select>
        </Field>
      </div>
      <div className="table-wrap"><table>
        <thead><tr><th>Sent</th><th>Type</th><th>Loan</th><th>Item</th><th>To</th><th>Channel</th><th>Schedule day</th></tr></thead>
        <tbody>{rows.map(n => (
          <tr key={n.key}>
            <td>{n.sentAt.replace('T', ' ')}</td><td>{n.type}</td><td className="mono">{n.loanId}</td><td className="mono">{n.itemId}</td>
            <td>{userById(state, n.to)?.name ?? n.to}</td><td>{n.channel}</td><td>{n.dueStep}</td>
          </tr>
        ))}</tbody>
      </table></div>
      {rows.length === 0 && <p className="muted">No notices yet.</p>}
    </section>
  )
}
