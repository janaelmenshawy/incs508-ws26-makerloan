// OWNER: Member 6. Single source of truth for business rules BR01-BR08.
import { addDays, addHours, atTime } from './dates.js'
import { DEMO, ROLES } from './demoConfig.js'

export const BR = {
  BR01: { TAKE_HOME: 'Take-home', MAKERSPACE_ONLY: 'Makerspace-only' },
  BR02: { maxPickupLeadDays: 7 },
  BR03: { maxActiveReservations: 3 },
  BR04: { hoursAfterDeskOpening: 2 },
  BR05: { maxCategories: 1, maxUnits: 10, maxDurationWeeks: 4, maxLeadMonths: 3 },
  BR06: [
    { role: ROLES.LECTURER, useCourseEndDate: true },
    { role: ROLES.STAFF_BORROWER, loanDays: 14 },
    { role: ROLES.STUDENT, loanDays: 7 },
  ],
  BR07: { validityMonths: 12 },
  BR08: { reminderOffsetsDays: [-1, 1, 2, 3] },
}

export function getPickupDeadline(pickupDate, openingTime = DEMO.deskOpeningTime) {
  return addHours(atTime(pickupDate, openingTime), BR.BR04.hoursAfterDeskOpening)
}

export function getLoanDueDate({ role, checkedOutOn, courseEndDate }) {
  for (const rule of BR.BR06) {
    if (rule.role !== role) continue
    if (rule.useCourseEndDate) return courseEndDate ?? null
    return addDays(checkedOutOn, rule.loanDays)
  }
  return null
}
