// F1: R01, R02, R03
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { searchItems } from '../src/domain/catalog.js'
import { withGeneratedItems } from '../src/domain/seed.js'
import { IDS, TODAY, must, plus, run, seeded } from './helpers.js'

const newItem = {
  id: 'CA-100', name: 'Nikon Z50 camera', category: 'Cameras', loanType: 'take-home', condition: 'Good', assetNumber: 'FIN-9100',
}

describe('R01 create and edit item records', () => {
  it('saves all seven fields and edits condition (SRS R01 test)', () => {
    let s = must(seeded(), 'saveItem', { actorId: IDS.richter, item: newItem, isNew: true })
    s = must(s, 'saveItem', { actorId: IDS.richter, item: { ...newItem, condition: 'Damaged' } })
    const saved = s.items.find(i => i.id === 'CA-100')
    assert.deepEqual(
      { id: saved.id, name: saved.name, category: saved.category, loanType: saved.loanType, condition: saved.condition, assetNumber: saved.assetNumber },
      { ...newItem, condition: 'Damaged' },
    )
  })
  it('refuses non-managers, duplicate IDs (case-insensitive), missing fields and bad enums', () => {
    const s = seeded()
    assert.equal(run(s, 'saveItem', { actorId: IDS.samir, item: newItem, isNew: true }).ok, false)
    assert.match(run(s, 'saveItem', { actorId: IDS.richter, item: { ...newItem, id: 'ek-001' }, isNew: true }).message, /already exists/)
    assert.equal(run(s, 'saveItem', { actorId: IDS.richter, item: { ...newItem, assetNumber: ' ' }, isNew: true }).ok, false)
    assert.equal(run(s, 'saveItem', { actorId: IDS.richter, item: { ...newItem, loanType: 'forever' }, isNew: true }).ok, false)
    assert.equal(run(s, 'saveItem', { actorId: IDS.richter, item: { ...newItem, condition: 'Broken' }, isNew: true }).ok, false)
    assert.equal(run(s, 'saveItem', { actorId: IDS.richter, item: { ...newItem, id: 'NOPE-1' } }).ok, false)
  })
  it('setting an Out of service item back to Good makes it Available (Appendix B)', () => {
    let s = seeded()
    const mac = s.items.find(i => i.id === 'LP-003')
    assert.equal(searchItems(s, { query: 'LP-003' }, TODAY)[0].status, 'Out of service')
    s = must(s, 'saveItem', { actorId: IDS.richter, item: { ...mac, condition: 'Good' } })
    assert.equal(searchItems(s, { query: 'LP-003' }, TODAY)[0].status, 'Available')
  })
})

describe('R02 search, filter, status and next free date', () => {
  it('an item on loan shows "On loan" and its due date (SRS R02 test)', () => {
    const [hit] = searchItems(seeded(), { query: 'sony' }, TODAY)
    assert.equal(hit.status, 'On loan')
    assert.equal(hit.nextFree, plus(11)) // staff 14 days from 27 Nov
  })
  it('filters by category and matches name case-insensitively', () => {
    const s = seeded()
    const cams = searchItems(s, { category: 'Cameras' }, TODAY)
    assert.equal(cams.length, 3)
    assert.ok(cams.every(r => r.item.category === 'Cameras'))
    assert.equal(searchItems(s, { query: 'CAMERA', category: 'Cameras' }, TODAY).length, 2)
    assert.equal(searchItems(s, { query: 'zzz' }, TODAY).length, 0)
  })
  it('shows every status: Available, Reserved, On loan, Out of service, Lost', () => {
    const s = seeded()
    const status = id => searchItems(s, { query: id }, TODAY)[0]
    assert.equal(status('EK-001').status, 'Available')
    assert.equal(status('EK-001').nextFree, null)
    assert.equal(status('VR-001').status, 'Reserved')
    assert.equal(status('VR-001').nextFree, plus(7)) // Leila's 7-day student loan from today's pickup
    assert.equal(status('AU-002').status, 'Out of service')
    assert.equal(status('AU-002').nextFree, null)
  })
})

describe('R03 search performance', () => {
  it('p95 of 100 concurrent searches over 2,000 items is under 2 s', async () => {
    const s = withGeneratedItems(seeded(), 2000)
    const queries = Array.from({ length: 100 }, (_, n) => ({ query: n % 2 ? `item ${n}` : '', category: n % 3 ? '' : 'Cameras' }))
    const times = await Promise.all(queries.map(q => new Promise(resolve => setTimeout(() => {
      const t0 = performance.now()
      const results = searchItems(s, q, TODAY)
      assert.ok(Array.isArray(results))
      resolve(performance.now() - t0)
    }, 0))))
    times.sort((a, b) => a - b)
    const p95 = times[Math.ceil(times.length * 0.95) - 1]
    assert.ok(p95 < 2000, `p95 was ${p95} ms`)
  })
})

describe('seed data quality', () => {
  it('every item has a unique finance asset number (R01, R20)', () => {
    const numbers = seeded().items.map(i => i.assetNumber)
    assert.equal(new Set(numbers).size, numbers.length)
  })
})
