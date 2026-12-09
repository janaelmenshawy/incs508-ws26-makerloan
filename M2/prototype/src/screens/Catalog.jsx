// F1: R01 (manager add/edit), R02 (search, filter, status, next free date), R03 (search timing).
import { useMemo, useState } from 'react'
import { categories, searchItems, searchItemsTimed } from '../domain/catalog.js'
import { CONDITIONS, LOAN_TYPES, ROLES } from '../domain/rules.js'
import { withGeneratedItems } from '../domain/seed.js'
import { store, useStore } from '../state/useStore.js'
import { Field, Outcome, Req, ScreenHeader, StatusPill } from '../ui/components.jsx'

const BLANK = { id: '', name: '', category: '', loanType: LOAN_TYPES.TAKE_HOME, safetyRelevant: false, condition: CONDITIONS.GOOD, assetNumber: '' }

function ItemForm({ user, initial, isNew, onDone }) {
  const { state } = useStore()
  const [form, setForm] = useState(initial)
  const [outcome, setOutcome] = useState(null)
  const set = (key, value) => setForm(f => ({ ...f, [key]: value }))
  function onCategory(value) {
    // BR-05: categories the safety officer lists are pre-flagged as safety-relevant.
    setForm(f => ({ ...f, category: value, safetyRelevant: f.safetyRelevant || state.settings['BR-05'].categories.includes(value) }))
  }
  function submit(e) {
    e.preventDefault()
    const out = store.dispatch('saveItem', { actorId: user.id, item: form, isNew })
    setOutcome(out.ok ? { ok: true, text: `Saved ${out.result.id}.` } : out)
    if (out.ok) onDone(out.result.id)
  }
  return (
    <form className="card form-grid" onSubmit={submit} aria-label={isNew ? 'Add item' : 'Edit item'}>
      <h3>{isNew ? 'Add item' : `Edit ${initial.id}`} <Req ids="R01" /></h3>
      <Field label="Item ID"><input value={form.id} onChange={e => set('id', e.target.value)} disabled={!isNew} required /></Field>
      <Field label="Name"><input value={form.name} onChange={e => set('name', e.target.value)} required /></Field>
      <Field label="Category">
        <input list="category-list" value={form.category} onChange={e => onCategory(e.target.value)} required />
        <datalist id="category-list">{categories(state).map(c => <option key={c} value={c} />)}</datalist>
      </Field>
      <Field label="Loan type">
        <select value={form.loanType} onChange={e => set('loanType', e.target.value)}>
          <option value={LOAN_TYPES.TAKE_HOME}>Take-home</option>
          <option value={LOAN_TYPES.MAKERSPACE_ONLY}>Makerspace-only</option>
        </select>
      </Field>
      <Field label="Condition">
        <select value={form.condition} onChange={e => set('condition', e.target.value)}>
          {Object.values(CONDITIONS).map(c => <option key={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="Finance asset number" hint="Typed by hand. No live link to the finance register (SRS 3.3).">
        <input value={form.assetNumber} onChange={e => set('assetNumber', e.target.value)} required />
      </Field>
      <label className="check"><input type="checkbox" checked={form.safetyRelevant} onChange={e => set('safetyRelevant', e.target.checked)} /> Safety-relevant (needs a briefing, BR-05)</label>
      <div className="actions">
        <button type="submit" className="primary">Save</button>
        <button type="button" onClick={() => onDone(null)}>Cancel</button>
      </div>
      <Outcome outcome={outcome} />
    </form>
  )
}

function Benchmark() {
  const { state, clock } = useStore()
  const [result, setResult] = useState(null)
  function runBenchmark() {
    const big = withGeneratedItems(state, 2000)
    const times = []
    for (let n = 0; n < 100; n++) {
      const t0 = performance.now()
      searchItems(big, { query: n % 2 ? `item ${n}` : '', category: n % 3 ? '' : 'Cameras' }, clock.date)
      times.push(performance.now() - t0)
    }
    times.sort((a, b) => a - b)
    setResult({ p95: times[94], max: times[99] })
  }
  return (
    <div className="benchmark">
      <button type="button" onClick={runBenchmark}>Run search benchmark: 2,000 items × 100 searches <Req ids="R03" /></button>
      {result && <span role="status">95th percentile {result.p95.toFixed(2)} ms, max {result.max.toFixed(2)} ms (target ≤ 2,000 ms)</span>}
    </div>
  )
}

export default function Catalog({ user }) {
  const { state, clock } = useStore()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [editing, setEditing] = useState(null) // null | { item, isNew }
  const isManager = user.role === ROLES.MANAGER

  const { results, timing } = useMemo(() => searchItemsTimed(state, { query, category }, clock.date), [state, query, category, clock.date])

  return (
    <section>
      <ScreenHeader title="Catalog" reqs="R01 R02 R03">Search by name or ID, or filter by category. Items that aren't Available show when they should be free again.</ScreenHeader>
      <div className="toolbar">
        <Field label="Search"><input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="e.g. camera" /></Field>
        <Field label="Category">
          <select value={category} onChange={e => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {categories(state).map(c => <option key={c}>{c}</option>)}
          </select>
        </Field>
        {isManager && <button type="button" className="primary" onClick={() => setEditing({ item: BLANK, isNew: true })}>Add item</button>}
      </div>
      {editing && <ItemForm user={user} initial={editing.item} isNew={editing.isNew} onDone={() => setEditing(null)} />}
      <p className="muted small">{results.length} result(s) in {timing.toFixed(1)} ms <Req ids="R03" /></p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>ID</th><th>Name</th><th>Category</th><th>Loan type</th><th>Status <Req ids="R02" /></th><th>Next free</th>{isManager && <th>Asset no.</th>}{isManager && <th />}</tr></thead>
          <tbody>
            {results.map(({ item, status, nextFree }) => (
              <tr key={item.id}>
                <td className="mono">{item.id}</td>
                <td>{item.name}{item.safetyRelevant && <span className="tag" title="Needs a valid safety briefing (BR-05)">safety</span>}</td>
                <td>{item.category}</td>
                <td>{item.loanType === LOAN_TYPES.TAKE_HOME ? 'Take-home' : 'Makerspace-only'}</td>
                <td><StatusPill status={status} /></td>
                <td>{status === 'Available' ? '—' : nextFree ?? 'unknown'}</td>
                {isManager && <td className="mono">{item.assetNumber}</td>}
                {isManager && <td><button type="button" onClick={() => setEditing({ item, isNew: false })}>Edit</button></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Benchmark />
    </section>
  )
}
