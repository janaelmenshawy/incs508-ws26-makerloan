# MakerLoan prototype

Run from `M1/prototype`.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`. Use `npm run lint` and `npm run build` to check the app.

Member 6 owns `src/shared/` and `src/data/seed.js`. Members 1–5 own their respective `src/features/F1` through `F5` folders. Members 6 and 7 own `src/App.jsx`.

## Shared store

Each feature page subscribes to the same store. From `src/features/F1/F1Page.jsx` or any sibling feature page:

```jsx
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { BR } from '../../shared/brRules.js'
import { CONDITIONS } from '../../shared/demoConfig.js'
import { updateDemoData, useDemoStore } from '../../shared/store.js'

function ItemCondition({ itemId }) {
  const { data } = useDemoStore()
  const item = data.items.find(candidate => candidate.id === itemId)
  if (!item) return null

  function markDamaged() {
    updateDemoData(({ items }) => ({
      items: items.map(candidate => candidate.id === itemId
        ? { ...candidate, condition: CONDITIONS.DAMAGED }
        : candidate),
    }))
  }

  return (
    <button type="button" onClick={markDamaged}>
      Mark {item.name} Damaged <RequirementBadge id="R02" />
    </button>
  )
}

const loanTypes = Object.values(BR.BR01)
```

- Read `useDemoStore()` inside React components and `getDemoState()` in event handlers or plain functions. A snapshot contains `data`, `demoDate`, `activeUserId` and `persistenceAvailable`. `getActiveUser(snapshot?)` returns the selected record or `null`. F3 can call `setActiveUser(userId)` to synchronize its account picker with the shell.
- Treat snapshots as read-only. Call `updateDemoData(current => ({ items, loans }))` with only the changed collections and fresh arrays. Its synchronous callback receives the latest data. Return related changes in one call, such as a new loan and its collected reservation, so all pages observe the same update.
- The browser persists one snapshot under `makerloan.demo.v1`. Refreshing in the same browser and origin restores data, date and account. Run the demo in one tab. `resetDemoData()` restores a fresh copy of the original seed, the initial date and the default account.
- Consume `useDemoClock()` inside components and `getDemoClock()` in plain functions. Use `setDemoDate(date)` or `advanceDemoDay()` to change it. Compare `YYYY-MM-DD` dates with `date` and `YYYY-MM-DDTHH:mm` timestamps with `now`. Both represent the demo calendar and use fixed-width, timezone-free strings. `addDays` and `addCalendarMonths` in `dates.js` handle calendar arithmetic. Month shifts clamp to the last valid day in the destination month.

## Record shapes for feature owners

IDs are stable strings. For new IDs, keep item IDs unique as entered by staff and use `crypto.randomUUID()` for generated records. Refer to other records by ID and match category strings exactly.

| Collection | Fields |
| --- | --- |
| `items` | `id`, `name`, `category`, `loanType`, `condition`, `notes`, `requiresBriefing` (boolean), `assetRegisterRef` (manual reference) |
| `users` | `id`, `name`, `role`. Proposed optional `canRecordBriefings` boolean for F4 delegation. |
| `briefings` | `id`, `userId`, `category`, `briefedOn` (date), `recordedById` |
| `reservations` | Common fields `id`, `type`, `borrowerId`, `reservedOn`, `pickupDate`, `status`. Individual adds `itemId`. Proposed Course fields `category`, `quantity`, `endDate`, with `pickupDate` as the first day of the course range. |
| `loans` | `id`, `itemId`, `borrowerId`, `assistantId`, `checkedOutAt` (timestamp), `dueOn` (date), `returnedAt` (timestamp or `null`), `returnCondition` (condition or `null`), `reservationId` (ID or `null`). Multiple loans can point to one course reservation. |

- **F1 and F2** import `CONDITIONS`, `RESERVATION_TYPES`, `RESERVATION_STATUSES` and `ROLES` from `demoConfig.js` as needed. Item availability can use shared items, their loans and reservations. F2 and F5 should confirm the proposed course shape and the `Active`, `Collected`, `Expired` transitions together.
- **F3** imports `getLoanDueDate({ role, checkedOutOn, courseEndDate })` from `brRules.js`. Pass the date portion of `checkedOutAt` as `checkedOutOn`. It returns the due date or `null` when no rule matches or a lecturer course end date is missing. `canCheckout(item, user)` in `store.js` returns `{ allowed, reason }`.
- **F4** calls `registerSafetyChecks({ hasValidBriefing, canCheckout })` from a plain F4 module loaded at startup. The callbacks can read `getDemoState()` and `getDemoClock()` on each invocation. `hasValidBriefing(user, category)` returns a boolean. Until registration, both shared helpers deny the safety check. Coordinate the callback implementation with F3.
- **F5** uses `getPickupDeadline(pickupDate)` and `BR.BR08.reminderOffsetsDays` from `brRules.js`. The deadline is in the `now` timestamp format. F5 owns expiry, reminders and reports. Let Member 6 know if the reminder log needs an additional persisted collection or a clock listener mounted at app startup.

## Demo setup

`demoConfig.js` sets the initial date to 27 November 2026, holds the simulated time at 12:00 and assumes the desk opens daily at 09:00. These are configurable demo assumptions. Rule values live in `brRules.js`.

- The Student role has three accounts. Leila Hassan has a current Power tools briefing, Omar Nabil has none, and Mariam Adel has a briefing from 13 months earlier.
- On reset, `LON-001` is overdue and `LON-002` is due tomorrow. `RES-001` is active and has a pickup deadline of 28 November at 11:00. One click on **+1 day** puts the demo clock at 28 November 12:00, past that deadline. F5 applies the resulting status change once integrated.
- **Reset demo data** restores the same equipment, users, records, account and clock each time.

## F4 demo: safety briefing control (R10–R12)

Open the **F4 Safety** tab after **Reset demo data** (demo date 27 November 2026). Rule unit tests: `node --test src/features/F4/`.

| Step | Expected result | Req |
| --- | --- | --- |
| Role **Desk assistant**: check Leila Hassan + ⚠ Cordless drill | Allowed, Power tools briefing valid through 2027-10-26 | R11 |
| Omar Nabil + ⚠ Cordless drill | Refused, no Power tools briefing | R11 |
| Mariam Adel + ⚠ Cordless drill | Refused, briefing of 2025-10-27 was valid through 2026-10-26 | R11 |
| Leila Hassan + ⚠ Soldering station | Refused, no Soldering briefing | R11 |
| Leila Hassan + Tripod | Allowed, item needs no briefing | R11 |
| Desk assistant opens the register | Access denied, no record form | R12 |
| Role **Safety officer**: record a briefing dated later than today | Error, nothing saved | R10 |
| Record Omar / Power tools / 2025-11-27 | Error, it would already be expired | R10 |
| Record Leila / Power tools / 2026-10-27 | Error, duplicate entry | R10 |
| Record Omar / Power tools / today, then re-check Omar + drill | Saved; check now Allowed; clearance overview updates | R10, R11 |
| Role **Student** (Leila) | "Am I cleared to borrow?" for herself only; register shows only her rows; no edit or delete controls | R11, R12 |
| Set the demo date to 2027-10-26, then 2027-10-27 | Leila + drill Allowed, then Refused | R11, BR07 |
| Flag a new item category in F1 | That category appears in the F4 record form and the gate applies to it | R10, R11 |

F3 calls `canCheckout(item, user)` from `store.js`. `src/features/F4/registerF4.js` installs the F4 check at startup, so F3 gets the same decision shown here.
