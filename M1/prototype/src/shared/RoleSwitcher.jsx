import { ROLES } from './demoConfig.js'
import { getActiveUser, setActiveUser, useDemoStore } from './store.js'

export default function RoleSwitcher() {
  const snapshot = useDemoStore()
  const { users } = snapshot.data
  const activeUser = getActiveUser(snapshot)
  const roleUsers = users.filter(user => user.role === activeUser?.role)

  function selectRole(event) {
    const user = users.find(candidate => candidate.role === event.target.value)
    if (user) setActiveUser(user.id)
  }

  return (
    <div className="role-switcher">
      <div className="demo-field">
        <label htmlFor="demo-role">Role</label>
        <select id="demo-role" value={activeUser?.role ?? ''} onChange={selectRole} disabled={!activeUser}>
          {!activeUser && <option value="">No roles available</option>}
          {Object.values(ROLES).map(role => (
            <option key={role} value={role} disabled={!users.some(user => user.role === role)}>{role}</option>
          ))}
        </select>
      </div>
      <div className="demo-field">
        <label htmlFor="demo-account">Account</label>
        <select id="demo-account" value={activeUser?.id ?? ''} onChange={event => setActiveUser(event.target.value)} disabled={!activeUser}>
          {!activeUser && <option value="">No accounts available</option>}
          {roleUsers.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
        </select>
      </div>
    </div>
  )
}
