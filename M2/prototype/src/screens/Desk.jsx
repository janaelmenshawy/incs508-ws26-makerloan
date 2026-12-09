// F3 R07 (check-out) and R08 (check-in). ID fields come first and accept typing or a keyboard-mode scanner.
import { useState } from 'react'
import { CONDITIONS } from '../domain/rules.js'
import { store, useStore } from '../state/useStore.js'
import { Field, Outcome, ScreenHeader } from '../ui/components.jsx'

export function DeskCheckout({ user }) {
  useStore()
  const [itemId, setItemId] = useState('')
  const [borrowerId, setBorrowerId] = useState('')
  const [forCourse, setForCourse] = useState(false)
  const [outcome, setOutcome] = useState(null)

  function submit(e) {
    e.preventDefault()
    const out = store.dispatch('checkOut', { actorId: user.id, itemId, borrowerId, forCourse })
    if (out.ok) {
      const l = out.result
      setOutcome({ ok: true, text: `Checked out ${l.itemId} to ${l.borrowerId}. Tell the borrower: due ${l.dueOn}${l.dueBy ? ` by ${l.dueBy}` : ''}.` })
      setItemId('')
      setBorrowerId('')
    } else setOutcome(out)
  }

  return (
    <section>
      <ScreenHeader title="Desk check-out" reqs="R07 R12 R15">Enter or scan the item ID and the borrower's university ID.</ScreenHeader>
      <form className="card form-grid" onSubmit={submit} aria-label="Check-out">
        <Field label="Item ID"><input autoFocus value={itemId} onChange={e => setItemId(e.target.value)} placeholder="e.g. EK-001" required /></Field>
        <Field label="Borrower university ID"><input value={borrowerId} onChange={e => setBorrowerId(e.target.value)} placeholder="e.g. s1001" required /></Field>
        <label className="check"><input type="checkbox" checked={forCourse} onChange={e => setForCourse(e.target.checked)} /> Lecturer course loan (BR-01)</label>
        <div className="actions"><button type="submit" className="primary">Check out</button></div>
        <Outcome outcome={outcome} />
      </form>
    </section>
  )
}

export function DeskCheckin({ user }) {
  useStore()
  const [itemId, setItemId] = useState('')
  const [condition, setCondition] = useState(CONDITIONS.GOOD)
  const [note, setNote] = useState('')
  const [outcome, setOutcome] = useState(null)

  function submit(e) {
    e.preventDefault()
    const out = store.dispatch('checkIn', { actorId: user.id, itemId, condition, note })
    if (out.ok) {
      setOutcome({ ok: true, text: `Checked in ${out.result.itemId} as ${condition}: now ${condition === CONDITIONS.GOOD ? 'Available' : 'Out of service'}.` })
      setItemId('')
      setNote('')
      setCondition(CONDITIONS.GOOD)
    } else setOutcome(out)
  }

  return (
    <section>
      <ScreenHeader title="Desk check-in" reqs="R08">Good items go back to Available. Damaged or Incomplete items go Out of service until the manager resets them.</ScreenHeader>
      <form className="card form-grid" onSubmit={submit} aria-label="Check-in">
        <Field label="Item ID"><input autoFocus value={itemId} onChange={e => setItemId(e.target.value)} placeholder="e.g. CA-001" required /></Field>
        <Field label="Condition">
          <select value={condition} onChange={e => setCondition(e.target.value)}>
            {Object.values(CONDITIONS).map(c => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Note (optional)"><input value={note} onChange={e => setNote(e.target.value)} /></Field>
        <div className="actions"><button type="submit" className="primary">Check in</button></div>
        <Outcome outcome={outcome} />
      </form>
    </section>
  )
}
