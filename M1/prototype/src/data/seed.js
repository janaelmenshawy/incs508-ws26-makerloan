// OWNER: Member 6. Mock equipment, users and linked demo transactions.
import { BR, getLoanDueDate } from '../shared/brRules.js'
import { addCalendarMonths, addDays, atTime } from '../shared/dates.js'
import { CONDITIONS, DEMO, RESERVATION_STATUSES, RESERVATION_TYPES, ROLES } from '../shared/demoConfig.js'

function item(id, name, category, {
  loanType = BR.BR01.TAKE_HOME,
  condition = CONDITIONS.GOOD,
  notes = '',
  requiresBriefing = false,
} = {}) {
  return { id, name, category, loanType, condition, notes, requiresBriefing, assetRegisterRef: `AR-${id}` }
}

const items = [
  item('ITM-001', 'Electronics kit', 'Electronics'),
  item('ITM-002', 'Camera', 'Photography'),
  item('ITM-003', 'Multimeter', 'Electronics'),
  item('ITM-004', 'VR headset', 'Virtual reality'),
  item('ITM-005', 'Laptop', 'Computing'),
  item('ITM-006', 'Cordless drill', 'Power tools', { requiresBriefing: true }),
  item('ITM-007', 'Soldering station', 'Soldering', {
    requiresBriefing: true,
    loanType: BR.BR01.MAKERSPACE_ONLY,
  }),
  item('ITM-008', 'Tripod', 'Photography', {
    condition: CONDITIONS.DAMAGED,
    notes: 'Leg lock needs repair.',
  }),
  item('ITM-009', 'Portable monitor', 'Computing', {
    condition: CONDITIONS.MISSING,
    notes: 'Unaccounted for at inventory check.',
  }),
]

const users = [
  { id: 'USR-001', name: 'Leila Hassan', role: ROLES.STUDENT },
  { id: 'USR-002', name: 'Omar Nabil', role: ROLES.STUDENT },
  { id: 'USR-003', name: 'Mariam Adel', role: ROLES.STUDENT },
  { id: 'USR-004', name: 'Nadia Salem', role: ROLES.STAFF_BORROWER },
  { id: 'USR-005', name: 'Prof. Hoffmann', role: ROLES.LECTURER },
  { id: 'USR-006', name: 'Samir Aziz', role: ROLES.DESK_ASSISTANT },
  { id: 'USR-007', name: 'Ms. Okafor', role: ROLES.SAFETY_OFFICER },
  { id: 'USR-008', name: 'Mr. Richter', role: ROLES.MANAGER },
  { id: 'USR-009', name: 'Nour Khalil', role: ROLES.MAKERSPACE_STAFF },
]

const briefings = [
  {
    id: 'BRF-001',
    userId: 'USR-001',
    category: 'Power tools',
    briefedOn: addCalendarMonths(DEMO.initialDate, -1),
    recordedById: 'USR-007',
  },
  {
    id: 'BRF-002',
    userId: 'USR-003',
    category: 'Power tools',
    briefedOn: addCalendarMonths(DEMO.initialDate, -13),
    recordedById: 'USR-007',
  },
]

const reservations = [
  {
    id: 'RES-001',
    type: RESERVATION_TYPES.INDIVIDUAL,
    itemId: 'ITM-004',
    borrowerId: 'USR-002',
    reservedOn: DEMO.initialDate,
    pickupDate: addDays(DEMO.initialDate, 1),
    status: RESERVATION_STATUSES.ACTIVE,
  },
]

function openLoan(id, itemId, borrowerId, checkedOutOn) {
  const { role } = users.find(user => user.id === borrowerId)
  return {
    id,
    itemId,
    borrowerId,
    assistantId: 'USR-006',
    checkedOutAt: atTime(checkedOutOn, DEMO.deskOpeningTime),
    dueOn: getLoanDueDate({ role, checkedOutOn }),
    returnedAt: null,
    returnCondition: null,
    reservationId: null,
  }
}

const loans = [
  openLoan('LON-001', 'ITM-002', 'USR-002', addDays(DEMO.initialDate, -8)),
  openLoan('LON-002', 'ITM-005', 'USR-004', addDays(DEMO.initialDate, -13)),
]

export const seed = { items, users, briefings, reservations, loans }
