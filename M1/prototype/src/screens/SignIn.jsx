// R05: sign in only with a university account. MakerLoan stores no passwords; this prototype
// simulates the university SSO by letting the tester pick one of the seeded university accounts.
import { ROLE_LABELS } from '../domain/rules.js'
import { signIn, useStore } from '../state/useStore.js'
import { ScreenHeader } from '../ui/components.jsx'

export default function SignIn() {
  const { state } = useStore()
  return (
    <section className="card narrow">
      <ScreenHeader title="Sign in" reqs="R05">
        MakerLoan uses your university account. You are sent to the university sign-in page (simulated here) and come back
        signed in with your university ID, name and role (SRS 3.3).
      </ScreenHeader>
      <div className="sso-box">
        <p className="sso-title">University single sign-on (simulated)</p>
        <ul className="account-list">
          {state.users.map(u => (
            <li key={u.id}>
              <button type="button" className="account" onClick={() => signIn(u.id)}>
                <strong>{u.name}</strong>
                <span>{ROLE_LABELS[u.role]} · {u.id}</span>
                <small className="muted">{u.note}</small>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
