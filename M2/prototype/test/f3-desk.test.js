// F3: R07, R08, R09, R10
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import { searchItems } from '../src/domain/catalog.js'
import { holdings } from '../src/domain/eligibility.js'
import { OVERVIEW_COLUMNS, overviewRows, overviewTable, toCsv } from '../src/domain/overview.js'
import { tick } from '../src/domain/overdue.js'
import { IDS, TODAY, clockAt, must, plus, run, seeded } from './helpers.js'

describe('R07 check-out', () => {
  it('records borrower, assistant, time and BR-01 due date (SRS R07 test)', () => {
    const out = run(seeded(), 'checkOut', { actorId: IDS.samir, itemId: 'EK-001', borrowerId: IDS.leila })
    assert.equal(out.ok, true)
    assert.equal(out.result.borrowerId, IDS.leila)
    assert.equal(out.result.assistantId, IDS.samir)
    assert.equal(out.result.checkedOutAt, `${TODAY}T10:00`)
    assert.equal(out.result.dueOn, plus(7))
  })
  it('uses staff 14 days, lecturer 28 days (BR-01)', () => {
    const s = seeded()
    assert.equal(run(s, 'checkOut', { actorId: IDS.samir, itemId: 'EK-001', borrowerId: IDS.nadia }).result.dueOn, plus(14))
    assert.equal(run(s, 'checkOut', { actorId: IDS.samir, itemId: 'EK-001', borrowerId: IDS.lea }).result.dueOn, plus(28))
  })
  it('makerspace-only items are due the same day by desk closing', () => {
    const out = run(seeded(), 'checkOut', { actorId: IDS.samir, itemId: 'MI-002', borrowerId: IDS.leila })
    assert.equal(out.result.dueOn, TODAY)
    assert.equal(out.result.dueBy, '18:00')
  })
  it('accepts IDs with different case and whitespace (scanner input)', () => {
    assert.equal(run(seeded(), 'checkOut', { actorId: IDS.samir, itemId: '  ek-001 ', borrowerId: ' s1001 ' }).ok, true)
  })
  it('collects the borrower\'s own reservation and blocks someone else\'s held item', () => {
    const s = seeded()
    const other = run(s, 'checkOut', { actorId: IDS.samir, itemId: 'VR-001', borrowerId: IDS.nadia })
    assert.equal(other.rule, 'R24')
    assert.match(other.message, /reserv/)
    const own = run(s, 'checkOut', { actorId: IDS.samir, itemId: 'VR-001', borrowerId: IDS.leila })
    assert.equal(own.ok, true)
    assert.equal(own.state.reservations.find(r => r.id === 'RES-1').status, 'Collected')
  })
  it('refuses when the loan would run into a future reservation by someone else', () => {
    const out = run(seeded(), 'checkOut', { actorId: IDS.samir, itemId: 'VR-002', borrowerId: IDS.leila })
    assert.equal(out.rule, 'R24')
  })
  it('refuses unknown IDs, items on loan, Out of service items and non-desk users', () => {
    const s = seeded()
    assert.equal(run(s, 'checkOut', { actorId: IDS.samir, itemId: 'XX-1', borrowerId: IDS.leila }).ok, false)
    assert.equal(run(s, 'checkOut', { actorId: IDS.samir, itemId: 'EK-001', borrowerId: 'nobody' }).ok, false)
    assert.equal(run(s, 'checkOut', { actorId: IDS.samir, itemId: 'EK-001', borrowerId: IDS.samir }).ok, false)
    assert.match(run(s, 'checkOut', { actorId: IDS.samir, itemId: 'CA-002', borrowerId: IDS.leila }).message, /already on loan/)
    assert.match(run(s, 'checkOut', { actorId: IDS.samir, itemId: 'LP-003', borrowerId: IDS.leila }).message, /out of service/)
    assert.equal(run(s, 'checkOut', { actorId: IDS.leila, itemId: 'EK-001', borrowerId: IDS.leila }).ok, false)
  })
})

describe('R07 collected reservation', () => {
  it('counts once against BR-02 and is not released later (SRS R07 and R23 tests)', () => {
    const before = holdings(seeded(), IDS.leila) // RES-1 only
    const s = must(seeded(), 'checkOut', { actorId: IDS.samir, itemId: 'VR-001', borrowerId: IDS.leila })
    assert.equal(holdings(s, IDS.leila), before)
    assert.equal(tick(s, clockAt(plus(2))).reservations.find(r => r.id === 'RES-1').status, 'Collected')
  })
})

describe('R24 check-out refusals', () => {
  it('(a) refuses a student at the BR-02 maximum, naming BR-02', () => {
    const out = run(seeded(), 'checkOut', { actorId: IDS.samir, itemId: 'EK-001', borrowerId: IDS.karim })
    assert.equal(out.rule, 'BR-02')
  })
  it('(c) refuses a loan that would reach a pickup date 3 days away', () => {
    const s = must(seeded(), 'reserve', { actorId: IDS.leila, itemId: 'EK-001', pickupDate: plus(3) })
    const out = run(s, 'checkOut', { actorId: IDS.samir, itemId: 'EK-001', borrowerId: IDS.mariam })
    assert.equal(out.rule, 'R24')
    assert.match(out.message, /reserved/)
  })
  it("(b) refuses an item reserved by another borrower for today, saying it's reserved", () => {
    const out = run(seeded(), 'checkOut', { actorId: IDS.samir, itemId: 'VR-001', borrowerId: IDS.nadia })
    assert.equal(out.rule, 'R24')
    assert.match(out.message, /reserved/)
  })
  it('(d) the same item checks out to the borrower who reserved it (R07)', () => {
    assert.equal(run(seeded(), 'checkOut', { actorId: IDS.samir, itemId: 'VR-001', borrowerId: IDS.leila }).ok, true)
  })
})

describe('R08 check-in', () => {
  it('Good -> Available; Damaged with note -> Out of service (SRS R08 test)', () => {
    let s = must(seeded(), 'checkIn', { actorId: IDS.samir, itemId: 'CA-002', condition: 'Good' }, clockAt(TODAY, '15:00'))
    s = must(s, 'checkIn', { actorId: IDS.samir, itemId: 'LP-001', condition: 'Damaged', note: 'Cracked hinge' }, clockAt(TODAY, '15:00'))
    assert.equal(searchItems(s, { query: 'CA-002' }, TODAY)[0].status, 'Available')
    assert.equal(searchItems(s, { query: 'LP-001' }, TODAY)[0].status, 'Out of service')
    const loan = s.loans.find(l => l.itemId === 'LP-001')
    assert.equal(loan.returnNote, 'Cracked hinge')
    assert.equal(loan.returnedAt, `${TODAY}T15:00`)
  })
  it('Incomplete -> Out of service; refuses items not on loan and bad conditions', () => {
    const s = seeded()
    assert.equal(searchItems(must(s, 'checkIn', { actorId: IDS.samir, itemId: 'LP-001', condition: 'Incomplete' }), { query: 'LP-001' }, TODAY)[0].status, 'Out of service')
    assert.match(run(s, 'checkIn', { actorId: IDS.samir, itemId: 'EK-001', condition: 'Good' }).message, /not on loan/)
    assert.equal(run(s, 'checkIn', { actorId: IDS.samir, itemId: 'LP-001', condition: 'Fine' }).ok, false)
  })
})

describe('R09 item overview and R21 CSV', () => {
  it('overdue filter shows only loans past their due date; CSV has the same rows (SRS R09 test)', () => {
    const rows = overviewRows(seeded(), TODAY, { overdue: true })
    assert.deepEqual(rows.map(r => r.id), ['CA-001'])
    assert.equal(rows[0].holderId, IDS.omar)
    const csv = toCsv(rows).trim().split('\r\n')
    assert.equal(csv.length, 2)
    assert.match(csv[1], /^CA-001,/)
  })
  it('R21: the CSV has exactly the columns and rows the screen shows', () => {
    const rows = overviewRows(seeded(), TODAY, {})
    const csv = toCsv(rows).trim().split('\r\n')
    assert.equal(csv[0], OVERVIEW_COLUMNS.join(','))
    assert.equal(csv.length, rows.length + 1)
    assert.equal(overviewTable(rows).rows.length, rows.length)
    assert.ok(overviewTable(rows).rows.every(cells => cells.length === OVERVIEW_COLUMNS.length))
    const overdue = overviewTable(overviewRows(seeded(), TODAY, { overdue: true })).rows[0]
    assert.match(overdue[5], /overdue$/)
    assert.match(overdue[4], /Omar Nabil \(s1002\)/)
  })
  it('filters by status and category and lists every item unfiltered', () => {
    const s = seeded()
    assert.equal(overviewRows(s, TODAY).length, s.items.length)
    assert.ok(overviewRows(s, TODAY, { status: 'On loan' }).every(r => r.status === 'On loan'))
    assert.ok(overviewRows(s, TODAY, { category: 'Laptops' }).every(r => r.category === 'Laptops'))
  })
  it('escapes commas, quotes and formula prefixes in CSV', () => {
    const csv = toCsv([{ id: 'X', name: 'Kit, "large"', category: '=cmd', status: 'Available', holder: '', holderId: '', dueOn: '', overdue: false }])
    assert.match(csv, /"Kit, ""large"""/)
    assert.match(csv, /'=cmd/)
  })
  it('the overview screen is restricted to desk assistants and the manager', () => {
    const src = readFileSync(new URL('../src/screens/screens.js', import.meta.url), 'utf8')
    assert.match(src, /id: 'overview'[^\n]*roles: \[ROLES\.ASSISTANT, ROLES\.MANAGER\]/)
  })
})

describe('R10 free browser app (constraint)', () => {
  it('uses only MIT-licensed npm dependencies', () => {
    const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
    for (const name of Object.keys(pkg.dependencies)) {
      const path = new URL(`../node_modules/${name}/package.json`, import.meta.url)
      if (!existsSync(path)) continue
      assert.equal(JSON.parse(readFileSync(path, 'utf8')).license, 'MIT', name)
    }
  })
})
