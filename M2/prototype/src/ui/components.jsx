// Small shared UI pieces used by every screen.
// Traceability marker: which SRS requirement a control demonstrates.
export function Req({ ids }) {
  return <span className="req-group">{ids.split(' ').map(id => <span key={id} className="req" title={`SRS requirement ${id}`}>{id}</span>)}</span>
}

export function ScreenHeader({ title, reqs, children }) {
  return (
    <header className="screen-header">
      <h2>{title} <Req ids={reqs} /></h2>
      {children && <p className="muted">{children}</p>}
    </header>
  )
}

// Shows the outcome of the last command: a confirmation, or a refusal naming its rule (SRS 3.1).
export function Outcome({ outcome }) {
  if (!outcome) return null
  return (
    <p role={outcome.ok ? 'status' : 'alert'} className={outcome.ok ? 'notice ok' : 'notice error'}>
      {outcome.ok ? outcome.text : outcome.message}
    </p>
  )
}

export function StatusPill({ status }) {
  return <span className={`pill pill-${status.toLowerCase().replace(/\s+/g, '-')}`}>{status}</span>
}

export function Field({ label, children, hint }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small className="muted">{hint}</small>}
    </label>
  )
}
