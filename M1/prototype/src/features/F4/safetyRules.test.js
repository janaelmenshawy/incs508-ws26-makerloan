// OWNER: Member 4. Unit tests for the F4 rules. Run from M1/prototype: node --test src/features/F4/
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { seed } from '../../data/seed.js'
import { DEMO, ROLES } from '../../shared/demoConfig.js'
import {
  ACCESS_RESOURCES, BRIEFING_STATUS, EXPECTED_RECORD_ACCESS, SAFETY_CODES, canAccessRecords, canAccessResource,
  canAuthorizeRecorders, canRecordBriefings, checkSafety, getAccessMatrix, getBriefingExpiry, getBriefingStatus,
  getDelegateCandidates, getLastValidDay, getLatestBriefing, getSafetyCategories, isBriefingValid, runAccessTest,
  validateBriefingInput,
} from './safetyRules.js'

const today = DEMO.initialDate // 2026-11-27
const data = seed
const user = id => data.users.find(candidate => candidate.id === id)
const item = id => data.items.find(candidate => candidate.id === id)
const [leila, omar, mariam] = ['USR-001', 'USR-002', 'USR-003'].map(user)
const officer = user('USR-007')
const drill = item('ITM-006')

test('R10: seed scenarios', () => {
  assert.equal(checkSafety({ item: drill, user: leila, data, today }).code, SAFETY_CODES.VALID)
  assert.equal(checkSafety({ item: drill, user: omar, data, today }).code, SAFETY_CODES.NO_BRIEFING)
  assert.equal(checkSafety({ item: drill, user: mariam, data, today }).code, SAFETY_CODES.EXPIRED)
  assert.equal(checkSafety({ item: item('ITM-007'), user: leila, data, today }).allowed, false)
  assert.equal(checkSafety({ item: item('ITM-008'), user: omar, data, today }).code, SAFETY_CODES.NOT_REQUIRED)
})

test('R10: missing item or user is refused', () => {
  assert.equal(checkSafety({ item: null, user: leila, data, today }).code, SAFETY_CODES.NO_ITEM)
  assert.equal(checkSafety({ item: drill, user: null, data, today }).code, SAFETY_CODES.NO_USER)
})

test('BR07: valid through the day before the 12-month anniversary', () => {
  const briefing = { id: 'b', userId: 'u', category: 'c', briefedOn: '2026-10-27' }
  assert.equal(getLastValidDay('2026-10-27'), '2027-10-26')
  assert.equal(isBriefingValid(briefing, '2027-10-26'), true)
  assert.equal(isBriefingValid(briefing, '2027-10-27'), false)
  assert.equal(isBriefingValid(briefing, '2026-10-26'), false) // not valid before it happened
})

test('BR07: leap-day briefing clamps to the last day of February', () => {
  assert.equal(getBriefingExpiry('2024-02-29'), '2025-02-28')
  assert.equal(getLastValidDay('2024-02-29'), '2025-02-27')
})

test('only the latest briefing counts and older ones are superseded', () => {
  const briefings = [
    { id: 'old', userId: 'u', category: 'c', briefedOn: '2025-01-01' },
    { id: 'new', userId: 'u', category: 'c', briefedOn: '2026-11-01' },
  ]
  assert.equal(getLatestBriefing(briefings, 'u', 'c').id, 'new')
  assert.equal(getBriefingStatus(briefings[0], briefings, today), BRIEFING_STATUS.SUPERSEDED)
  assert.equal(getBriefingStatus(briefings[1], briefings, today), BRIEFING_STATUS.VALID)
})

test('safety categories follow the catalog flags', () => {
  assert.deepEqual(getSafetyCategories(data.items), ['Power tools', 'Soldering'])
  const flagged = data.items.map(candidate => candidate.id === 'ITM-004' ? { ...candidate, requiresBriefing: true } : candidate)
  assert.deepEqual(getSafetyCategories(flagged), ['Power tools', 'Soldering', 'Virtual reality'])
})

test('R11: valid input has no errors', () => {
  const errors = validateBriefingInput({
    recorder: officer, borrower: omar, category: 'Power tools', briefedOn: today,
    safetyCategories: getSafetyCategories(data.items), briefings: data.briefings, today,
  })
  assert.deepEqual(errors, [])
})

test('R11: rejects wrong recorder, borrower, category, future, expired and duplicate dates', () => {
  const base = {
    recorder: officer, borrower: omar, category: 'Power tools', briefedOn: today,
    safetyCategories: getSafetyCategories(data.items), briefings: data.briefings, today,
  }
  const check = changes => validateBriefingInput({ ...base, ...changes })
  assert.equal(check({ recorder: user('USR-006') }).length, 1)
  assert.equal(check({ borrower: user('USR-006') }).length, 1)
  assert.equal(check({ category: 'Photography' }).length, 1)
  assert.equal(check({ briefedOn: '2026-11-28' }).length, 1)
  assert.equal(check({ briefedOn: '2025-11-27' }).length, 1) // would be born expired
  assert.equal(check({ briefedOn: 'not-a-date' }).length, 1)
  assert.equal(check({ borrower: leila, briefedOn: data.briefings[0].briefedOn }).length, 1) // duplicate
})

test('R11: officer authorizes, delegate records but cannot re-authorize', () => {
  const samir = user('USR-006')
  const delegate = { ...samir, canRecordBriefings: true }
  assert.equal(canRecordBriefings(samir), false)
  assert.equal(canRecordBriefings(delegate), true)
  assert.equal(canAuthorizeRecorders(officer), true)
  assert.equal(canAuthorizeRecorders(delegate), false)
  assert.equal(canRecordBriefings({ ...leila, canRecordBriefings: true }), false) // borrowers cannot be delegates
  assert.deepEqual(getDelegateCandidates(data.users).map(u => u.id), ['USR-006', 'USR-008', 'USR-009'])
  const errors = validateBriefingInput({
    recorder: delegate, borrower: omar, category: 'Power tools', briefedOn: today,
    safetyCategories: getSafetyCategories(data.items), briefings: data.briefings, today,
  })
  assert.deepEqual(errors, [])
})

for (const [role, expected] of Object.entries(EXPECTED_RECORD_ACCESS)) {
  test(`R12: access test for ${role}`, () => {
    for (const resource of Object.values(ACCESS_RESOURCES)) {
      assert.equal(canAccessResource({ role }, resource), expected, `${role} / ${resource}`)
    }
  })
}

test('R12: every seed user gets the expected access', () => {
  for (const seedUser of data.users) assert.equal(canAccessRecords(seedUser), EXPECTED_RECORD_ACCESS[seedUser.role])
  assert.equal(canAccessRecords(null), false)
  assert.equal(canAccessResource(officer, 'Something else'), false)
})

test('R12: access matrix covers all 7 roles and the access test passes', () => {
  assert.equal(getAccessMatrix().length, Object.values(ROLES).length)
  assert.ok(runAccessTest().every(row => row.passed))
})
