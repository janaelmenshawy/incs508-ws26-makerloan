// F5 R14: the safety officer records briefings; validity follows BR-05. R15 is enforced in reserve and check-out.
import { useState } from 'react'
import { categories } from '../domain/catalog.js'
import { BORROWER_ROLES, ROLES } from '../domain/rules.js'
import { briefingValidUntil, isBriefingValid } from '../domain/safety.js'
import { userById } from '../domain/status.js'
import { store, useStore } from '../state/useStore.js'
import { Field, Outcome, Req, ScreenHeader } from '../ui/components.jsx'

export default function SafetyBriefings({ user }) {
  const { state, clock } = useStore()
  const required = state.settings['BR-05'].categories
  const [borrowerId, setBorrowerId] = useState('')
  const [category, setCategory] = useState(required[0] ?? '')
  const [date, setDate] = useState(clock.date)
  const [outcome, setOutcome] = useState(null)
  const canRecord = user.role === ROLES.SAFETY

  function submit(e) {
    e.preventDefault()
    const out = store.dispatch('recordBriefing', { actorId: user.id, borrowerId, category, date })
    setOutcome(out.ok ? { ok: true, text: `Recorded: ${out.result.userId} cleared for ${category} until ${briefingValidUntil(state.settings, out.result)}.` } : out)
  }

  return (
    <section>
      <ScreenHeader title="Safety briefings" reqs="R14 R15">
        Briefings are valid for {state.settings['BR-05'].validityMonths} months for one category (BR-05). Safety-relevant categories: {required.join(', ')}.
      </ScreenHeader>
      {canRecord && (
        <form className="card form-grid" onSubmit={submit} aria-label="Record briefing">
          <Field label="Borrower university ID">
            <input list="borrower-ids" value={borrowerId} onChange={e => setBorrowerId(e.target.value)} placeholder="e.g. s1002" required />
            <datalist id="borrower-ids">{state.users.filter(u => BORROWER_ROLES.includes(u.role)).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</datalist>
          </Field>
          <Field label="Equipment category">
            <select value={category} onChange={e => setCategory(e.target.value)}>
              {[...new Set([...required, ...categories(state)])].map(c => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Briefing date"><input type="date" value={date} max={clock.date} onChange={e => setDate(e.target.value)} required /></Field>
          <div className="actions"><button type="submit" className="primary">Record briefing <Req ids="R14" /></button></div>
          <Outcome outcome={outcome} />
        </form>
      )}
      <div className="table-wrap"><table>
        <thead><tr><th>Borrower</th><th>Category</th><th>Briefing date</th><th>Valid until</th><th>Status</th></tr></thead>
        <tbody>{state.briefings.slice().reverse().map(b => {
          const valid = isBriefingValid(state.settings, b, clock.date)
          return (
            <tr key={b.id}>
              <td>{userById(state, b.userId)?.name} ({b.userId})</td><td>{b.category}</td><td>{b.date}</td>
              <td>{briefingValidUntil(state.settings, b)}</td>
              <td><span className={`pill ${valid ? 'pill-available' : 'pill-lost'}`}>{valid ? 'Cleared' : 'Expired'}</span></td>
            </tr>
          )
        })}</tbody>
      </table></div>
    </section>
  )
}
