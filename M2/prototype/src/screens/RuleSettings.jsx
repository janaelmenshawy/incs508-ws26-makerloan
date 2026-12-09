// F4 R13: the manager changes BR-01 to BR-04 values with no code change or redeploy.
import { useState } from 'react'
import { EDITABLE_RULES } from '../domain/rules.js'
import { store, useStore } from '../state/useStore.js'
import { Field, Outcome, ScreenHeader } from '../ui/components.jsx'

const TITLES = { 'BR-01': 'Loan period', 'BR-02': 'Items held at once', 'BR-03': 'Reservations', 'BR-04': 'Overdue schedule' }

export default function RuleSettings({ user }) {
  const { state } = useStore()
  const [draft, setDraft] = useState(() => structuredClone(state.settings))
  const [outcome, setOutcome] = useState(null)
  const set = (rule, field, value) => setDraft(d => ({ ...d, [rule]: { ...d[rule], [field]: value } }))

  function submit(e) {
    e.preventDefault()
    const changes = Object.fromEntries(Object.keys(EDITABLE_RULES).map(rule => [rule, draft[rule]]))
    const out = store.dispatch('updateSettings', { actorId: user.id, changes })
    setOutcome(out.ok ? { ok: true, text: 'Saved. New values apply to loans and reservations made from now on; existing loans keep theirs.' } : out)
  }

  return (
    <section>
      <ScreenHeader title="Rule settings" reqs="R13">These are the only copies of the BR values. Changes apply to new loans and reservations.</ScreenHeader>
      <form className="card" onSubmit={submit} aria-label="Rule settings">
        <div className="rules-grid">
          {Object.entries(EDITABLE_RULES).map(([rule, fields]) => (
            <fieldset key={rule}>
              <legend>{rule} {TITLES[rule]}</legend>
              {fields.map(([field, label]) => (
                <Field key={field} label={label}>
                  <input
                    type={typeof state.settings[rule][field] === 'string' ? 'time' : 'number'}
                    value={draft[rule][field]}
                    onChange={e => set(rule, field, e.target.value)}
                    required
                  />
                </Field>
              ))}
            </fieldset>
          ))}
          <fieldset disabled>
            <legend>BR-05 Safety clearance (set by the safety officer)</legend>
            <p>Valid for {state.settings['BR-05'].validityMonths} months. Categories: {state.settings['BR-05'].categories.join(', ')}.</p>
          </fieldset>
        </div>
        <div className="actions"><button type="submit" className="primary">Save settings</button></div>
        <Outcome outcome={outcome} />
      </form>
    </section>
  )
}
