// Demo data. Every rule path in R01-R15 has at least one ready-made example (see prototype README).
import { atTime, addDays } from './dates.js'
import { dueDate, holdUntil } from './policy.js'
import { CONDITIONS, DEFAULT_SETTINGS, LOAN_TYPES, ROLES } from './rules.js'

export const DEMO_START = { date: '2026-11-30', time: '10:00' }

const USERS = [
  { id: 's1001', name: 'Leila Hassan', role: ROLES.STUDENT, note: 'Valid Power tools briefing' },
  { id: 's1002', name: 'Omar Nabil', role: ROLES.STUDENT, note: 'Has an overdue camera (blocked by BR-04)' },
  { id: 's1003', name: 'Mariam Adel', role: ROLES.STUDENT, note: 'Power tools briefing expired' },
  { id: 's1004', name: 'Karim Fathy', role: ROLES.STUDENT, note: 'At the BR-02 student maximum' },
  { id: 'st2001', name: 'Nadia Salem', role: ROLES.STAFF, note: 'Staff borrower' },
  { id: 'l3001', name: 'Prof. Lea Hoffmann', role: ROLES.LECTURER, note: 'Lecturer, course loans' },
  { id: 'a4001', name: 'Samir Aziz', role: ROLES.ASSISTANT, note: 'Loan desk' },
  { id: 'm5001', name: 'Jonas Richter', role: ROLES.MANAGER, note: 'Makerspace manager' },
  { id: 'o6001', name: 'Grace Okafor', role: ROLES.SAFETY, note: 'Occupational safety officer' },
]

const item = (id, name, category, extra = {}) => ({
  id,
  name,
  category,
  loanType: LOAN_TYPES.TAKE_HOME,
  safetyRelevant: false,
  condition: CONDITIONS.GOOD,
  assetNumber: `FIN-${id.replace(/\D/g, '')}`,
  lost: false,
  ...extra,
})

const ITEMS = [
  item('EK-001', 'Arduino starter kit', 'Electronics kits'),
  item('EK-002', 'Arduino starter kit', 'Electronics kits'),
  item('EK-003', 'Raspberry Pi 5 kit', 'Electronics kits'),
  item('CA-001', 'Canon EOS R50 camera', 'Cameras'),
  item('CA-002', 'Sony ZV-E10 camera', 'Cameras'),
  item('CA-003', 'GoPro Hero 12', 'Cameras'),
  item('MI-001', 'Digital multimeter', 'Measuring instruments'),
  item('MI-002', 'Oscilloscope', 'Measuring instruments', { loanType: LOAN_TYPES.MAKERSPACE_ONLY }),
  item('MI-003', 'Laser distance meter', 'Measuring instruments'),
  item('VR-001', 'Meta Quest 3 headset', 'VR headsets'),
  item('VR-002', 'Meta Quest 3 headset', 'VR headsets'),
  item('PT-001', 'Bosch cordless drill', 'Power tools', { safetyRelevant: true }),
  item('PT-002', 'Jigsaw', 'Power tools', { safetyRelevant: true }),
  item('PT-003', 'Angle grinder', 'Power tools', { safetyRelevant: true, loanType: LOAN_TYPES.MAKERSPACE_ONLY }),
  item('LP-001', 'ThinkPad laptop', 'Laptops'),
  item('LP-002', 'ThinkPad laptop', 'Laptops'),
  item('LP-003', 'MacBook Air', 'Laptops', { condition: CONDITIONS.DAMAGED }),
  item('AU-001', 'Zoom H5 audio recorder', 'Audio'),
  item('AU-002', 'Lavalier microphone set', 'Audio', { condition: CONDITIONS.INCOMPLETE }),
  item('TR-001', 'Camera tripod', 'Camera accessories'),
  item('TR-002', 'LED light panel', 'Camera accessories'),
  item('3D-001', '3D scanner', '3D scanning'),
  item('TB-001', 'iPad with pencil', 'Tablets'),
  item('TB-002', 'Wacom drawing tablet', 'Tablets'),
]

function loan(id, itemId, borrowerId, startDate, extra = {}) {
  const role = USERS.find(u => u.id === borrowerId).role
  const it = ITEMS.find(i => i.id === itemId)
  return {
    id,
    itemId,
    borrowerId,
    assistantId: 'a4001',
    checkedOutAt: atTime(startDate, '10:00'),
    dueOn: dueDate(DEFAULT_SETTINGS, { role, loanType: it.loanType, forCourse: extra.forCourse }, startDate),
    dueBy: null,
    forCourse: false,
    reservationId: null,
    policy: { ...DEFAULT_SETTINGS['BR-04'] },
    returnedAt: null,
    returnCondition: null,
    returnNote: '',
    ...extra,
  }
}

function reservation(id, itemId, borrowerId, pickupDate) {
  return {
    id,
    itemId,
    borrowerId,
    pickupDate,
    forCourse: false,
    createdAt: atTime(addDays(pickupDate, -2), '09:00'),
    holdUntil: holdUntil(DEFAULT_SETTINGS, pickupDate),
    status: 'Active',
  }
}

export function createSeedState() {
  const d = DEMO_START.date
  return {
    version: 0,
    seq: 100,
    settings: structuredClone(DEFAULT_SETTINGS),
    users: structuredClone(USERS),
    items: structuredClone(ITEMS),
    briefings: [
      { id: 'BRF-1', userId: 's1001', category: 'Power tools', date: '2026-06-01', recordedBy: 'o6001' },
      { id: 'BRF-2', userId: 's1003', category: 'Power tools', date: '2025-10-15', recordedBy: 'o6001' },
    ],
    reservations: [
      reservation('RES-1', 'VR-001', 's1001', d),
      reservation('RES-2', 'VR-002', 's1004', addDays(d, 2)),
    ],
    loans: [
      // Omar: 7-day student loan, due 25 Nov, so overdue on 30 Nov (BR-04 block, notices already sent).
      loan('LON-1', 'CA-001', 's1002', addDays(d, -12)),
      // Karim: two open loans plus RES-2 = 3 items held (BR-02 student max). MI-001 is due tomorrow.
      loan('LON-2', 'MI-001', 's1004', addDays(d, -6)),
      loan('LON-3', 'LP-001', 's1004', addDays(d, -4)),
      // Nadia: staff 14-day loan.
      loan('LON-4', 'CA-002', 'st2001', addDays(d, -3)),
    ],
    notices: [],
  }
}

// R03: a catalog of `count` items for the performance test and the in-app benchmark.
export function withGeneratedItems(state, count) {
  const cats = [...new Set(ITEMS.map(i => i.category))]
  const items = Array.from({ length: count }, (_, n) => item(`GEN-${String(n + 1).padStart(5, '0')}`, `Generated item ${n + 1}`, cats[n % cats.length]))
  return { ...state, items }
}
