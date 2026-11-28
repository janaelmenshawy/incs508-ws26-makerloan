// OWNER: Member 1. Build only inside this folder.
import { useState } from 'react'
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { CONDITIONS, ROLES } from '../../shared/demoConfig.js'
import { getActiveUser, updateDemoData, useDemoStore } from '../../shared/store.js'

export default function ItemDetail({ itemId, onDone }) {
  const state = useDemoStore()
  const user = getActiveUser(state)
  const isStaff = user?.role === ROLES.MAKERSPACE_STAFF
  const item = state.data.items.find(entry => entry.id === itemId)

  const [condition, setCondition] = useState(item?.condition ?? CONDITIONS.GOOD)
  const [notes, setNotes] = useState(item?.notes ?? '')
  const [message, setMessage] = useState('')

  if (!item) {
    return (
      <div>
        <button type="button" onClick={onDone}>Back to list</button>
        <p>Item not found.</p>
      </div>
    )
  }

  function save(event) {
    event.preventDefault()
    updateDemoData(current => ({
      items: current.items.map(entry =>
        entry.id === item.id ? { ...entry, condition, notes: notes.trim() } : entry,
      ),
    }))
    setMessage(`Saved. ${item.name} is now marked ${condition}.`)
  }

  return (
    <div>
      <button type="button" onClick={onDone}>Back to list</button>
      <h2>{item.name} ({item.id})</h2>

      <p>Category: {item.category}</p>
      <p>Loan type: {item.loanType}</p>
      <p>Safety-flagged: {item.requiresBriefing ? 'Yes' : 'No'}</p>
      <p>
        Asset register number: {item.assetRegisterRef || 'not entered'} <RequirementBadge id="R03" />
        <br />
        <small>Entered manually by staff. Not synchronized with the university register.</small>
      </p>

      <p>
        Current condition: <strong>{item.condition}</strong> <RequirementBadge id="R02" />
        <br />
        Status: {item.condition === CONDITIONS.GOOD ? 'Can be loaned' : `Cannot be loaned (${item.condition})`}
      </p>
      <p>Note: {item.notes || 'No note.'}</p>

      {isStaff ? (
        <form onSubmit={save}>
          <p>
            <label>
              Condition <RequirementBadge id="R02" /><br />
              <select value={condition} onChange={event => setCondition(event.target.value)}>
                {Object.values(CONDITIONS).map(value => (
                  <option key={value} value={value}>{value}</option>
                ))}
              </select>
            </label>
          </p>
          <p>
            <label>
              Note<br />
              <textarea rows={3} cols={40} value={notes} onChange={event => setNotes(event.target.value)} />
            </label>
          </p>
          <button type="submit">Save condition</button>
          {message && <p role="status" style={{ color: 'green' }}>{message}</p>}
        </form>
      ) : (
        <p><em>Only Makerspace staff can change the condition.</em></p>
      )}
    </div>
  )
}