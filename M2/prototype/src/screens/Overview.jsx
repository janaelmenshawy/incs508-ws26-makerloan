// F3 R09: every item with status, holder and due date; filters. R21: manager CSV export.
import { useState } from 'react'
import { categories } from '../domain/catalog.js'
import { overviewRows, overviewTable, toCsv } from '../domain/overview.js'
import { ROLES, STATUSES } from '../domain/rules.js'
import { useStore } from '../state/useStore.js'
import { Field, Req, ScreenHeader, StatusPill } from '../ui/components.jsx'

export default function Overview({ user }) {
  const { state, clock } = useStore()
  const [filters, setFilters] = useState({ status: '', category: '', overdue: false })
  const rows = overviewRows(state, clock.date, filters)
  const table = overviewTable(rows)
  const set = (k, v) => setFilters(f => ({ ...f, [k]: v }))

  function exportCsv() {
    const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `makerloan-items-${clock.date}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section>
      <ScreenHeader title="Item overview" reqs="R09">Where every item is, who has it and when it's due.</ScreenHeader>
      <div className="toolbar">
        <Field label="Status">
          <select value={filters.status} onChange={e => set('status', e.target.value)}>
            <option value="">All statuses</option>
            {Object.values(STATUSES).map(s => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Category">
          <select value={filters.category} onChange={e => set('category', e.target.value)}>
            <option value="">All categories</option>
            {categories(state).map(c => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <label className="check"><input type="checkbox" checked={filters.overdue} onChange={e => set('overdue', e.target.checked)} /> Overdue only</label>
        {user.role === ROLES.MANAGER && <button type="button" className="primary" onClick={exportCsv}>Export CSV <Req ids="R21" /></button>}
      </div>
      <p className="muted small">{rows.length} item(s)</p>
      <div className="table-wrap"><table>
        <thead><tr>{table.columns.map(c => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>{rows.map((r, n) => (
          <tr key={r.id} className={r.overdue ? 'overdue' : ''}>
            <td className="mono">{table.rows[n][0]}</td><td>{table.rows[n][1]}</td><td>{table.rows[n][2]}</td><td><StatusPill status={r.status} /></td>
            <td>{table.rows[n][4]}</td><td>{table.rows[n][5]}</td>
          </tr>
        ))}</tbody>
      </table></div>
    </section>
  )
}
