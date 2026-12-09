// Integration and concurrency: full flows through the store, two tabs sharing one storage.
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { searchItems } from '../src/domain/catalog.js'
import { createStore } from '../src/state/store.js'
import { IDS, TODAY, memoryStorage, plus } from './helpers.js'

const status = (store, id) => searchItems(store.getSnapshot().state, { query: id }, store.getSnapshot().clock.date)[0].status

describe('end-to-end flows', () => {
  it('reserve -> collect -> overdue notices -> Lost -> found again', () => {
    const store = createStore({ storage: memoryStorage() })
    assert.equal(store.dispatch('reserve', { actorId: IDS.nadia, itemId: 'TB-001', pickupDate: plus(1) }).ok, true)
    store.setClock(plus(1))
    assert.equal(status(store, 'TB-001'), 'Reserved')
    const loan = store.dispatch('checkOut', { actorId: IDS.samir, itemId: 'TB-001', borrowerId: IDS.nadia })
    assert.equal(loan.ok, true)
    store.setClock(loan.result.dueOn)
    assert.equal(store.getSnapshot().state.notices.filter(n => n.loanId === loan.result.id).length, 1)
    store.setClock('2027-01-31')
    assert.equal(status(store, 'TB-001'), 'Lost')
    const blocked = store.dispatch('reserve', { actorId: IDS.nadia, itemId: 'EK-001', pickupDate: '2027-02-01' })
    assert.equal(blocked.rule, 'BR-04')
    store.dispatch('checkIn', { actorId: IDS.samir, itemId: 'TB-001', condition: 'Good' })
    assert.equal(status(store, 'TB-001'), 'Available')
  })
  it('briefing -> safety item reservation -> desk check-out', () => {
    const store = createStore({ storage: memoryStorage() })
    assert.equal(store.dispatch('reserve', { actorId: IDS.omar, itemId: 'PT-002', pickupDate: TODAY }).rule, 'BR-04')
    assert.equal(store.dispatch('checkIn', { actorId: IDS.samir, itemId: 'CA-001', condition: 'Good' }).ok, true)
    assert.equal(store.dispatch('reserve', { actorId: IDS.omar, itemId: 'PT-002', pickupDate: TODAY }).rule, 'BR-05')
    store.dispatch('recordBriefing', { actorId: IDS.okafor, borrowerId: IDS.omar, category: 'Power tools', date: TODAY })
    assert.equal(store.dispatch('reserve', { actorId: IDS.omar, itemId: 'PT-002', pickupDate: TODAY }).ok, true)
    assert.equal(store.dispatch('checkOut', { actorId: IDS.samir, itemId: 'PT-002', borrowerId: IDS.omar }).ok, true)
  })
  it('state and clock survive a reload from storage; reset restores the seed', () => {
    const storage = memoryStorage()
    const a = createStore({ storage })
    a.dispatch('checkOut', { actorId: IDS.samir, itemId: 'EK-001', borrowerId: IDS.leila })
    a.setClock(plus(3))
    const b = createStore({ storage })
    assert.equal(b.getSnapshot().clock.date, plus(3))
    assert.equal(status(b, 'EK-001'), 'On loan')
    b.reset()
    assert.equal(status(b, 'EK-001'), 'Available')
    assert.equal(b.getSnapshot().clock.date, TODAY)
  })
  it('a corrupted saved snapshot falls back to the seed', () => {
    const storage = memoryStorage()
    storage.setItem('makerloan.m1.v2', '{not json')
    assert.equal(createStore({ storage }).getSnapshot().clock.date, TODAY)
  })
  it('works with no storage and when storage throws', () => {
    const throwing = { getItem() { throw new Error('denied') }, setItem() { throw new Error('denied') } }
    const store = createStore({ storage: throwing })
    assert.equal(store.dispatch('reserve', { actorId: IDS.nadia, itemId: 'EK-001', pickupDate: plus(1) }).ok, true)
    assert.equal(store.isPersistent(), false)
  })
})

describe('concurrency', () => {
  it('two tabs reserving the same item for the same day: exactly one wins', () => {
    const storage = memoryStorage()
    const tab1 = createStore({ storage })
    const tab2 = createStore({ storage }) // loaded before tab1 writes: stale copy
    const r1 = tab1.dispatch('reserve', { actorId: IDS.nadia, itemId: 'EK-001', pickupDate: plus(2) })
    const r2 = tab2.dispatch('reserve', { actorId: IDS.leila, itemId: 'EK-001', pickupDate: plus(2) })
    assert.equal(r1.ok, true)
    assert.equal(r2.ok, false)
    assert.equal(r2.rule, 'R04')
    const saved = JSON.parse(storage.getItem('makerloan.m1.v2')).state
    assert.equal(saved.reservations.filter(r => r.itemId === 'EK-001' && r.status === 'Active').length, 1)
  })
  it('desk check-out in one tab and reservation in another cannot double-book', () => {
    const storage = memoryStorage()
    const desk = createStore({ storage })
    const borrower = createStore({ storage })
    assert.equal(desk.dispatch('checkOut', { actorId: IDS.samir, itemId: 'EK-002', borrowerId: IDS.nadia }).ok, true)
    assert.equal(borrower.dispatch('reserve', { actorId: IDS.leila, itemId: 'EK-002', pickupDate: TODAY }).rule, 'R04')
  })
  it('two tabs adding notices on clock moves never duplicate them; versions only increase', () => {
    const storage = memoryStorage()
    const tab1 = createStore({ storage })
    const tab2 = createStore({ storage })
    const v0 = tab1.getSnapshot().state.version
    tab1.setClock('2026-12-20')
    tab2.setClock('2026-12-20')
    tab2.onExternalChange()
    const { notices, version } = tab2.getSnapshot().state
    assert.equal(new Set(notices.map(n => n.key)).size, notices.length)
    assert.ok(version > v0)
  })
  it('the BR-02 limit holds when one borrower reserves from many tabs', () => {
    const storage = memoryStorage()
    const tabs = Array.from({ length: 6 }, () => createStore({ storage }))
    const ids = ['EK-001', 'EK-002', 'EK-003', 'CA-003', 'MI-003', 'TB-002']
    const outcomes = tabs.map((t, n) => t.dispatch('reserve', { actorId: IDS.leila, itemId: ids[n], pickupDate: plus(1) }))
    // Leila already holds RES-1, so 2 more fit within the student limit of 3.
    assert.equal(outcomes.filter(o => o.ok).length, 2)
    assert.ok(outcomes.filter(o => !o.ok).every(o => o.rule === 'BR-02'))
  })
})
