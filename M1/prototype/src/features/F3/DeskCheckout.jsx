// OWNER: Member 3. Desk: Check-out screen (R08). Calls canCheckout (Member 4) before completing.
import { useState } from 'react'
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { ROLES } from '../../shared/demoConfig.js'
import { getActiveUser, updateDemoData, useDemoClock, useDemoStore } from '../../shared/store.js'
import { applyCheckout, findById, previewDueDate, validateCheckout } from './f3Logic.js'

export default function DeskCheckout() {
  const state = useDemoStore()
  const clock = useDemoClock()
  const assistant = getActiveUser(state)
  const [itemId, setItemId] = useState('')
  const [borrowerId, setBorrowerId] = useState('')
  const [courseEnd, setCourseEnd] = useState('')
  const [result, setResult] = useState(null)

  const borrower = findById(state.data.users, borrowerId)
  const isLecturer = borrower?.role === ROLES.LECTURER
  const due = previewDueDate(borrower, clock.date, courseEnd)

  function submit(event) {
    event.preventDefault()
    const check = validateCheckout({
      data: state.data, itemId, borrowerId, assistant, today: clock.date, courseEndDate: courseEnd,
    })
    if (!check.ok) {
      setResult(check)
      return
    }
    const { changes } = applyCheckout(state.data, check, assistant, clock.now)
    updateDemoData(() => changes)
    setResult({ ...check, done: true })
    setItemId('')
    setBorrowerId('')
    setCourseEnd('')
  }

  return (
    <section aria-labelledby="checkout-title">
      <h3 id="checkout-title">Desk: Check-out <RequirementBadge id="R08" /></h3>
      {assistant?.role !== ROLES.DESK_ASSISTANT && (
        <p role="status">Desk screens are for the desk assistant. Switch the role to "Desk assistant".</p>
      )}
      <form onSubmit={submit}>
        <p>
          <label>Item ID{' '}
            <input value={itemId} onChange={e => setItemId(e.target.value)} placeholder="ITM-006" list="f3-items" />
          </label>
        </p>
        <p>
          <label>Borrower ID{' '}
            <input value={borrowerId} onChange={e => setBorrowerId(e.target.value)} placeholder="USR-002" list="f3-users" />
          </label>
          {borrower && <small> {borrower.name} ({borrower.role})</small>}
        </p>
        <p>
          <label>Course end date{' '}
            <input type="date" value={courseEnd} onChange={e => setCourseEnd(e.target.value)} />
          </label>
          <small> {isLecturer ? 'Required: this is the lecturer\'s due date.' : 'Only used for lecturer course loans.'}</small>
        </p>
        <p>
          Due date: <strong>{due ?? (isLecturer ? 'enter course end date' : 'enter a borrower ID')}</strong>
          {' '}<small>(lecturer course loan = course end date; staff = 14 days; student = 7 days)</small>
        </p>
        <datalist id="f3-items">{state.data.items.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}</datalist>
        <datalist id="f3-users">{state.data.users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</datalist>
        <button type="submit">Check out</button>
      </form>

      {result && !result.ok && !result.done && (
        <p role="alert" style={{ color: '#fff', background: '#b3261e', padding: '0.6rem 0.8rem', borderRadius: '0.4rem' }}>
          Check-out refused{result.safety && <> <RequirementBadge id="R10" /></>}: {result.reason}
        </p>
      )}
      {result?.done && (
        <p role="status">
          Checked out {result.item.name} to {result.borrower.name}. Due {result.dueOn}.
        </p>
      )}

      <h4>Open loans</h4>
      <table>
        <thead><tr><th>Loan</th><th>Item</th><th>Borrower</th><th>Assistant</th><th>Checked out</th><th>Due</th></tr></thead>
        <tbody>
          {state.data.loans.filter(l => l.returnedAt === null).map(l => (
            <tr key={l.id}>
              <td>{l.id}</td>
              <td>{findById(state.data.items, l.itemId)?.name} ({l.itemId})</td>
              <td>{findById(state.data.users, l.borrowerId)?.name}</td>
              <td>{findById(state.data.users, l.assistantId)?.name}</td>
              <td>{l.checkedOutAt.replace('T', ' ')}</td>
              <td>{l.dueOn}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
