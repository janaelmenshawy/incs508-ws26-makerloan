// F5: R14, R15
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { hasValidBriefing } from '../src/domain/safety.js'
import { IDS, TODAY, must, plus, run, seeded } from './helpers.js'

describe('R14 record safety briefings', () => {
  it('a briefing dated today clears; one older than BR-05 shows expired (SRS R14 test)', () => {
    let s = must(seeded(), 'recordBriefing', { actorId: IDS.okafor, borrowerId: IDS.omar, category: 'Power tools', date: TODAY })
    assert.equal(hasValidBriefing(s, IDS.omar, 'Power tools', TODAY), true)
    s = must(s, 'recordBriefing', { actorId: IDS.okafor, borrowerId: IDS.nadia, category: 'Power tools', date: '2025-11-29' })
    assert.equal(hasValidBriefing(s, IDS.nadia, 'Power tools', TODAY), false)
  })
  it('is valid up to the day before 12 months, expired on the anniversary', () => {
    const s = must(seeded(), 'recordBriefing', { actorId: IDS.okafor, borrowerId: IDS.nadia, category: 'Power tools', date: '2025-12-01' })
    assert.equal(hasValidBriefing(s, IDS.nadia, 'Power tools', '2026-11-30'), true)
    assert.equal(hasValidBriefing(s, IDS.nadia, 'Power tools', '2026-12-01'), false)
  })
  it('is per category', () => {
    assert.equal(hasValidBriefing(seeded(), IDS.leila, 'Laptops', TODAY), false)
  })
  it('only the safety officer records briefings; future dates and unknown IDs refused', () => {
    const s = seeded()
    assert.equal(run(s, 'recordBriefing', { actorId: IDS.richter, borrowerId: IDS.omar, category: 'Power tools', date: TODAY }).ok, false)
    assert.equal(run(s, 'recordBriefing', { actorId: IDS.okafor, borrowerId: IDS.omar, category: 'Power tools', date: plus(1) }).ok, false)
    assert.equal(run(s, 'recordBriefing', { actorId: IDS.okafor, borrowerId: 'x999', category: 'Power tools', date: TODAY }).ok, false)
    assert.equal(run(s, 'recordBriefing', { actorId: IDS.okafor, borrowerId: IDS.omar, category: '', date: TODAY }).ok, false)
  })
})

describe('R15 safety gate', () => {
  it('refuses reservation and check-out without clearance, both work after R14 (SRS R15 test)', () => {
    let s = seeded()
    const r = run(s, 'reserve', { actorId: IDS.nadia, itemId: 'PT-001', pickupDate: plus(1) })
    const c = run(s, 'checkOut', { actorId: IDS.samir, itemId: 'PT-002', borrowerId: IDS.nadia })
    assert.equal(r.message, 'Not allowed: no valid safety briefing for Power tools (BR-05).')
    assert.equal(c.rule, 'BR-05')
    s = must(s, 'recordBriefing', { actorId: IDS.okafor, borrowerId: IDS.nadia, category: 'Power tools', date: TODAY })
    assert.equal(run(s, 'reserve', { actorId: IDS.nadia, itemId: 'PT-001', pickupDate: plus(1) }).ok, true)
    assert.equal(run(s, 'checkOut', { actorId: IDS.samir, itemId: 'PT-002', borrowerId: IDS.nadia }).ok, true)
  })
  it('an expired briefing does not clear; a valid one does; non-flagged items need none', () => {
    const s = seeded()
    assert.equal(run(s, 'checkOut', { actorId: IDS.samir, itemId: 'PT-001', borrowerId: IDS.mariam }).rule, 'BR-05')
    assert.equal(run(s, 'checkOut', { actorId: IDS.samir, itemId: 'PT-001', borrowerId: IDS.leila }).ok, true)
    assert.equal(run(s, 'checkOut', { actorId: IDS.samir, itemId: 'EK-001', borrowerId: IDS.mariam }).ok, true)
  })
})
