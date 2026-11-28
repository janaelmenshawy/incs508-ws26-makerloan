// OWNER: Member 4. R12: what each role may open, plus the per-role access test named in R12.
// The table is computed from canAccessResource, the same rule that guards the register and the loan histories.
import { useState } from 'react'
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { ACCESS_RESOURCES, runAccessTest } from './safetyRules.js'

export default function RoleAccessTable() {
  const [results, setResults] = useState(null)
  const resources = Object.values(ACCESS_RESOURCES)
  const rows = results ?? runAccessTest().map(row => ({ ...row, passed: undefined }))
  const passedCount = results?.filter(row => row.passed).length

  return (
    <section className="f4-card" aria-labelledby="f4-access-title">
      <h3 id="f4-access-title">Who may open what <RequirementBadge id="R12" /></h3>
      <p className="f4-note">
        Every user who is not a desk assistant, the safety officer or the manager is refused. The access test checks each
        role against this rule.
      </p>
      <div className="f4-table-wrap">
        <table className="f4-table">
          <caption>Access per role</caption>
          <thead>
            <tr>
              <th scope="col">Role</th>
              {resources.map(resource => <th scope="col" key={resource}>{resource}</th>)}
              <th scope="col">Access test</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ role, access, passed }) => (
              <tr key={role}>
                <th scope="row">{role}</th>
                {resources.map(resource => (
                  <td key={resource}>
                    <span className={access[resource] ? 'f4-pill f4-pill-ok' : 'f4-pill f4-pill-denied'}>
                      {access[resource] ? 'Allowed' : 'Denied'}
                    </span>
                  </td>
                ))}
                <td>{passed === undefined ? '—' : passed ? 'Pass' : 'Fail'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="f4-form f4-actions">
        <button type="button" className="demo-button" onClick={() => setResults(runAccessTest())}>Run access test</button>
        {results && (
          <p className={`f4-inline-result ${passedCount === results.length ? 'f4-result-ok' : 'f4-result-denied'}`} role="status">
            {passedCount} of {results.length} roles pass
          </p>
        )}
      </div>
    </section>
  )
}
