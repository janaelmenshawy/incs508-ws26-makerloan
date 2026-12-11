// F6 Semester reports: R16 (period & manager access), R17 (usage), R18 (demand),
// R19 (overdue), R20 (lost and damaged), R21 (CSV export), R22 (no borrower PII).
import { categories } from './catalog.js'
import { isDateString, isoWeek, weeksInRange } from './dates.js'
import { CONDITIONS, ROLES, STATUSES } from './rules.js'
import { itemById } from './status.js'

export function canAccessReports(user) {
  return user?.role === ROLES.MANAGER
}

export function isValidPeriod(period) {
  return Boolean(period && isDateString(period.startDate) && isDateString(period.endDate) && period.startDate <= period.endDate)
}

function dayOf(timestamp) {
  return timestamp ? String(timestamp).slice(0, 10) : ''
}

function inPeriod(date, period) {
  return Boolean(date) && date >= period.startDate && date <= period.endDate
}

function csvCell(value) {
  let text = String(value ?? '')
  // Neutralise spreadsheet formulas, then quote per RFC 4180.
  if (/^[=+\-@]/.test(text)) text = `'${text}`
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function formatCsv(headers, rows) {
  const lines = [headers.map(csvCell).join(',')]
  for (const row of rows) lines.push(row.map(csvCell).join(','))
  return `${lines.join('\r\n')}\r\n`
}

// R17: check-outs per category per calendar week in the report period, plus total.
export function usageReport(state, period) {
  if (!isValidPeriod(period)) return { weeks: [], rows: [] }
  const weeks = weeksInRange(period.startDate, period.endDate)
  const catSet = new Set(categories(state))
  const counts = new Map()

  for (const loan of state.loans) {
    const day = dayOf(loan.checkedOutAt)
    if (!inPeriod(day, period)) continue
    const item = itemById(state, loan.itemId)
    const category = item?.category ?? 'Unknown'
    catSet.add(category)
    const week = isoWeek(day)
    if (!counts.has(category)) counts.set(category, new Map())
    const byWeek = counts.get(category)
    byWeek.set(week, (byWeek.get(week) ?? 0) + 1)
  }

  const rows = [...catSet].sort().map(category => {
    const map = counts.get(category)
    const byWeek = {}
    let total = 0
    for (const w of weeks) {
      const n = map?.get(w) ?? 0
      byWeek[w] = n
      total += n
    }
    return { category, byWeek, total }
  })

  return { weeks, rows }
}

export function usageReportCsv(report) {
  const headers = ['Category', ...report.weeks, 'Total']
  const matrix = report.rows.map(r => [r.category, ...report.weeks.map(w => r.byWeek[w] ?? 0), r.total])
  return formatCsv(headers, matrix)
}

// R18: items ranked by reservations + check-outs in the report period, highest first.
// A check-out that collects a reservation counts once.
export function demandReport(state, period) {
  if (!isValidPeriod(period)) return []
  const countedReservations = new Set()
  const counts = new Map()

  for (const r of state.reservations) {
    const day = dayOf(r.createdAt)
    if (!inPeriod(day, period)) continue
    countedReservations.add(r.id)
    counts.set(r.itemId, (counts.get(r.itemId) ?? 0) + 1)
  }

  for (const loan of state.loans) {
    const day = dayOf(loan.checkedOutAt)
    if (!inPeriod(day, period)) continue
    if (loan.reservationId && countedReservations.has(loan.reservationId)) continue
    counts.set(loan.itemId, (counts.get(loan.itemId) ?? 0) + 1)
  }

  return [...counts.entries()]
    .map(([itemId, count]) => {
      const item = itemById(state, itemId)
      return {
        itemId,
        name: item?.name ?? itemId,
        category: item?.category ?? 'Unknown',
        count,
      }
    })
    .sort((a, b) => b.count - a.count || a.itemId.localeCompare(b.itemId))
    .map((row, index) => ({ rank: index + 1, ...row }))
}

export function demandReportCsv(rows) {
  const headers = ['Rank', 'Item ID', 'Name', 'Category', 'Count']
  const matrix = rows.map(r => [r.rank, r.itemId, r.name, r.category, r.count])
  return formatCsv(headers, matrix)
}

// R19: per category, loans due in the report period, how many came back late, and how many are still out.
export function overdueReport(state, period) {
  if (!isValidPeriod(period)) return []
  const catSet = new Set(categories(state))
  const stats = new Map()

  for (const loan of state.loans) {
    if (!inPeriod(loan.dueOn, period)) continue
    const item = itemById(state, loan.itemId)
    const category = item?.category ?? 'Unknown'
    catSet.add(category)
    if (!stats.has(category)) stats.set(category, { due: 0, returnedLate: 0, stillOut: 0 })
    const entry = stats.get(category)
    entry.due += 1
    if (!loan.returnedAt) {
      entry.stillOut += 1
    } else if (dayOf(loan.returnedAt) > loan.dueOn) {
      entry.returnedLate += 1
    }
  }

  return [...catSet].sort().map(category => {
    const entry = stats.get(category) ?? { due: 0, returnedLate: 0, stillOut: 0 }
    return { category, ...entry }
  })
}

export function overdueReportCsv(rows) {
  const headers = ['Category', 'Loans due', 'Returned late', 'Still out']
  const matrix = rows.map(r => [r.category, r.due, r.returnedLate, r.stillOut])
  return formatCsv(headers, matrix)
}

// R20: items that became Lost (R11) or Out of service (R08) in the report period.
export function lostAndDamagedReport(state, period) {
  if (!isValidPeriod(period)) return []
  const rows = []

  // R11: items marked Lost through the BR-04 schedule.
  for (const notice of state.notices) {
    if (notice.type !== 'lost') continue
    const changedOn = notice.dueStep || dayOf(notice.sentAt)
    if (!inPeriod(changedOn, period)) continue
    const item = itemById(state, notice.itemId)
    rows.push({
      itemId: notice.itemId,
      name: item?.name ?? notice.itemId,
      category: item?.category ?? 'Unknown',
      assetNumber: item?.assetNumber ?? '',
      newStatus: STATUSES.LOST,
      changedOn,
      note: '',
    })
  }

  // R08: items checked in as Damaged or Incomplete (Out of service).
  for (const loan of state.loans) {
    if (!loan.returnedAt) continue
    if (loan.returnCondition !== CONDITIONS.DAMAGED && loan.returnCondition !== CONDITIONS.INCOMPLETE) continue
    const changedOn = dayOf(loan.returnedAt)
    if (!inPeriod(changedOn, period)) continue
    const item = itemById(state, loan.itemId)
    rows.push({
      itemId: loan.itemId,
      name: item?.name ?? loan.itemId,
      category: item?.category ?? 'Unknown',
      assetNumber: item?.assetNumber ?? '',
      newStatus: STATUSES.OUT_OF_SERVICE,
      changedOn,
      note: loan.returnNote ?? '',
    })
  }

  return rows.sort((a, b) =>
    a.changedOn.localeCompare(b.changedOn)
    || a.itemId.localeCompare(b.itemId)
    || a.newStatus.localeCompare(b.newStatus))
}

export function lostAndDamagedReportCsv(rows) {
  const headers = ['Item ID', 'Name', 'Category', 'Finance asset number', 'New status', 'Date changed', 'Check-in note']
  const matrix = rows.map(r => [r.itemId, r.name, r.category, r.assetNumber, r.newStatus, r.changedOn, r.note])
  return formatCsv(headers, matrix)
}
