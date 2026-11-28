
### 2026-11-28 | Claude (Anthropic) | Valen George
**Purpose:** F1 catalog module, item list and screen navigation (`M1/prototype/src/features/F1/F1Page.jsx`).
**What the AI produced:** A React component that lists all items from the shared store in a table, shows Add/Edit buttons only to the Makerspace staff role, and switches between the list, form and detail screens. It also placed the R01 and R02 badges.
**How it was verified, tested and changed:** I ran the app with `npm run dev` and checked that the 9 seed items appear. As Student there are no Add/Edit buttons; as Makerspace staff the Add item and Edit buttons appear. I did not edit `shared/`, `data/` or `App.jsx`.

### 2026-11-28 | Claude (Anthropic) | Valen George
**Purpose:** F1 Item Form for creating and editing items (R01, R03) (`M1/prototype/src/features/F1/ItemForm.jsx`).
**What the AI produced:** A form with item ID, name, category, loan type (values from `BR.BR01`), a safety-flag checkbox and a manually typed asset register number field with no sync button. It validates required fields and shows an error for a duplicate item ID (case-insensitive). It saves through `updateDemoData`.
**How it was verified, tested and changed:** I created a new item and confirmed it appears in the list. I tried the duplicate ID `ITM-001` (and lowercase) and got an error with nothing saved. I submitted with an empty name and got the required error. I edited an item and confirmed the ID is locked. I confirmed the asset register field says it is entered manually and that no sync button exists. I refreshed the page and the item persisted, and Reset demo data removed it.

### 2026-11-28 | Claude (Anthropic) | Valen George
**Purpose:** F1 Item Detail screen with condition dropdown and note (R02) (`M1/prototype/src/features/F1/ItemDetail.jsx`).
**What the AI produced:** A detail screen showing the item's fields and its status, plus a condition dropdown (Good, Damaged, Missing from `CONDITIONS`) and a free-text note that only Makerspace staff can edit.
**How it was verified, tested and changed:** As Makerspace staff I set ITM-001 to Damaged with a note, saved, and saw the status update and the Condition column change in the list. I set it back to Good. As Student I opened Details and saw no dropdown. The change persisted after a refresh and Reset demo data restored it.

### 2026-11-28 | Claude (Anthropic) | Valen George
**Purpose:** Git help (cloning, branching, commit paths, pushing) while working on F1.
**What the AI produced:** Terminal commands and explanations only. No project code.
**How it was verified, tested and changed:** I ran the commands myself and checked the results with `git status` and `git log`.
---

Date: 28 Nov 2026
Tool: Claude (claude.ai)
Team Member: Habiba Khaled (Member 5)
Purpose: Build the F5 prototype screens: Reservation list (R13), Overdue and reminders (R14) and Manager report (R15). AI was used only for the prototype, not for the SRS.
Output Produced: The 7 files in M1/prototype/src/features/F5/: F5Page.jsx, f5Logic.js, useReservationExpiry.js, ReservationList.jsx, OverdueReminders.jsx, ManagerReport.jsx and F5.css.
How Verified, Tested, or Modified: Tested each screen by hand in the browser. R13: after Reset, RES-001 is Active and the VR headset is unavailable; one "+1 day" turns RES-001 to Expired and the headset to Available. R14: the reminder log has 3 entries on 27 Nov, 4 on 28 Nov and 8 on 2 Dec, with no duplicates. R15: as Manager on 28 Nov, 2 loans, 1 overdue return and 2 damaged or missing items; as Student, "Access denied". The code also passed lint and a production build. Modifications: none

---

Date: 28 Nov 2026
Tool: Claude Code (Claude Opus 5.5)
Team Member: Ahmed Atef (Member 4)
Purpose: Rebuild the F4 prototype after the earlier F4 work was reverted: record a briefing (R10), check-out safety check (R11) and the append-only briefing register (R12), using BR07 from `brRules.js`. AI was used only for the prototype and its README demo table, not for the SRS.
Output Produced: 8 files in M1/prototype/src/features/F4/: F4Page.jsx, safetyRules.js, safetyRules.test.js, registerF4.js, EligibilityCheck.jsx, RecordBriefingForm.jsx, BriefingRegister.jsx and F4.css. The "F4 demo" table in M1/prototype/README.md.
How Verified, Tested, or Modified: `npm run lint` and `npm run build` pass, and the 10 unit tests in safetyRules.test.js pass (`node --test src/features/F4/`), including the BR07 boundary and a leap-day date. In the browser after Reset: Leila + drill allowed, Omar refused (no briefing), Mariam refused (expired), Leila + soldering station refused, Leila + tripod allowed. As Safety officer, a future date, an already-expired date and a duplicate entry are rejected; recording Omar / Power tools today makes Omar allowed. A Student sees only their own rows, a Desk assistant gets "Access denied" for the register, and no edit or delete controls exist. On 2027-10-26 Leila is allowed and on 2027-10-27 she is refused. No console errors.

---

Date: 28 Nov 2026
Tool: Claude Code (Claude Opus 5.5)
Team Member: Ahmed Atef (Member 4)
Purpose: Align the F4 prototype with the final team plan numbering. R10 is the check-out refusal, R11 is recording briefings with officer delegation, and R12 is role-based access to briefing records and loan histories with a per-role access test. AI was used only for the prototype, its tests and the README demo table, not for the SRS.
Output Produced: In M1/prototype/src/features/F4/, new files CheckoutSafetyNotice.jsx (R10, for F3 to reuse), AuthorizeRecorders.jsx (R11), LoanHistory.jsx, RoleAccessTable.jsx and AccessDenied.jsx (R12). Changes to safetyRules.js (R12 access rule, access matrix and access test, R11 delegation rules), EligibilityCheck.jsx, RecordBriefingForm.jsx, BriefingRegister.jsx, F4Page.jsx, F4.css and safetyRules.test.js. A `test` script in package.json, the F4 demo table, and the `canRecordBriefings` field note in M1/prototype/README.md.
How Verified, Tested, or Modified: `npm test` (18 tests, including one access test per role), `npm run lint` and `npm run build` pass. I clicked through the README F4 demo table in the browser after Reset demo data: the refusals for Omar and Mariam, the pass for Leila, recording and authorization as Safety officer, recording as the authorized Desk assistant, "Access denied" for Student, Staff borrower, Lecturer and Makerspace staff, and "7 of 7 roles pass".
