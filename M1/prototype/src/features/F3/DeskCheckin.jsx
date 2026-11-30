// OWNER: Member 3. Desk: Check-in screen (R09).
import { useState } from 'react'
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { CONDITIONS, ROLES } from '../../shared/demoConfig.js'
import { getActiveUser, updateDemoData, useDemoClock, useDemoStore } from '../../shared/store.js'
import { applyCheckin, validateCheckin } from './f3Logic.js'

export default function DeskCheckin() {
  const state = useDemoStore()
  const clock = useDemoClock()
  const assistant = getActiveUser(state)
  const [itemId, setItemId] = useState('')
  const [condition, setCondition] = useState(CONDITIONS.GOOD)
  const [result, setResult] = useState(null)

  function submit(event) {
    event.preventDefault()
    const check = validateCheckin({ data: state.data, itemId, returnCondition: condition, assistant })
    if (!check.ok) {
      setResult(check)
      return
    }
    updateDemoData(data => applyCheckin(data, check, condition, clock.now))
    setResult({ ...check, condition, done: true })
    setItemId('')
  }

  return (
    <section aria-labelledby="checkin-title">
      <h3 id="checkin-title">Desk: Check-in <RequirementBadge id="R09" /></h3>
      {assistant?.role !== ROLES.DESK_ASSISTANT && (
        <p role="status">Desk screens are for the desk assistant. Switch the role to "Desk assistant".</p>
      )}
      <form onSubmit={submit}>
        <p>
          <label>Item ID{' '}
            <input value={itemId} onChange={e => setItemId(e.target.value)} placeholder="ITM-002" list="f3-loaned" />
          </label>
        </p>
        <datalist id="f3-loaned">
          {state.data.loans.filter(l => l.returnedAt === null).map(l => <option key={l.id} value={l.itemId} />)}
        </datalist>
        <p>
          <label>Return condition{' '}
            <select value={condition} onChange={e => setCondition(e.target.value)}>
              {Object.values(CONDITIONS).map(c => <option key={c}>{c}</option>)}
            </select>
          </label>
        </p>
        <button type="submit">Check in</button>
      </form>

      {result && !result.ok && !result.done && (
        <p role="alert" style={{ color: '#fff', background: '#b3261e', padding: '0.6rem 0.8rem', borderRadius: '0.4rem' }}>
          Check-in refused: {result.reason}
        </p>
      )}
      {result?.done && (
        <p role="status">
          {result.item.name} checked in as {result.condition}.{' '}
          {result.condition === CONDITIONS.GOOD
            ? 'It is available again.'
            : `It stays unavailable until staff set it back to Good in the catalog.`}
        </p>
      )}

      <h4>Items</h4>
      <table>
        <thead><tr><th>Item</th><th>Condition</th><th>Status</th></tr></thead>
        <tbody>
          {state.data.items.map(item => {
            const onLoan = state.data.loans.some(l => l.itemId === item.id && l.returnedAt === null)
            const status = onLoan ? 'On loan' : item.condition === CONDITIONS.GOOD ? 'Available' : 'Unavailable'
            return (
              <tr key={item.id}>
                <td>{item.name} ({item.id})</td>
                <td>{item.condition}</td>
                <td>{status}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}
