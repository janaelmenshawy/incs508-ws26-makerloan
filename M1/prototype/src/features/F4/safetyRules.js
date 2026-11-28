// OWNER: Member 4. Pure F4 rules for R10-R12 (team plan numbering). No React and no store access, so every rule is unit-testable.
// The briefing validity period is read from BR.BR07 only (SRS 5.5).
import { BR } from '../../shared/brRules.js'
import { addCalendarMonths, addDays, isDateString } from '../../shared/dates.js'
import { ROLES } from '../../shared/demoConfig.js'

export const BORROWER_ROLES = [ROLES.STUDENT, ROLES.STAFF_BORROWER, ROLES.LECTURER]

export const SAFETY_CODES = {
  NOT_REQUIRED: 'not-required',
  VALID: 'valid',
  NO_ITEM: 'no-item',
  NO_USER: 'no-user',
  NO_BRIEFING: 'no-briefing',
  EXPIRED: 'expired',
}

export const BRIEFING_STATUS = {
  VALID: 'Valid',
  EXPIRED: 'Expired',
  SUPERSEDED: 'Superseded',
}

// ---------- Roles ----------

export function isBorrower(user) {
  return Boolean(user) && BORROWER_ROLES.includes(user.role)
}

// ---------- R11: who records briefings ----------

// Roles the safety officer may authorize to record briefings on their behalf.
export const DELEGATE_ROLES = [ROLES.DESK_ASSISTANT, ROLES.MAKERSPACE_STAFF, ROLES.MANAGER]

// The safety officer, or a person the officer has authorized (the `canRecordBriefings` flag on the user record).
export function canRecordBriefings(user) {
  return user?.role === ROLES.SAFETY_OFFICER || (DELEGATE_ROLES.includes(user?.role) && user?.canRecordBriefings === true)
}

// Only the safety officer authorizes. An authorized person cannot pass the right on.
export function canAuthorizeRecorders(user) {
  return user?.role === ROLES.SAFETY_OFFICER
}

export function getDelegateCandidates(users) {
  return users.filter(user => DELEGATE_ROLES.includes(user.role))
}

// ---------- R12: access to briefing records and loan histories ----------

export const RECORD_ACCESS_ROLES = [ROLES.DESK_ASSISTANT, ROLES.SAFETY_OFFICER, ROLES.MANAGER]

export const ACCESS_RESOURCES = {
  BRIEFING_RECORDS: 'Briefing records',
  LOAN_HISTORIES: 'Loan histories',
}

// One rule for both resources: every user who is not a desk assistant, the safety officer or the manager is refused.
export function canAccessRecords(user) {
  return Boolean(user) && RECORD_ACCESS_ROLES.includes(user.role)
}

export function canAccessResource(user, resource) {
  return Object.values(ACCESS_RESOURCES).includes(resource) && canAccessRecords(user)
}

// Role x resource table computed from the live rule, so the screen cannot drift from the code.
export function getAccessMatrix(roles = Object.values(ROLES)) {
  return roles.map(role => ({
    role,
    access: Object.fromEntries(
      Object.values(ACCESS_RESOURCES).map(resource => [resource, canAccessResource({ role }, resource)]),
    ),
  }))
}

// Expected outcome per role as written in R12. The access test compares the live rule against this.
export const EXPECTED_RECORD_ACCESS = {
  [ROLES.STUDENT]: false,
  [ROLES.STAFF_BORROWER]: false,
  [ROLES.LECTURER]: false,
  [ROLES.DESK_ASSISTANT]: true,
  [ROLES.MAKERSPACE_STAFF]: false,
  [ROLES.SAFETY_OFFICER]: true,
  [ROLES.MANAGER]: true,
}

export function runAccessTest(roles = Object.values(ROLES)) {
  return getAccessMatrix(roles).map(({ role, access }) => {
    const expected = EXPECTED_RECORD_ACCESS[role]
    const passed = Object.values(access).every(allowed => allowed === expected)
    return { role, expected, access, passed }
  })
}

// ---------- Categories ----------

// The categories that need a briefing come from the F1 catalog flags, so a newly flagged item is covered at once.
export function getSafetyCategories(items) {
  return [...new Set(items.filter(item => item.requiresBriefing).map(item => item.category))].sort()
}

// ---------- BR07 validity ----------

// First day on which the briefing is no longer valid. Month ends clamp (2024-02-29 + 12 months = 2025-02-28).
export function getBriefingExpiry(briefedOn) {
  return addCalendarMonths(briefedOn, BR.BR07.validityMonths)
}

// Last day on which the briefing is still valid.
export function getLastValidDay(briefedOn) {
  return addDays(getBriefingExpiry(briefedOn), -1)
}

export function isBriefingValid(briefing, today) {
  if (!briefing || !isDateString(briefing.briefedOn) || !isDateString(today)) return false
  return briefing.briefedOn <= today && today < getBriefingExpiry(briefing.briefedOn)
}

// Only the latest briefing per borrower and category counts. On a date tie the later-recorded row wins.
export function getLatestBriefing(briefings, userId, category) {
  let latest = null
  for (const briefing of briefings) {
    if (briefing.userId !== userId || briefing.category !== category) continue
    if (!latest || briefing.briefedOn >= latest.briefedOn) latest = briefing
  }
  return latest
}

export function getBriefingStatus(briefing, briefings, today) {
  if (getLatestBriefing(briefings, briefing.userId, briefing.category)?.id !== briefing.id) return BRIEFING_STATUS.SUPERSEDED
  return isBriefingValid(briefing, today) ? BRIEFING_STATUS.VALID : BRIEFING_STATUS.EXPIRED
}

export function hasValidBriefingIn(data, userId, category, today) {
  return isBriefingValid(getLatestBriefing(data.briefings, userId, category), today)
}

// ---------- R10: check-out safety gate ----------

// Decides only the safety part of a check-out. F3 applies its own rules (availability, loan type, limits).
export function checkSafety({ item, user, data, today }) {
  if (!item) return { allowed: false, code: SAFETY_CODES.NO_ITEM, reason: 'No item selected.' }
  if (!item.requiresBriefing) {
    return { allowed: true, code: SAFETY_CODES.NOT_REQUIRED, reason: `${item.name} does not need a safety briefing.` }
  }
  if (!user) return { allowed: false, code: SAFETY_CODES.NO_USER, reason: 'No borrower selected.' }

  const latest = getLatestBriefing(data.briefings, user.id, item.category)
  if (!latest) {
    return {
      allowed: false,
      code: SAFETY_CODES.NO_BRIEFING,
      reason: `${user.name} has no ${item.category} safety briefing. The safety officer must record one first.`,
    }
  }
  if (!isBriefingValid(latest, today)) {
    return {
      allowed: false,
      code: SAFETY_CODES.EXPIRED,
      reason: `${user.name}'s ${item.category} briefing of ${latest.briefedOn} was valid through ${getLastValidDay(latest.briefedOn)}. A new briefing is needed.`,
    }
  }
  return {
    allowed: true,
    code: SAFETY_CODES.VALID,
    reason: `${user.name} has a valid ${item.category} briefing, valid through ${getLastValidDay(latest.briefedOn)}.`,
  }
}

// ---------- R11: recording a briefing ----------

// Returns error messages. An empty list means the briefing can be appended.
export function validateBriefingInput({ recorder, borrower, category, briefedOn, safetyCategories, briefings, today }) {
  const errors = []
  if (!canRecordBriefings(recorder)) errors.push('Only the safety officer or a person they authorize can record briefings.')
  if (!isBorrower(borrower)) errors.push('Choose a borrower (Student, Staff borrower or Lecturer).')
  if (!safetyCategories.includes(category)) errors.push('Choose a safety-flagged equipment category.')

  if (!isDateString(briefedOn)) {
    errors.push('Enter a valid briefing date.')
  } else if (briefedOn > today) {
    errors.push(`The briefing date cannot be later than today (${today}).`)
  } else if (getBriefingExpiry(briefedOn) <= today) {
    errors.push(`A briefing on ${briefedOn} would already be expired (valid through ${getLastValidDay(briefedOn)}).`)
  }

  if (errors.length === 0 && briefings.some(briefing =>
    briefing.userId === borrower.id && briefing.category === category && briefing.briefedOn === briefedOn)) {
    errors.push(`${borrower.name} already has a ${category} briefing recorded on ${briefedOn}.`)
  }
  return errors
}

export function createBriefing({ id, borrower, category, briefedOn, recorder }) {
  return { id, userId: borrower.id, category, briefedOn, recordedById: recorder.id }
}
