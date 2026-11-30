// Single source of truth for every business-rule value (SRS 5.5, BR-01 to BR-05).
// Requirements and screens read these values from state.settings, never as literals (DRY, SRS 1.2).
// R13: the manager edits BR-01 to BR-04 at runtime; BR-05 is owned by the safety officer.

export const ROLES = Object.freeze({
  STUDENT: 'student',
  STAFF: 'staff',
  LECTURER: 'lecturer',
  ASSISTANT: 'assistant',
  MANAGER: 'manager',
  SAFETY: 'safety',
})

export const BORROWER_ROLES = Object.freeze([ROLES.STUDENT, ROLES.STAFF, ROLES.LECTURER])

export const ROLE_LABELS = Object.freeze({
  student: 'Student',
  staff: 'Staff',
  lecturer: 'Lecturer',
  assistant: 'Desk assistant',
  manager: 'Manager',
  safety: 'Safety officer',
})

export const LOAN_TYPES = Object.freeze({ TAKE_HOME: 'take-home', MAKERSPACE_ONLY: 'makerspace-only' })
export const CONDITIONS = Object.freeze({ GOOD: 'Good', DAMAGED: 'Damaged', INCOMPLETE: 'Incomplete' })
export const STATUSES = Object.freeze({
  AVAILABLE: 'Available',
  RESERVED: 'Reserved',
  ON_LOAN: 'On loan',
  OUT_OF_SERVICE: 'Out of service',
  LOST: 'Lost',
})

export const DEFAULT_SETTINGS = Object.freeze({
  'BR-01': { studentDays: 7, staffDays: 14, lecturerCourseDays: 28, deskClosingTime: '18:00' },
  'BR-02': { student: 3, staff: 5, lecturer: 15 },
  'BR-03': { maxLeadDays: 14, holdDaysAfterPickup: 1, holdUntilTime: '12:00' },
  'BR-04': { reminderDaysBefore: 1, overdueAfterDays: 1, repeatEveryDays: 3, lostAfterDays: 21 },
  'BR-05': { validityMonths: 12, categories: ['Power tools'] },
})

// Fields the manager may change on the Rule settings screen (R13): BR-01 to BR-04 only.
export const EDITABLE_RULES = Object.freeze({
  'BR-01': [['studentDays', 'Student loan days'], ['staffDays', 'Staff loan days'], ['lecturerCourseDays', 'Lecturer course loan days'], ['deskClosingTime', 'Desk closing time (makerspace-only items)']],
  'BR-02': [['student', 'Student max items'], ['staff', 'Staff max items'], ['lecturer', 'Lecturer max items']],
  'BR-03': [['maxLeadDays', 'Max days ahead for pickup'], ['holdDaysAfterPickup', 'Hold days after pickup date'], ['holdUntilTime', 'Hold until (time)']],
  'BR-04': [['reminderDaysBefore', 'Reminder days before due'], ['overdueAfterDays', 'Overdue notice days after due'], ['repeatEveryDays', 'Repeat overdue notice every N days'], ['lostAfterDays', 'Mark Lost days after due']],
})

export function refusal(rule, message) {
  return { ok: false, rule, message: `Not allowed: ${message} (${rule}).` }
}
