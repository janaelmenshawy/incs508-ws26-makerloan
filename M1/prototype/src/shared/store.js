// OWNER: Member 6. Shared data store (items, users, briefings, reservations, loans).
// Agreed return shapes, so Members 3 and 4 can code against them now:
export function hasValidBriefing(user, category) {
  return true // Member 4 replaces this
}
export function canCheckout(item, user) {
  return { allowed: true, reason: '' } // Member 4 replaces this
}