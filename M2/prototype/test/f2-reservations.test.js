// F2: R04, R05, R06
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import { searchItems } from '../src/domain/catalog.js'
import { tick } from '../src/domain/overdue.js'
import { IDS, TODAY, clockAt, must, plus, run, seeded } from './helpers.js'

describe('R04 reservations', () => {
  it('(a) reserves a free item (SRS R04 test a)', () => {
    const out = run(seeded(), 'reserve', { actorId: IDS.nadia, itemId: 'EK-001', pickupDate: plus(1) })
    assert.equal(out.ok, true)
    assert.equal(out.result.status, 'Active')
    assert.equal(out.result.holdUntil, `${plus(2)}T12:00`)
  })
  it('(b) refuses an overlapping date with the reason (SRS R04 test b)', () => {
    const s = must(seeded(), 'reserve', { actorId: IDS.nadia, itemId: 'EK-001', pickupDate: plus(1) })
    const out = run(s, 'reserve', { actorId: IDS.leila, itemId: 'EK-001', pickupDate: plus(5) })
    assert.equal(out.ok, false)
    assert.equal(out.rule, 'R04')
    assert.match(out.message, /overlap/)
    // After Nadia's 14-day window ends, Leila may reserve.
    assert.equal(run(s, 'reserve', { actorId: IDS.leila, itemId: 'EK-001', pickupDate: plus(14) }).ok, false)
    assert.equal(run(s, 'reserve', { actorId: IDS.leila, itemId: 'EK-002', pickupDate: plus(5) }).ok, true)
  })
  it('refuses dates that overlap an open loan, allows after its due date', () => {
    const s = seeded()
    assert.equal(run(s, 'reserve', { actorId: IDS.leila, itemId: 'CA-002', pickupDate: plus(11) }).ok, false)
    assert.equal(run(s, 'reserve', { actorId: IDS.leila, itemId: 'CA-002', pickupDate: plus(12) }).ok, true)
  })
  it('(c) a student at the BR-02 maximum is refused, naming BR-02 (SRS R04 test c)', () => {
    const out = run(seeded(), 'reserve', { actorId: IDS.karim, itemId: 'EK-003', pickupDate: plus(1) })
    assert.equal(out.rule, 'BR-02')
    assert.match(out.message, /BR-02/)
  })
  it('(d) an uncollected reservation is released at the BR-03 hold time (SRS R04 test d)', () => {
    const s = seeded() // RES-1: VR-001 for Leila, pickup today, hold until tomorrow 12:00
    const before = tick(s, clockAt(plus(1), '11:59'))
    assert.equal(before.reservations.find(r => r.id === 'RES-1').status, 'Active')
    const after = tick(s, clockAt(plus(1), '12:00'))
    assert.equal(after.reservations.find(r => r.id === 'RES-1').status, 'Expired')
    assert.equal(searchItems(after, { query: 'VR-001' }, plus(1))[0].status, 'Available')
  })
  it('enforces the BR-03 pickup window: today to 14 days ahead', () => {
    const s = seeded()
    assert.equal(run(s, 'reserve', { actorId: IDS.nadia, itemId: 'EK-003', pickupDate: TODAY }).ok, true)
    assert.equal(run(s, 'reserve', { actorId: IDS.nadia, itemId: 'EK-003', pickupDate: plus(14) }).ok, true)
    assert.equal(run(s, 'reserve', { actorId: IDS.nadia, itemId: 'EK-003', pickupDate: plus(15) }).rule, 'BR-03')
    assert.equal(run(s, 'reserve', { actorId: IDS.nadia, itemId: 'EK-003', pickupDate: plus(-1) }).rule, 'BR-03')
    assert.equal(run(s, 'reserve', { actorId: IDS.nadia, itemId: 'EK-003', pickupDate: 'not-a-date' }).rule, 'BR-03')
  })
  it('refuses makerspace-only (BR-01), Out of service and unknown items, and non-borrowers', () => {
    const s = seeded()
    assert.equal(run(s, 'reserve', { actorId: IDS.nadia, itemId: 'MI-002', pickupDate: plus(1) }).rule, 'BR-01')
    assert.match(run(s, 'reserve', { actorId: IDS.nadia, itemId: 'LP-003', pickupDate: plus(1) }).message, /out of service/)
    assert.equal(run(s, 'reserve', { actorId: IDS.nadia, itemId: 'XX-999', pickupDate: plus(1) }).ok, false)
    assert.equal(run(s, 'reserve', { actorId: IDS.samir, itemId: 'EK-001', pickupDate: plus(1) }).ok, false)
  })
  it('a borrower can cancel only their own active reservation', () => {
    const s = seeded()
    assert.equal(run(s, 'cancelReservation', { actorId: IDS.nadia, reservationId: 'RES-1' }).ok, false)
    const after = must(s, 'cancelReservation', { actorId: IDS.leila, reservationId: 'RES-1' })
    assert.equal(after.reservations.find(r => r.id === 'RES-1').status, 'Cancelled')
  })
  it('lecturer course reservations use the BR-01 course period for overlap', () => {
    const s = must(seeded(), 'reserve', { actorId: IDS.lea, itemId: 'EK-001', pickupDate: plus(1), forCourse: true })
    assert.equal(run(s, 'reserve', { actorId: IDS.nadia, itemId: 'EK-001', pickupDate: plus(14) }).ok, false) // inside 28 days
  })
})

describe('R05 university sign-in only (constraint)', () => {
  it('user records hold no password field', () => {
    for (const user of seeded().users) assert.deepEqual(Object.keys(user).filter(k => /pass/i.test(k)), [])
  })
  it('the sign-in screen offers only university sign-in', () => {
    const src = readFileSync(new URL('../src/screens/SignIn.jsx', import.meta.url), 'utf8')
    assert.match(src, /university account/i)
    assert.doesNotMatch(src, /type="password"/)
  })
})

describe('R06 availability', () => {
  it('a health page exists that reports status and the 99% target', () => {
    const src = readFileSync(new URL('../src/screens/Health.jsx', import.meta.url), 'utf8')
    assert.match(src, /99/)
    assert.match(src, /status/i)
  })
})
