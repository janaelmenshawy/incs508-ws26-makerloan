// F4: R11, R12, R13
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { searchItems } from '../src/domain/catalog.js'
import { addDays } from '../src/domain/dates.js'
import { tick } from '../src/domain/overdue.js'
import { noticeSchedule } from '../src/domain/policy.js'
import { IDS, TODAY, clockAt, must, plus, run, seeded } from './helpers.js'

const noticesFor = (s, loanId) => s.notices.filter(n => n.loanId === loanId).map(n => `${n.type}@${n.dueStep}`)

describe('R11 BR-04 notice schedule', () => {
  it('moves the clock across a loan: each step on the right day, Lost on the threshold day (SRS R11 test)', () => {
    let s = must(seeded(), 'checkOut', { actorId: IDS.samir, itemId: 'EK-001', borrowerId: IDS.leila })
    const loan = s.loans.at(-1)
    const due = loan.dueOn
    for (let d = 1; d <= 30; d++) s = tick(s, clockAt(addDays(TODAY, d)))
    assert.deepEqual(noticesFor(s, loan.id), [
      `reminder@${addDays(due, -1)}`,
      `overdue@${addDays(due, 1)}`,
      `overdue-repeat@${addDays(due, 4)}`,
      `overdue-repeat@${addDays(due, 7)}`,
      `overdue-repeat@${addDays(due, 10)}`,
      `overdue-repeat@${addDays(due, 13)}`,
      `overdue-repeat@${addDays(due, 16)}`,
      `overdue-repeat@${addDays(due, 19)}`,
      `lost@${addDays(due, 21)}`,
    ])
    const lost = s.notices.find(n => n.loanId === loan.id && n.type === 'lost')
    assert.equal(lost.to, IDS.richter)
    assert.ok(s.notices.filter(n => n.loanId === loan.id && n.type !== 'lost').every(n => n.to === IDS.leila && n.channel === 'e-mail'))
  })
  it('item turns Lost exactly on the threshold day, not the day before', () => {
    const s = seeded() // LON-1 due 25 Nov -> lost 16 Dec
    assert.equal(searchItems(tick(s, clockAt('2026-12-15')), { query: 'CA-001' }, '2026-12-15')[0].status, 'On loan')
    assert.equal(searchItems(tick(s, clockAt('2026-12-16')), { query: 'CA-001' }, '2026-12-16')[0].status, 'Lost')
  })
  it('is idempotent: re-running and jumping the clock never duplicates notices', () => {
    const jumped = tick(seeded(), clockAt('2027-01-31'))
    let stepped = seeded()
    for (let d = TODAY; d <= '2027-01-31'; d = addDays(d, 1)) stepped = tick(tick(stepped, clockAt(d)), clockAt(d))
    const keys = s => s.notices.map(n => n.key).sort()
    assert.deepEqual(keys(jumped), keys(stepped))
    assert.equal(new Set(keys(jumped)).size, jumped.notices.length)
  })
  it('stops notices once the item is returned', () => {
    let s = must(seeded(), 'checkIn', { actorId: IDS.samir, itemId: 'CA-001', condition: 'Good' })
    const count = s.notices.length
    s = tick(s, clockAt('2027-01-31'))
    assert.equal(s.notices.filter(n => n.loanId === 'LON-1').length, s.notices.slice(0, count).filter(n => n.loanId === 'LON-1').length)
  })
  it('a Lost item that comes back in Good condition becomes Available (Appendix B)', () => {
    let s = tick(seeded(), clockAt('2026-12-16'))
    s = must(s, 'checkIn', { actorId: IDS.samir, itemId: 'CA-001', condition: 'Good' }, clockAt('2026-12-16'))
    assert.equal(searchItems(s, { query: 'CA-001' }, '2026-12-16')[0].status, 'Available')
  })
  it('a same-day makerspace-only loan gets no reminder before it starts', () => {
    const s = must(seeded(), 'checkOut', { actorId: IDS.samir, itemId: 'MI-002', borrowerId: IDS.leila })
    assert.equal(noticeSchedule(s.loans.at(-1)).some(x => x.type === 'reminder'), false)
  })
})

describe('R12 overdue block', () => {
  it('refuses reservation and check-out until the late item is checked in (SRS R12 test)', () => {
    let s = seeded()
    const r = run(s, 'reserve', { actorId: IDS.omar, itemId: 'EK-001', pickupDate: plus(1) })
    const c = run(s, 'checkOut', { actorId: IDS.samir, itemId: 'EK-001', borrowerId: IDS.omar })
    assert.equal(r.rule, 'BR-04')
    assert.equal(c.rule, 'BR-04')
    assert.equal(r.message, 'Not allowed: you still have an overdue item (BR-04).')
    s = must(s, 'checkIn', { actorId: IDS.samir, itemId: 'CA-001', condition: 'Good' })
    assert.equal(run(s, 'reserve', { actorId: IDS.omar, itemId: 'EK-001', pickupDate: plus(1) }).ok, true)
    assert.equal(run(s, 'checkOut', { actorId: IDS.samir, itemId: 'EK-002', borrowerId: IDS.omar }).ok, true)
  })
  it('blocks from 1 day after the due date, not on the due date itself', () => {
    let s = must(seeded(), 'checkOut', { actorId: IDS.samir, itemId: 'EK-001', borrowerId: IDS.leila })
    const due = s.loans.at(-1).dueOn
    s = tick(s, clockAt(due))
    assert.equal(run(s, 'reserve', { actorId: IDS.leila, itemId: 'EK-002', pickupDate: due }, clockAt(due)).ok, true)
    assert.equal(run(s, 'reserve', { actorId: IDS.leila, itemId: 'EK-002', pickupDate: addDays(due, 1) }, clockAt(addDays(due, 1))).rule, 'BR-04')
  })
})

describe('R13 rule settings', () => {
  it('a new student period applies to the next check-out, the old loan keeps its date (SRS R13 test)', () => {
    let s = must(seeded(), 'checkOut', { actorId: IDS.samir, itemId: 'EK-001', borrowerId: IDS.leila })
    const before = s.loans.at(-1).dueOn
    s = must(s, 'updateSettings', { actorId: IDS.richter, changes: { 'BR-01': { studentDays: 10 } } })
    s = must(s, 'checkOut', { actorId: IDS.samir, itemId: 'EK-002', borrowerId: IDS.mariam })
    assert.equal(s.loans.at(-1).dueOn, plus(10))
    assert.equal(s.loans.find(l => l.itemId === 'EK-001').dueOn, before)
  })
  it('BR-04 changes affect only later loans (policy frozen on each loan)', () => {
    let s = must(seeded(), 'updateSettings', { actorId: IDS.richter, changes: { 'BR-04': { lostAfterDays: 30 } } })
    assert.equal(s.loans.find(l => l.id === 'LON-1').policy.lostAfterDays, 21)
    s = must(s, 'checkOut', { actorId: IDS.samir, itemId: 'EK-001', borrowerId: IDS.leila })
    assert.equal(s.loans.at(-1).policy.lostAfterDays, 30)
  })
  it('BR-02 and BR-03 changes apply to the next reservation', () => {
    let s = must(seeded(), 'updateSettings', { actorId: IDS.richter, changes: { 'BR-02': { student: 4 }, 'BR-03': { maxLeadDays: 20 } } })
    assert.equal(run(s, 'reserve', { actorId: IDS.karim, itemId: 'EK-003', pickupDate: plus(20) }).ok, true)
  })
  it('only the manager may change settings; invalid values and BR-05 are rejected', () => {
    const s = seeded()
    assert.equal(run(s, 'updateSettings', { actorId: IDS.samir, changes: { 'BR-01': { studentDays: 9 } } }).ok, false)
    assert.equal(run(s, 'updateSettings', { actorId: IDS.richter, changes: { 'BR-01': { studentDays: 0 } } }).ok, false)
    assert.equal(run(s, 'updateSettings', { actorId: IDS.richter, changes: { 'BR-01': { studentDays: 2.5 } } }).ok, false)
    assert.equal(run(s, 'updateSettings', { actorId: IDS.richter, changes: { 'BR-01': { deskClosingTime: '25:00' } } }).ok, false)
    assert.equal(run(s, 'updateSettings', { actorId: IDS.richter, changes: { 'BR-05': { validityMonths: 1 } } }).ok, false)
    assert.equal(run(s, 'updateSettings', { actorId: IDS.richter, changes: { 'BR-04': { lostAfterDays: 1 } } }).ok, false)
  })
})
