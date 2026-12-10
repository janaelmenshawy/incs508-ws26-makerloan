// F2 R04 / F4 R11: a borrower's reservations, loans and the notices sent to them.
import { useState } from 'react'
import { isOverdue } from '../domain/policy.js'
import { itemById } from '../domain/status.js'
import { store, useStore } from '../state/useStore.js'
import { Outcome, Req, ScreenHeader } from '../ui/components.jsx'

export default function MyReservations({ user }) {
  const { state, clock } = useStore()
  const [outcome, setOutcome] = useState(null)
  const name = id => itemById(state, id)?.name ?? id
  const reservations = state.reservations.filter(r => r.borrowerId === user.id).slice().reverse()
  const loans = state.loans.filter(l => l.borrowerId === user.id && !l.returnedAt)
  const notices = state.notices.filter(n => n.to === user.id).slice().reverse()

  function cancel(id) {
    const out = store.dispatch('cancelReservation', { actorId: user.id, reservationId: id })
    setOutcome(out.ok ? { ok: true, text: 'Reservation cancelled.' } : out)
  }

  return (
    <section>
      <ScreenHeader title="My reservations and loans" reqs="R04 R11 R23" />
      <Outcome outcome={outcome} />
      <h3>Reservations <Req ids="R04 R23" /></h3>
      {reservations.length === 0 ? <p className="muted">No reservations.</p> : (
        <div className="table-wrap"><table>
          <thead><tr><th>ID</th><th>Item</th><th>Pickup</th><th>Held until</th><th>Status</th><th /></tr></thead>
          <tbody>{reservations.map(r => (
            <tr key={r.id}>
              <td className="mono">{r.id}</td><td>{r.itemId} · {name(r.itemId)}</td><td>{r.pickupDate}</td>
              <td>{r.holdUntil.replace('T', ' ')}</td><td>{r.status}</td>
              <td>{r.status === 'Active' && <button type="button" onClick={() => cancel(r.id)}>Cancel</button>}</td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
      <h3>Items I have <Req ids="R07 R12" /></h3>
      {loans.length === 0 ? <p className="muted">Nothing on loan.</p> : (
        <ul className="plain">{loans.map(l => (
          <li key={l.id} className={isOverdue(l, clock.date) ? 'overdue' : ''}>
            {l.itemId} · {name(l.itemId)}: due {l.dueOn}{l.dueBy ? ` by ${l.dueBy}` : ''}
            {isOverdue(l, clock.date) && <strong> — overdue: you can't reserve or borrow until it is returned (BR-04)</strong>}
          </li>
        ))}</ul>
      )}
      <h3>E-mails sent to me <Req ids="R11" /></h3>
      {notices.length === 0 ? <p className="muted">No notices.</p> : (
        <ul className="plain">{notices.map(n => <li key={n.key}>{n.sentAt.replace('T', ' ')} · {n.type} · {n.itemId} ({n.loanId})</li>)}</ul>
      )}
    </section>
  )
}
