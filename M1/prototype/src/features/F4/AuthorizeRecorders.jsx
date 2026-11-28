// OWNER: Member 4. R11: the safety officer names the people who may also record briefings.
import { useState } from 'react'
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { getActiveUser, updateDemoData, useDemoStore } from '../../shared/store.js'
import { canAuthorizeRecorders, getDelegateCandidates } from './safetyRules.js'

function setAuthorization(userId, authorized) {
  updateDemoData(({ users }) => ({
    users: users.map(user => user.id === userId ? { ...user, canRecordBriefings: authorized } : user),
  }))
}

export default function AuthorizeRecorders() {
  const snapshot = useDemoStore()
  const viewer = getActiveUser(snapshot)
  const candidates = getDelegateCandidates(snapshot.data.users)
  const [pickedId, setPickedId] = useState('')

  if (!canAuthorizeRecorders(viewer)) return null

  const authorized = candidates.filter(user => user.canRecordBriefings === true)
  const available = candidates.filter(user => user.canRecordBriefings !== true)

  function authorize(event) {
    event.preventDefault()
    if (!available.some(user => user.id === pickedId)) return
    setAuthorization(pickedId, true)
    setPickedId('')
  }

  return (
    <section className="f4-card" aria-labelledby="f4-authorize-title">
      <h3 id="f4-authorize-title">Authorize a person to record briefings <RequirementBadge id="R11" /></h3>
      <p className="f4-note">
        Only the safety officer can authorize. An authorized person can record briefings but cannot authorize others.
      </p>
      <form className="f4-form" onSubmit={authorize}>
        <label className="demo-field">
          Person
          <select value={pickedId} onChange={event => setPickedId(event.target.value)}>
            <option value="">Choose a person</option>
            {available.map(user => <option key={user.id} value={user.id}>{user.name} ({user.role})</option>)}
          </select>
        </label>
        <button type="submit" className="demo-button" disabled={!pickedId}>Authorize</button>
      </form>
      {authorized.length === 0 ? (
        <p className="f4-empty">Nobody else is authorized. Only {viewer.name} can record briefings.</p>
      ) : (
        <ul className="f4-list">
          {authorized.map(user => (
            <li key={user.id}>
              <span>{user.name} ({user.role})</span>
              <button type="button" className="demo-button f4-secondary" onClick={() => setAuthorization(user.id, false)}>
                Revoke
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
