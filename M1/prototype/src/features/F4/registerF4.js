// OWNER: Member 4. Installs the F4 safety checks that F3 calls through store.js.
// F4Page imports this module and App.jsx imports F4Page, so the checks are live from startup.
import { getDemoClock, getDemoState, registerSafetyChecks } from '../../shared/store.js'
import { checkSafety, hasValidBriefingIn } from './safetyRules.js'

registerSafetyChecks({
  hasValidBriefing(user, category) {
    if (!user) return false
    const snapshot = getDemoState()
    return hasValidBriefingIn(snapshot.data, user.id, category, getDemoClock(snapshot).date)
  },
  canCheckout(item, user) {
    const snapshot = getDemoState()
    return checkSafety({ item, user, data: snapshot.data, today: getDemoClock(snapshot).date })
  },
})
