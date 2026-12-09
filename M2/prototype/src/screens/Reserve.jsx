// F2 R04: reserve a take-home item for a pickup day. Refusals name the rule (BR-01..BR-05, R12, R15).
import { useState } from 'react'
import { searchItems } from '../domain/catalog.js'
import { addDays } from '../domain/dates.js'
import { holdings } from '../domain/eligibility.js'
import { maxItems } from '../domain/policy.js'
import { LOAN_TYPES, ROLES } from '../domain/rules.js'
import { store, useStore } from '../state/useStore.js'
import { Field, Outcome, ScreenHeader, StatusPill } from '../ui/components.jsx'

export default function Reserve({ user }) {
  const { state, clock } = useStore()
  const [itemId, setItemId] = useState('')
  const [pickupDate, setPickupDate] = useState(clock.date)
  const [forCourse, setForCourse] = useState(user.role === ROLES.LECTURER)
  const [outcome, setOutcome] = useState(null)
  const s = state.settings
  const maxDate = addDays(clock.date, Number(s['BR-03'].maxLeadDays))
  const candidates = searchItems(state, {}, clock.date).filter(r => r.item.loanType === LOAN_TYPES.TAKE_HOME)
  const loanDays = user.role === ROLES.STUDENT ? s['BR-01'].studentDays : user.role === ROLES.LECTURER && forCourse ? s['BR-01'].lecturerCourseDays : s['BR-01'].staffDays

  function submit(e) {
    e.preventDefault()
    const out = store.dispatch('reserve', { actorId: user.id, itemId, pickupDate, forCourse })
    setOutcome(out.ok ? { ok: true, text: `Reserved ${out.result.itemId} for ${out.result.pickupDate}. Collect it by ${out.result.holdUntil.replace('T', ' ')} or it is released (BR-03).` } : out)
  }

  return (
    <section>
      <ScreenHeader title="Reserve" reqs="R04 R12 R15">
        Your loan period is {loanDays} days and you can hold {maxItems(s, user.role)} items at once (you hold {holdings(state, user.id)} now).
        Pick up any day up to {s['BR-03'].maxLeadDays} days ahead; we hold the item until {s['BR-03'].holdUntilTime} the day after.
      </ScreenHeader>
      <form className="card form-grid" onSubmit={submit} aria-label="Reservation">
        <Field label="Item">
          <select value={itemId} onChange={e => setItemId(e.target.value)} required>
            <option value="">Choose a take-home item…</option>
            {candidates.map(({ item, status, nextFree }) => (
              <option key={item.id} value={item.id}>{item.id} · {item.name} · {status}{nextFree ? ` until ${nextFree}` : ''}</option>
            ))}
          </select>
        </Field>
        <Field label="Pickup date"><input type="date" value={pickupDate} min={clock.date} max={maxDate} onChange={e => setPickupDate(e.target.value)} required /></Field>
        {user.role === ROLES.LECTURER && <label className="check"><input type="checkbox" checked={forCourse} onChange={e => setForCourse(e.target.checked)} /> For a course (BR-01 lecturer period)</label>}
        <div className="actions"><button type="submit" className="primary">Reserve</button></div>
        <Outcome outcome={outcome} />
      </form>
      {itemId && (() => {
        const hit = candidates.find(c => c.item.id === itemId)
        return hit ? <p className="muted">Current status: <StatusPill status={hit.status} />{hit.item.safetyRelevant && ' · needs a valid safety briefing (BR-05)'}</p> : null
      })()}
    </section>
  )
}
