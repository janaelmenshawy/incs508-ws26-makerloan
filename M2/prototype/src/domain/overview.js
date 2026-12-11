// F3 Item overview (R09): every item with status, holder and due date; filters. R21: CSV export.
import { isOverdue } from './policy.js'
import { itemStatus, openLoanFor, userById } from './status.js'

export function overviewRows(state, today, { status = '', category = '', overdue = false } = {}) {
  const rows = []
  for (const item of state.items) {
    const loan = openLoanFor(state, item.id)
    const row = {
      id: item.id,
      name: item.name,
      category: item.category,
      status: itemStatus(state, item, today),
      holder: loan ? userById(state, loan.borrowerId)?.name ?? loan.borrowerId : '',
      holderId: loan?.borrowerId ?? '',
      dueOn: loan?.dueOn ?? '',
      overdue: Boolean(loan && isOverdue(loan, today)),
    }
    if (status && row.status !== status) continue
    if (category && row.category !== category) continue
    if (overdue && !row.overdue) continue
    rows.push(row)
  }
  return rows
}

function csvCell(value) {
  let text = String(value ?? '')
  // Neutralise spreadsheet formulas, then quote per RFC 4180.
  if (/^[=+\-@]/.test(text)) text = `'${text}`
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

// R21: one column list for the screen and the CSV file, so they always show the same rows and columns.
export const OVERVIEW_COLUMNS = ['Item ID', 'Name', 'Category', 'Status', 'Holder', 'Due']

export function overviewTable(rows) {
  return {
    columns: OVERVIEW_COLUMNS,
    rows: rows.map(r => [r.id, r.name, r.category, r.status, r.holder ? `${r.holder} (${r.holderId})` : '', r.dueOn + (r.overdue ? ' · overdue' : '')]),
  }
}

export function toCsv(rows) {
  const table = overviewTable(rows)
  return `${[table.columns, ...table.rows].map(cells => cells.map(csvCell).join(',')).join('\r\n')}\r\n`
}
