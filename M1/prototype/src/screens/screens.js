// Screen registry (SRS 3.1). Role access follows SRS 2.3 and 5.3; the nav shows only what a role may open.
import { BORROWER_ROLES, ROLES } from '../domain/rules.js'
import Catalog from './Catalog.jsx'
import { DeskCheckin, DeskCheckout } from './Desk.jsx'
import Health from './Health.jsx'
import MyReservations from './MyReservations.jsx'
import NoticeLog from './NoticeLog.jsx'
import Overview from './Overview.jsx'
import Reserve from './Reserve.jsx'
import RuleSettings from './RuleSettings.jsx'
import SafetyBriefings from './SafetyBriefings.jsx'

const EVERYONE = Object.values(ROLES)

export const SCREENS = [
  { id: 'catalog', label: 'Catalog', feature: 'F1', reqs: 'R01 R02 R03', roles: EVERYONE, Component: Catalog },
  { id: 'reserve', label: 'Reserve', feature: 'F2', reqs: 'R04', roles: BORROWER_ROLES, Component: Reserve },
  { id: 'mine', label: 'My reservations', feature: 'F2', reqs: 'R04 R11', roles: BORROWER_ROLES, Component: MyReservations },
  { id: 'checkout', label: 'Desk check-out', feature: 'F3', reqs: 'R07', roles: [ROLES.ASSISTANT, ROLES.MANAGER], Component: DeskCheckout },
  { id: 'checkin', label: 'Desk check-in', feature: 'F3', reqs: 'R08', roles: [ROLES.ASSISTANT, ROLES.MANAGER], Component: DeskCheckin },
  { id: 'overview', label: 'Item overview', feature: 'F3', reqs: 'R09', roles: [ROLES.ASSISTANT, ROLES.MANAGER], Component: Overview },
  { id: 'notices', label: 'Notice log', feature: 'F4', reqs: 'R11', roles: [ROLES.ASSISTANT, ROLES.MANAGER], Component: NoticeLog },
  { id: 'settings', label: 'Rule settings', feature: 'F4', reqs: 'R13', roles: [ROLES.MANAGER], Component: RuleSettings },
  { id: 'safety', label: 'Safety briefings', feature: 'F5', reqs: 'R14 R15', roles: [ROLES.SAFETY, ROLES.MANAGER], Component: SafetyBriefings },
  { id: 'health', label: 'Health', feature: 'F2', reqs: 'R06', roles: EVERYONE, Component: Health },
]

export function screensFor(role) {
  return SCREENS.filter(s => s.roles.includes(role))
}
