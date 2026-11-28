// OWNER: Member 4. Pure F4 rules for R10-R12. No React in this file.
// The validity period lives only in BR.BR07 (SRS 5.5).
import { BR } from '../../shared/brRules.js'
import { addCalendarMonths, addDays, isDateString } from '../../shared/dates.js'
import { ROLES } from '../../shared/demoConfig.js'

export const BORROWER_ROLES = [ROLES.STUDENT, ROLES.STAFF_BORROWER, ROLES.LECTURER]

export function isBorrower(user) {
  return Boolean(user) && BORROWER_ROLES.includes(user.role)
}

export function canRecordBriefings(user) {
  return user?.role === ROLES.SAFETY_OFFICER
}

// R12: the officer and the manager see every briefing, a borrower sees only their own.
export function canViewAllBriefings(user) {
  return user?.role === ROLES.SAFETY_OFFICER || user?.role === ROLES.MANAGER
}

// Categories that need a briefing come from the catalog, so items flagged in F1 appear here automatically.
export function getSafetyCategories(items) {
  return [...new Set(items.filter(item => item.requiresBriefing).map(item => item.category))].sort()
}

// BR07: when a borrower has several briefings for one category, only the latest counts.
export function getLatestBriefing(briefings, userId, category) {
  return briefings
    .filter(briefing => briefing.userId === userId && briefing.category === category)
    .reduce((latest, briefing) => (!latest || briefing.briefedOn > latest.briefedOn ? briefing : latest), null)
}

// BR07: the first date on which the briefing is no longer valid. Month ends are clamped by addCalendarMonths.
export function getBriefingExpiry(briefedOn) {
  return addCalendarMonths(briefedOn, BR.BR07.validityMonths)
}

// BR07: the last date on which the briefing is still valid.
export function getLastValidDay(briefedOn) {
  return addDays(getBriefingExpiry(briefedOn), -1)
}

export function isBriefingValid(briefing, today) {
  return Boolean(briefing) && briefing.briefedOn <= today && today < getBriefingExpiry(briefing.briefedOn)
}

export function hasValidBriefingIn(data, userId, category, today) {
  return isBriefingValid(getLatestBriefing(data.briefings, userId, category), today)
}

// R11: decides only the safety part of a check-out. F3 applies its other rules.
export function checkSafety({ item, user, data, today }) {
  if (!item) return { allowed: false, reason: 'Unknown item.' }
  if (!user) return { allowed: false, reason: 'No borrower selected.' }
  if (!item.requiresBriefing) return { allowed: true, reason: `${item.name} does not need a safety briefing.` }

  const latest = getLatestBriefing(data.briefings, user.id, item.category)
  if (!latest) {
    return { allowed: false, reason: `${user.name} has no ${item.category} safety briefing (R11, BR07).` }
  }
  const expiresOn = getBriefingExpiry(latest.briefedOn)
  if (!isBriefingValid(latest, today)) {
    return {
      allowed: false,
      reason: `${user.name}'s ${item.category} safety briefing of ${latest.briefedOn} expired on ${expiresOn} (R11, BR07).`,
    }
  }
  return { allowed: true, reason: `${user.name} has a valid ${item.category} briefing, valid through ${getLastValidDay(latest.briefedOn)}.` }
}

// R10: returns a list of error messages. An empty list means the briefing can be saved.
export function validateBriefingInput({ recorder, borrower, category, briefedOn, safetyCategories, today }) {
  const errors = []
  if (!canRecordBriefings(recorder)) errors.push('Only the safety officer can record briefings.')
  if (!isBorrower(borrower)) errors.push('Choose a borrower (Student, Staff borrower or Lecturer).')
  if (!safetyCategories.includes(category)) errors.push('Choose a safety-flagged equipment category.')
  if (!isDateString(briefedOn)) errors.push('Enter a valid briefing date.')
  else if (briefedOn > today) errors.push(`The briefing date cannot be later than today (${today}).`)
  return errors
}
