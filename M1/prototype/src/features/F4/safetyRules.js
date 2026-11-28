// OWNER: Member 4. F4 rules for R10-R12. Plain functions, no React, no store access.
// The validity period comes only from BR.BR07 (SRS 5.5).
import { BR } from '../../shared/brRules.js'
import { addCalendarMonths, addDays, isDateString } from '../../shared/dates.js'
import { ROLES } from '../../shared/demoConfig.js'

export const BORROWER_ROLES = [ROLES.STUDENT, ROLES.STAFF_BORROWER, ROLES.LECTURER]
const FULL_REGISTER_ROLES = [ROLES.SAFETY_OFFICER, ROLES.MANAGER]
const DESK_CHECK_ROLES = [ROLES.DESK_ASSISTANT, ROLES.MAKERSPACE_STAFF, ROLES.SAFETY_OFFICER, ROLES.MANAGER]

export const isBorrower = user => Boolean(user) && BORROWER_ROLES.includes(user.role)
export const canRecordBriefings = user => user?.role === ROLES.SAFETY_OFFICER

// R12: who may see which briefing records.
export function getRegisterScope(user) {
  if (FULL_REGISTER_ROLES.includes(user?.role)) return 'all'
  if (isBorrower(user)) return 'own'
  return 'none'
}

// R11 preview: desk roles may check any borrower, a borrower may check only themself.
export function canCheckAnyBorrower(user) {
  return DESK_CHECK_ROLES.includes(user?.role)
}

// Safety categories follow the catalog. Flagging or unflagging an item in F1 changes this list.
export function getSafetyCategories(items) {
  return [...new Set(items.filter(item => item.requiresBriefing).map(item => item.category))].sort()
}

// BR07: only the most recent briefing for a borrower and category counts.
export function getLatestBriefing(briefings, userId, category) {
  let latest = null
  for (const briefing of briefings) {
    if (briefing.userId !== userId || briefing.category !== category) continue
    if (!latest || briefing.briefedOn > latest.briefedOn) latest = briefing
  }
  return latest
}

// BR07: first day the briefing no longer counts. Month ends clamp (31 Jan -> 31 Jan next year, 29 Feb -> 28 Feb).
export function getBriefingExpiry(briefedOn) {
  return addCalendarMonths(briefedOn, BR.BR07.validityMonths)
}

export function getLastValidDay(briefedOn) {
  return addDays(getBriefingExpiry(briefedOn), -1)
}

export function isBriefingValid(briefing, today) {
  if (!briefing || !isDateString(briefing.briefedOn)) return false
  return briefing.briefedOn <= today && today < getBriefingExpiry(briefing.briefedOn)
}

export function hasValidBriefingIn(briefings, userId, category, today) {
  return isBriefingValid(getLatestBriefing(briefings, userId, category), today)
}

// Status of one record in the register, so a superseded or expired row is never read as current.
export function getBriefingStatus(briefing, briefings, today) {
  const latest = getLatestBriefing(briefings, briefing.userId, briefing.category)
  if (latest?.id !== briefing.id) return 'Superseded'
  return isBriefingValid(briefing, today) ? 'Valid' : 'Expired'
}

// R11: only the safety part of a check-out decision. F3 applies its own loan rules on top.
export function checkSafety({ item, user, briefings, today }) {
  if (!item) return { allowed: false, reason: 'Unknown item.' }
  if (!user) return { allowed: false, reason: 'No borrower selected.' }
  if (!item.requiresBriefing) {
    return { allowed: true, reason: `${item.name} does not need a safety briefing.` }
  }
  if (!isBorrower(user)) {
    return { allowed: false, reason: `${user.name} is not a borrower account.` }
  }

  const latest = getLatestBriefing(briefings, user.id, item.category)
  if (!latest) {
    return { allowed: false, reason: `${user.name} has no ${item.category} safety briefing on record (BR07).` }
  }
  if (latest.briefedOn > today) {
    return { allowed: false, reason: `${user.name}'s ${item.category} briefing is dated ${latest.briefedOn}, which is after today.` }
  }
  if (!isBriefingValid(latest, today)) {
    return {
      allowed: false,
      reason: `${user.name}'s ${item.category} briefing from ${latest.briefedOn} expired on ${getBriefingExpiry(latest.briefedOn)} (BR07).`,
    }
  }
  return {
    allowed: true,
    reason: `${user.name} has a valid ${item.category} briefing, good through ${getLastValidDay(latest.briefedOn)}.`,
  }
}

// R10: returns error messages. An empty list means the record can be saved.
export function validateBriefingInput({ recorder, borrower, category, briefedOn, safetyCategories, today }) {
  const errors = []
  if (!canRecordBriefings(recorder)) errors.push('Only the safety officer can record briefings.')
  if (!isBorrower(borrower)) errors.push('Choose a borrower (student, staff borrower or lecturer).')
  if (!safetyCategories.includes(category)) errors.push('Choose a category that has safety-flagged equipment.')
  if (!isDateString(briefedOn)) errors.push('Enter a valid briefing date.')
  else if (briefedOn > today) errors.push(`The briefing date cannot be after today (${today}).`)
  return errors
}
