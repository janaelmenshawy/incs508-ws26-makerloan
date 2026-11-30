// OWNER: Member 2. Pure helper functions and business rules for F2 (R04, R05, R06).
import { BR } from '../../shared/brRules.js'
import { addCalendarMonths, addDays, isDateString } from '../../shared/dates.js'
import { CONDITIONS, RESERVATION_STATUSES, RESERVATION_TYPES, ROLES } from '../../shared/demoConfig.js'

export function daysBetween(fromDate, toDate) {
  const from = Date.parse(`${fromDate}T00:00:00Z`)
  const to = Date.parse(`${toDate}T00:00:00Z`)
  return Math.round((to - from) / 86400000)
}

function dateOf(timestamp) {
  return timestamp ? timestamp.slice(0, 10) : null
}

function findUser(users, userId) {
  return users.find(u => u.id === userId)
}

function formatUserName(users, userId) {
  const u = findUser(users, userId)
  return u ? u.name : userId
}

// ==========================================
// R04: Equipment Availability on Chosen Date
// ==========================================

export function checkItemAvailability(item, targetDate, data) {
  if (!item) return { available: false, reason: 'Unknown item' }
  if (!isDateString(targetDate)) return { available: false, reason: 'Invalid date' }

  // 1. Condition check (R02 condition drives availability)
  if (item.condition !== CONDITIONS.GOOD) {
    const noteText = item.notes ? ` (${item.notes})` : ''
    return {
      available: false,
      reason: `Unavailable: condition is ${item.condition}${noteText}`,
      code: 'CONDITION',
    }
  }

  // 2. Active loan overlapping the chosen date
  for (const loan of data.loans) {
    if (loan.itemId !== item.id) continue
    const checkedOutOn = dateOf(loan.checkedOutAt)
    const returnedOn = dateOf(loan.returnedAt)

    if (returnedOn) {
      if (checkedOutOn && targetDate >= checkedOutOn && targetDate <= returnedOn) {
        return {
          available: false,
          reason: `Unavailable: on loan to ${formatUserName(data.users, loan.borrowerId)} on this date (returned ${returnedOn})`,
          code: 'ON_LOAN',
        }
      }
    } else {
      // Loan is still open
      if (checkedOutOn && targetDate >= checkedOutOn) {
        if (loan.dueOn && targetDate <= loan.dueOn) {
          return {
            available: false,
            reason: `Unavailable: currently on loan to ${formatUserName(data.users, loan.borrowerId)} (due ${loan.dueOn})`,
            code: 'ON_LOAN',
          }
        }
        // If targetDate is past dueOn and loan is not returned, the item is overdue and unavailable
        if (loan.dueOn && targetDate > loan.dueOn) {
          return {
            available: false,
            reason: `Unavailable: loan to ${formatUserName(data.users, loan.borrowerId)} is overdue (was due ${loan.dueOn})`,
            code: 'OVERDUE_LOAN',
          }
        }
      }
    }
  }

  // 3. Active individual reservations overlapping the chosen date
  for (const res of data.reservations) {
    if (res.type === RESERVATION_TYPES.INDIVIDUAL && res.itemId === item.id && res.status === RESERVATION_STATUSES.ACTIVE) {
      if (res.pickupDate === targetDate || (res.reservedOn && targetDate >= res.reservedOn && targetDate <= res.pickupDate)) {
        return {
          available: false,
          reason: `Unavailable: reserved by ${formatUserName(data.users, res.borrowerId)} (pickup ${res.pickupDate})`,
          code: 'RESERVED',
        }
      }
    }
  }

  // 4. Active course reservations covering this category on targetDate
  for (const res of data.reservations) {
    if (res.type === RESERVATION_TYPES.COURSE && res.status === RESERVATION_STATUSES.ACTIVE) {
      if (res.category === item.category && res.startDate && res.endDate) {
        if (targetDate >= res.startDate && targetDate <= res.endDate) {
          // Check how many items in this category are reserved for the course
          const categoryItems = data.items.filter(i => i.category === item.category && i.condition === CONDITIONS.GOOD)
          const needed = res.quantity ?? 1
          if (categoryItems.length <= needed) {
            return {
              available: false,
              reason: `Unavailable: reserved for course (${res.quantity} units of ${res.category} reserved ${res.startDate} to ${res.endDate})`,
              code: 'COURSE_RESERVATION',
            }
          }
        }
      }
    }
  }

  return {
    available: true,
    reason: 'Available',
    code: 'AVAILABLE',
  }
}

// ==========================================
// R05: Individual Take-Home Reservation Validation
// ==========================================

export function getActiveReservationsForUser(reservations, userId) {
  return reservations.filter(res => res.borrowerId === userId && res.status === RESERVATION_STATUSES.ACTIVE)
}

export function validateIndividualReservation({ data, borrower, itemId, pickupDate, demoDate }) {
  if (!borrower) {
    return { ok: false, reason: 'No borrower is currently signed in.' }
  }

  // Role check: Students and Staff borrowers can make individual reservations
  const allowedRoles = [ROLES.STUDENT, ROLES.STAFF_BORROWER]
  if (!allowedRoles.includes(borrower.role)) {
    return {
      ok: false,
      reason: `Individual reservations are available for Students and Staff borrowers only. Current persona: ${borrower.role}. Switch persona to Student or Staff borrower.`,
    }
  }

  // Active reservation limit check (BR03)
  const activeReservations = getActiveReservationsForUser(data.reservations, borrower.id)
  const maxAllowed = BR.BR03.maxActiveReservations
  if (activeReservations.length >= maxAllowed) {
    return {
      ok: false,
      reason: `Borrower ${borrower.name} already has ${activeReservations.length} of ${maxAllowed} active reservations (BR03 limit reached). A fourth reservation is not permitted.`,
      activeCount: activeReservations.length,
      limit: maxAllowed,
    }
  }

  // Item existence and Take-home check (BR01)
  if (!itemId) {
    return { ok: false, reason: 'Please select an item to reserve.' }
  }
  const item = data.items.find(i => i.id === itemId)
  if (!item) {
    return { ok: false, reason: `Item with ID ${itemId} not found.` }
  }
  if (item.loanType !== BR.BR01.TAKE_HOME) {
    return {
      ok: false,
      reason: `${item.name} (${item.id}) is ${item.loanType}. Only Take-home items can be reserved for loan (BR01).`,
    }
  }

  // Pickup date checks
  if (!pickupDate || !isDateString(pickupDate)) {
    return { ok: false, reason: 'Please enter a valid pickup date (YYYY-MM-DD).' }
  }
  if (pickupDate < demoDate) {
    return {
      ok: false,
      reason: `Pickup date (${pickupDate}) cannot be in the past (current demo date is ${demoDate}).`,
    }
  }

  // BR02 window check: pickup date at most 7 days after reservation date (demoDate)
  const maxPickupDate = addDays(demoDate, BR.BR02.maxPickupLeadDays)
  if (pickupDate > maxPickupDate) {
    return {
      ok: false,
      reason: `Pickup date (${pickupDate}) is too far ahead. Under BR02, the pickup date may be at most ${BR.BR02.maxPickupLeadDays} days after the reservation date (${demoDate}). Latest allowed pickup date is ${maxPickupDate}.`,
      maxPickupDate,
    }
  }

  // Item availability on pickup date check
  const availability = checkItemAvailability(item, pickupDate, data)
  if (!availability.available) {
    return {
      ok: false,
      reason: `${item.name} is not available on ${pickupDate}: ${availability.reason}.`,
    }
  }

  return { ok: true, item, borrower, pickupDate }
}

export function applyIndividualReservation(data, { item, borrower, pickupDate }, demoDate) {
  // Generate unique reservation ID
  const existingNumbers = data.reservations
    .map(r => {
      const match = r.id.match(/^RES-(\d+)$/)
      return match ? parseInt(match[1], 10) : 0
    })
    .filter(n => !isNaN(n))
  const nextNum = Math.max(0, ...existingNumbers) + 1
  const id = `RES-${String(nextNum).padStart(3, '0')}`

  const newReservation = {
    id,
    type: RESERVATION_TYPES.INDIVIDUAL,
    itemId: item.id,
    borrowerId: borrower.id,
    reservedOn: demoDate,
    pickupDate,
    status: RESERVATION_STATUSES.ACTIVE,
  }

  return {
    reservations: [...data.reservations, newReservation],
    reservation: newReservation,
  }
}

// ==========================================
// R06: Lecturer Course Reservation Validation
// ==========================================

export function validateCourseReservation({ lecturer, category, quantity, startDate, endDate, demoDate }) {
  if (!lecturer) {
    return { ok: false, reason: 'No user is currently signed in.' }
  }

  // Role check: Only Lecturers may place course reservations
  if (lecturer.role !== ROLES.LECTURER) {
    return {
      ok: false,
      reason: `Course reservations are restricted to Lecturers (e.g. Prof. Hoffmann). Current persona: ${lecturer.role}. Switch persona to Lecturer.`,
    }
  }

  // Category check: Exactly one category (BR05)
  if (!category || typeof category !== 'string' || !category.trim()) {
    return { ok: false, reason: 'Please select an equipment category for the course reservation (BR05).' }
  }

  // Quantity check: At most 10 units (BR05)
  const qty = parseInt(quantity, 10)
  if (isNaN(qty) || qty < 1) {
    return { ok: false, reason: 'Quantity must be at least 1 unit.' }
  }
  if (qty > BR.BR05.maxUnits) {
    return {
      ok: false,
      reason: `Course reservations may cover at most ${BR.BR05.maxUnits} units (BR05 limit). Requested: ${qty} units.`,
      limit: BR.BR05.maxUnits,
      requested: qty,
    }
  }

  // Dates validity check
  if (!startDate || !isDateString(startDate)) {
    return { ok: false, reason: 'Please select a valid start date (YYYY-MM-DD).' }
  }
  if (!endDate || !isDateString(endDate)) {
    return { ok: false, reason: 'Please select a valid end date (YYYY-MM-DD).' }
  }
  if (startDate < demoDate) {
    return {
      ok: false,
      reason: `Course start date (${startDate}) cannot be in the past (current demo date is ${demoDate}).`,
    }
  }
  if (endDate < startDate) {
    return { ok: false, reason: `Course end date (${endDate}) cannot be earlier than start date (${startDate}).` }
  }

  // Duration check: At most 4 weeks (BR05)
  const durationDays = daysBetween(startDate, endDate)
  const maxDurationDays = BR.BR05.maxDurationWeeks * 7 // 28 days
  if (durationDays > maxDurationDays) {
    return {
      ok: false,
      reason: `Course reservation duration cannot exceed ${BR.BR05.maxDurationWeeks} weeks (28 days) (BR05 limit). Requested duration: ${durationDays} days (${startDate} to ${endDate}).`,
      limitDays: maxDurationDays,
      durationDays,
    }
  }

  // Advance lead time check: Made at most 3 months ahead (BR05)
  const maxAdvanceDate = addCalendarMonths(demoDate, BR.BR05.maxLeadMonths)
  if (startDate > maxAdvanceDate) {
    return {
      ok: false,
      reason: `Course reservations may be made at most ${BR.BR05.maxLeadMonths} months in advance (BR05 limit). Maximum allowed start date is ${maxAdvanceDate}. Requested start date: ${startDate}.`,
      maxAdvanceDate,
    }
  }

  return { ok: true, lecturer, category: category.trim(), quantity: qty, startDate, endDate }
}

export function applyCourseReservation(data, { lecturer, category, quantity, startDate, endDate }, demoDate) {
  const existingNumbers = data.reservations
    .map(r => {
      const match = r.id.match(/^RES-C-(\d+)$/)
      return match ? parseInt(match[1], 10) : 0
    })
    .filter(n => !isNaN(n))
  const nextNum = Math.max(0, ...existingNumbers) + 1
  const id = `RES-C-${String(nextNum).padStart(3, '0')}`

  const newCourseReservation = {
    id,
    type: RESERVATION_TYPES.COURSE,
    category,
    quantity,
    startDate,
    endDate,
    borrowerId: lecturer.id,
    reservedOn: demoDate,
    status: RESERVATION_STATUSES.ACTIVE,
  }

  return {
    reservations: [...data.reservations, newCourseReservation],
    reservation: newCourseReservation,
  }
}
