// OWNER: Member 4. Installs the F4 safety checks into the shared store (contract in M1/prototype/README.md).
// Imported for its side effect by F4Page.jsx, which App.jsx loads at startup.
import { getDemoClock, getDemoState, registerSafetyChecks } from '../../shared/store.js'
import { checkSafety, hasValidBriefingIn } from './safetyRules.js'

registerSafetyChecks({
  hasValidBriefing(user, category) {
    if (!user) return false
    return hasValidBriefingIn(getDemoState().data.briefings, user.id, category, getDemoClock().date)
  },
  canCheckout(item, user) {
    return checkSafety({ item, user, briefings: getDemoState().data.briefings, today: getDemoClock().date })
  },
})
