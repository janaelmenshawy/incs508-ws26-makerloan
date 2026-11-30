// OWNER: Member 3. Imitation of the university single sign-on (R07). No password anywhere.
import { useState } from 'react'
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { getActiveUser, setActiveUser, useDemoStore } from '../../shared/store.js'

export default function Login() {
  const state = useDemoStore()
  const current = getActiveUser(state)
  const [picked, setPicked] = useState('')
  const [message, setMessage] = useState('')

  function signIn(event) {
    event.preventDefault()
    const user = state.data.users.find(entry => entry.id === picked)
    if (!user) return
    setActiveUser(user.id)
    setMessage(`Signed in as ${user.name} (${user.role}) through University Sign-in.`)
  }

  return (
    <section aria-labelledby="login-title">
      <h3 id="login-title">University Sign-in <RequirementBadge id="R07" /></h3>
      <p>MakerLoan does not keep its own passwords. Pick your university account; the university identity service confirms who you are.</p>
      <form onSubmit={signIn}>
        <fieldset>
          <legend>Choose an account</legend>
          {state.data.users.map(user => (
            <p key={user.id}>
              <label>
                <input type="radio" name="account" value={user.id}
                  checked={picked === user.id} onChange={() => setPicked(user.id)} />
                {' '}{user.name} <small>({user.role}, {user.id})</small>
              </label>
            </p>
          ))}
        </fieldset>
        <button type="submit" disabled={!picked}>Continue with university account</button>
      </form>
      {message && <p role="status">{message}</p>}
      <p>Currently signed in: <strong>{current ? `${current.name} (${current.role})` : 'nobody'}</strong></p>
    </section>
  )
}
