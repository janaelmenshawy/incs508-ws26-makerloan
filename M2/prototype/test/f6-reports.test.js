// F6 Semester reports: R16, R17, R18, R19, R20, R21, R22
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import { isoWeek } from '../src/domain/dates.js'
import { tick } from '../src/domain/overdue.js'
import {
  canAccessReports,
  demandReport,
  demandReportCsv,
  isValidPeriod,
  lostAndDamagedReport,
  lostAndDamagedReportCsv,
  overdueReport,
  overdueReportCsv,
  usageReport,
  usageReportCsv,
} from '../src/domain/reports.js'
import { ROLES } from '../src/domain/rules.js'
import { IDS, clockAt, must, seeded } from './helpers.js'

function emptyHistoryState() {
  const s = seeded()
  return { ...s, loans: [], reservations: [], notices: [] }
}

describe('R16 report period and manager-only access', () => {
  it('excludes a known loan outside the period and includes it when widened (SRS R16 test)', () => {
    let s = emptyHistoryState()
    s = must(s, 'checkOut', { actorId: IDS.samir, itemId: 'EK-001', borrowerId: IDS.leila }, clockAt('2026-10-10'))
    // Loan checked out 2026-10-10, due 2026-10-17.
    const narrow = { startDate: '2026-11-01', endDate: '2026-11-30' }
    assert.equal(usageReport(s, narrow).rows.find(r => r.category === 'Electronics kits').total, 0)
    assert.equal(demandReport(s, narrow).length, 0)
    assert.equal(overdueReport(s, narrow).find(r => r.category === 'Electronics kits').due, 0)

    const wide = { startDate: '2026-10-01', endDate: '2026-11-30' }
    assert.equal(usageReport(s, wide).rows.find(r => r.category === 'Electronics kits').total, 1)
    assert.equal(demandReport(s, wide).length, 1)
    assert.equal(overdueReport(s, wide).find(r => r.category === 'Electronics kits').due, 1)
  })

  it('restricts Reports screen to manager only (SRS R16 test)', () => {
    assert.equal(canAccessReports({ role: ROLES.MANAGER }), true)
    assert.equal(canAccessReports({ role: ROLES.ASSISTANT }), false)
    assert.equal(canAccessReports({ role: ROLES.STUDENT }), false)
    assert.equal(canAccessReports({ role: ROLES.STAFF }), false)
    assert.equal(canAccessReports({ role: ROLES.LECTURER }), false)

    const src = readFileSync(new URL('../src/screens/screens.js', import.meta.url), 'utf8')
    assert.match(src, /id: 'reports'[^\n]*roles: \[ROLES\.MANAGER\]/)
  })

  it('handles invalid or inverted periods safely', () => {
    const s = seeded()
    const bad = { startDate: '2026-12-31', endDate: '2026-11-01' }
    assert.equal(isValidPeriod(bad), false)
    assert.deepEqual(usageReport(s, bad), { weeks: [], rows: [] })
    assert.deepEqual(demandReport(s, bad), [])
    assert.deepEqual(overdueReport(s, bad), [])
    assert.deepEqual(lostAndDamagedReport(s, bad), [])
  })
})

describe('R17 usage report', () => {
  it('counts check-outs per category per calendar week and in total (SRS R17 test)', () => {
    let s = emptyHistoryState()
    // 2026-W02: Mon 2026-01-05 .. Sun 2026-01-11
    // 2026-W05: Mon 2026-01-26 .. Sun 2026-02-01
    assert.equal(isoWeek('2026-01-06'), '2026-W02')
    assert.equal(isoWeek('2026-01-27'), '2026-W05')

    s = must(s, 'checkOut', { actorId: IDS.samir, itemId: 'CA-001', borrowerId: IDS.leila }, clockAt('2026-01-05'))
    s = must(s, 'checkOut', { actorId: IDS.samir, itemId: 'CA-002', borrowerId: IDS.mariam }, clockAt('2026-01-06'))
    s = must(s, 'checkOut', { actorId: IDS.samir, itemId: 'CA-003', borrowerId: IDS.nadia }, clockAt('2026-01-08'))
    s = must(s, 'checkIn', { actorId: IDS.samir, itemId: 'CA-001', condition: 'Good' }, clockAt('2026-01-12'))
    s = must(s, 'checkOut', { actorId: IDS.samir, itemId: 'CA-001', borrowerId: IDS.leila }, clockAt('2026-01-27'))

    const full = usageReport(s, { startDate: '2026-01-05', endDate: '2026-02-01' })
    const camerasFull = full.rows.find(r => r.category === 'Cameras')
    assert.equal(camerasFull.byWeek['2026-W02'], 3)
    assert.equal(camerasFull.byWeek['2026-W05'], 1)
    assert.equal(camerasFull.total, 4)

    const beforeW5 = usageReport(s, { startDate: '2026-01-05', endDate: '2026-01-25' })
    const camerasBeforeW5 = beforeW5.rows.find(r => r.category === 'Cameras')
    assert.equal(camerasBeforeW5.total, 3)
  })
})

describe('R18 demand report', () => {
  it('ranks items highest first and counts a collected reservation once (SRS R18 test)', () => {
    let s = emptyHistoryState()
    // Item A (EK-001): reserved and then collected -> count 1
    s = must(s, 'reserve', { actorId: IDS.leila, itemId: 'EK-001', pickupDate: '2026-11-05' }, clockAt('2026-11-03'))
    s = must(s, 'checkOut', { actorId: IDS.samir, itemId: 'EK-001', borrowerId: IDS.leila }, clockAt('2026-11-05'))

    // Item B (EK-002): checked out twice without a reservation -> count 2
    s = must(s, 'checkOut', { actorId: IDS.samir, itemId: 'EK-002', borrowerId: IDS.mariam }, clockAt('2026-11-04'))
    s = must(s, 'checkIn', { actorId: IDS.samir, itemId: 'EK-002', condition: 'Good' }, clockAt('2026-11-06'))
    s = must(s, 'checkOut', { actorId: IDS.samir, itemId: 'EK-002', borrowerId: IDS.nadia }, clockAt('2026-11-10'))

    const rows = demandReport(s, { startDate: '2026-11-01', endDate: '2026-11-30' })
    assert.equal(rows.length, 2)
    assert.equal(rows[0].itemId, 'EK-002')
    assert.equal(rows[0].rank, 1)
    assert.equal(rows[0].count, 2)
    assert.equal(rows[0].category, 'Electronics kits')

    assert.equal(rows[1].itemId, 'EK-001')
    assert.equal(rows[1].rank, 2)
    assert.equal(rows[1].count, 1)
  })
})

describe('R19 overdue report', () => {
  it('counts loans due, returned late, and still out per category (SRS R19 test)', () => {
    let s = emptyHistoryState()
    // Seed 4 laptop loans due in November 2026 (student loans = 7 days):
    // 1. LP-001: checked out Nov 1, due Nov 8, returned Nov 7 (on time)
    s = must(s, 'checkOut', { actorId: IDS.samir, itemId: 'LP-001', borrowerId: IDS.leila }, clockAt('2026-11-01'))
    s = must(s, 'checkIn', { actorId: IDS.samir, itemId: 'LP-001', condition: 'Good' }, clockAt('2026-11-07'))

    // 2. LP-001: checked out Nov 8, due Nov 15, returned Nov 17 (late)
    s = must(s, 'checkOut', { actorId: IDS.samir, itemId: 'LP-001', borrowerId: IDS.mariam }, clockAt('2026-11-08'))
    s = must(s, 'checkIn', { actorId: IDS.samir, itemId: 'LP-001', condition: 'Good' }, clockAt('2026-11-17'))

    // 3. LP-002: checked out Nov 2, due Nov 9, returned Nov 12 (late)
    s = must(s, 'checkOut', { actorId: IDS.samir, itemId: 'LP-002', borrowerId: IDS.omar }, clockAt('2026-11-02'))
    s = must(s, 'checkIn', { actorId: IDS.samir, itemId: 'LP-002', condition: 'Good' }, clockAt('2026-11-12'))

    // 4. LP-002: checked out Nov 18, due Nov 25, still out
    s = must(s, 'checkOut', { actorId: IDS.samir, itemId: 'LP-002', borrowerId: IDS.leila }, clockAt('2026-11-18'))

    const rows = overdueReport(s, { startDate: '2026-11-01', endDate: '2026-11-30' })
    const laptops = rows.find(r => r.category === 'Laptops')
    assert.equal(laptops.due, 4)
    assert.equal(laptops.returnedLate, 2)
    assert.equal(laptops.stillOut, 1)
  })
})

describe('R20 lost-and-damaged report', () => {
  it('lists items marked Lost (BR-04) and Damaged (R08) in period, excluding earlier ones (SRS R20 test)', () => {
    let s = emptyHistoryState()
    // Earlier damaged check-in BEFORE the report period (should NOT appear)
    s = must(s, 'checkOut', { actorId: IDS.samir, itemId: 'TR-001', borrowerId: IDS.leila }, clockAt('2026-10-01'))
    s = must(s, 'checkIn', { actorId: IDS.samir, itemId: 'TR-001', condition: 'Damaged', note: 'Old scratch' }, clockAt('2026-10-05'))

    // In-period Lost item via BR-04 (checked out Nov 1, due Nov 8, Lost 21 days later on Nov 29)
    s = must(s, 'checkOut', { actorId: IDS.samir, itemId: 'CA-001', borrowerId: IDS.omar }, clockAt('2026-11-01'))
    s = tick(s, clockAt('2026-11-29'))

    // In-period Damaged check-in with note on Nov 15
    s = must(s, 'checkOut', { actorId: IDS.samir, itemId: 'LP-001', borrowerId: IDS.mariam }, clockAt('2026-11-10'))
    s = must(s, 'checkIn', { actorId: IDS.samir, itemId: 'LP-001', condition: 'Damaged', note: 'Cracked screen' }, clockAt('2026-11-15'))

    const rows = lostAndDamagedReport(s, { startDate: '2026-11-01', endDate: '2026-11-30' })
    assert.equal(rows.length, 2)

    const damaged = rows.find(r => r.itemId === 'LP-001')
    assert.equal(damaged.name, 'ThinkPad laptop')
    assert.equal(damaged.category, 'Laptops')
    assert.equal(damaged.assetNumber, 'FIN-LP001')
    assert.equal(damaged.newStatus, 'Out of service')
    assert.equal(damaged.changedOn, '2026-11-15')
    assert.equal(damaged.note, 'Cracked screen')

    const lost = rows.find(r => r.itemId === 'CA-001')
    assert.equal(lost.name, 'Canon EOS R50 camera')
    assert.equal(lost.category, 'Cameras')
    assert.equal(lost.assetNumber, 'FIN-CA001')
    assert.equal(lost.newStatus, 'Lost')
    assert.equal(lost.changedOn, '2026-11-29')
    assert.equal(lost.note, '')

    // Seeded LP-003 (Out of service before period) and TR-001 (October) are excluded.
    assert.equal(rows.some(r => r.itemId === 'LP-003' || r.itemId === 'TR-001'), false)
  })
})

describe('R21 CSV exports for F6 reports and item overview', () => {
  it('exports each report with the exact headers and rows shown on screen (SRS R21 test)', () => {
    let s = emptyHistoryState()
    s = must(s, 'checkOut', { actorId: IDS.samir, itemId: 'CA-001', borrowerId: IDS.leila }, clockAt('2026-11-10'))
    s = must(s, 'checkIn', { actorId: IDS.samir, itemId: 'CA-001', condition: 'Damaged', note: 'Lens, "scratched"' }, clockAt('2026-11-12'))
    const period = { startDate: '2026-11-09', endDate: '2026-11-15' }

    const u = usageReport(s, period)
    const uCsv = usageReportCsv(u).trim().split('\r\n')
    assert.equal(uCsv[0], `Category,${u.weeks.join(',')},Total`)
    assert.equal(uCsv.length, u.rows.length + 1)

    const d = demandReport(s, period)
    const dCsv = demandReportCsv(d).trim().split('\r\n')
    assert.equal(dCsv[0], 'Rank,Item ID,Name,Category,Count')
    assert.equal(dCsv.length, d.length + 1)

    const o = overdueReport(s, period)
    const oCsv = overdueReportCsv(o).trim().split('\r\n')
    assert.equal(oCsv[0], 'Category,Loans due,Returned late,Still out')
    assert.equal(oCsv.length, o.length + 1)

    const ld = lostAndDamagedReport(s, period)
    const ldCsv = lostAndDamagedReportCsv(ld).trim().split('\r\n')
    assert.equal(ldCsv[0], 'Item ID,Name,Category,Finance asset number,New status,Date changed,Check-in note')
    assert.equal(ldCsv.length, ld.length + 1)
    assert.match(ldCsv[1], /"Lens, ""scratched"""/)

    // Desk assistant sees no export button on Item overview.
    const overviewSrc = readFileSync(new URL('../src/screens/Overview.jsx', import.meta.url), 'utf8')
    assert.match(overviewSrc, /user\.role === ROLES\.MANAGER && <button[^>]*onClick=\{exportCsv\}/)
  })
})

describe('R22 no borrower names or university IDs in reports or CSVs', () => {
  it('contains zero borrower names or university IDs across all four reports and CSV files (SRS R22 test)', () => {
    let s = emptyHistoryState()
    // Three named borrowers across all four reports:
    // Leila Hassan (s1001), Omar Nabil (s1002), Nadia Salem (st2001)
    s = must(s, 'reserve', { actorId: IDS.leila, itemId: 'EK-001', pickupDate: '2026-11-05' }, clockAt('2026-11-03'))
    s = must(s, 'checkOut', { actorId: IDS.samir, itemId: 'EK-001', borrowerId: IDS.leila }, clockAt('2026-11-05'))
    s = must(s, 'checkIn', { actorId: IDS.samir, itemId: 'EK-001', condition: 'Damaged', note: 'Bent pin' }, clockAt('2026-11-14'))

    s = must(s, 'checkOut', { actorId: IDS.samir, itemId: 'CA-001', borrowerId: IDS.omar }, clockAt('2026-11-01'))
    s = tick(s, clockAt('2026-11-29'))

    s = must(s, 'checkOut', { actorId: IDS.samir, itemId: 'LP-001', borrowerId: IDS.nadia }, clockAt('2026-11-10'))

    const period = { startDate: '2026-11-01', endDate: '2026-11-30' }
    const u = usageReport(s, period)
    const d = demandReport(s, period)
    const o = overdueReport(s, period)
    const ld = lostAndDamagedReport(s, period)

    const outputs = [
      JSON.stringify(u),
      usageReportCsv(u),
      JSON.stringify(d),
      demandReportCsv(d),
      JSON.stringify(o),
      overdueReportCsv(o),
      JSON.stringify(ld),
      lostAndDamagedReportCsv(ld),
    ]

    const forbidden = ['Leila', 'Hassan', 's1001', 'Omar', 'Nabil', 's1002', 'Nadia', 'Salem', 'st2001']
    for (const out of outputs) {
      for (const token of forbidden) {
        assert.equal(out.includes(token), false, `Found forbidden borrower PII "${token}" in report output`)
      }
    }
  })
})
