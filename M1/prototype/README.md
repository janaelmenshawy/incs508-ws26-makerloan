# MakerLoan prototype

Run from `M1/prototype`.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`. Use `npm test`, `npm run lint` and `npm run build` to check the app.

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
| `users` | `id`, `name`, `role`. Optional `canRecordBriefings` boolean, set by the safety officer in F4 to authorize a Desk assistant, Makerspace staff member or the Manager to record briefings (R11). |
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

Open the **F4 Safety** tab after **Reset demo data** (demo date 27 November 2026). Rule unit tests: `npm test`.

| Step | Expected result | Req |
| --- | --- | --- |
| Role **Desk assistant**: check Omar Nabil + ⚠ Cordless drill | Red "Check-out refused": no Power tools briefing | R10 |
| Mariam Adel + ⚠ Cordless drill | Refused: briefing of 2025-10-27 was valid through 2026-10-26 | R10 |
| Leila Hassan + ⚠ Cordless drill | Safety check passed, valid through 2027-10-26 | R10 |
| Leila Hassan + Tripod | Passed, item needs no briefing | R10 |
| Role **Safety officer**: record a briefing dated later than today, or 2025-11-27 | Error, nothing saved | R11 |
| Record Omar / Power tools / today, then switch to Desk assistant and re-check Omar + drill | Saved; check now passes | R11, R10 |
| Safety officer authorizes Samir Aziz (Desk assistant) | Samir listed as authorized | R11 |
| Switch to Samir and record a briefing | Saved, "Recorded by Samir Aziz"; Samir has no authorize control | R11 |
| Role **Student**, **Staff borrower**, **Lecturer** or **Makerspace staff** | "Access denied" on briefing records and loan histories | R12 |
| Role **Desk assistant**, **Safety officer** or **Manager** | Briefing records and loan histories are shown; no edit or delete controls | R12 |
| Any role: press **Run access test** | "7 of 7 roles pass" | R12 |
| Set the demo date to 2027-10-26, then 2027-10-27 | Leila + drill passes, then is refused | R10, BR07 |

### For F3 (Desk: Check-out)

`canCheckout(item, user)` in `store.js` returns `{ allowed, code, reason }` for the safety part of a check-out. `src/features/F4/registerF4.js` installs it at startup. Call it before completing a check-out and refuse when `allowed` is false. To show the red refusal with its R10 badge, render:

```jsx
import CheckoutSafetyNotice from '../F4/CheckoutSafetyNotice.jsx'

<CheckoutSafetyNotice item={item} borrower={borrower} />
```

F3 still applies its own R08 rules (Take-home only, condition Good, BR06 due date).
