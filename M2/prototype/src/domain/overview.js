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

const CSV_COLUMNS = [['id', 'Item ID'], ['name', 'Name'], ['category', 'Category'], ['status', 'Status'], ['holder', 'Holder'], ['holderId', 'Holder ID'], ['dueOn', 'Due date'], ['overdue', 'Overdue']]

function csvCell(value) {
  let text = String(value ?? '')
  // Neutralise spreadsheet formulas, then quote per RFC 4180.
  if (/^[=+\-@]/.test(text)) text = `'${text}`
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function toCsv(rows) {
  const lines = [CSV_COLUMNS.map(([, label]) => label).join(',')]
  for (const row of rows) lines.push(CSV_COLUMNS.map(([key]) => csvCell(key === 'overdue' ? (row.overdue ? 'yes' : 'no') : row[key])).join(','))
  return `${lines.join('\r\n')}\r\n`
}
