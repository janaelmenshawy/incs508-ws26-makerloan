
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

### 2026-11-28 | Claude Code (Claude Opus 5.5) | Ahmed Atef
**Purpose:** Rebuild the F4 prototype (R10-R12) after the first version was reverted in PR #6.
**What the AI produced:** `safetyRules.js` (briefing validity, check-out safety check and input validation, with no React), `registerF4.js` (connects the check to the shared store through `registerSafetyChecks`), `RecordBriefingForm.jsx` (R10), `EligibilityCheck.jsx` (R11), `BriefingRegister.jsx` (R12), `F4Page.jsx` and `F4.css`, all in `M1/prototype/src/features/F4/`. Nothing outside the F4 folder was changed.
**How it was verified, tested and changed:** A Node script ran 22 checks on the rules: the seed borrowers (Leila allowed, Omar refused with no briefing, Mariam refused as expired), a briefing dated today, the last valid day and the expiry day, 29 Feb and 31 Jan dates, the latest briefing replacing older ones, a future date, a non-borrower, and an unflagged category. `npm run lint` and `npm run build` passed. In the browser, as Safety officer, a future date was rejected, a briefing for Omar was saved, and Omar then became allowed for the cordless drill. As Student, only the student's own briefings show and the borrower field is locked. As Desk assistant, no records show. Reset demo data restored the seed.

### 2026-11-28 | Claude Code (Claude Opus 5.5) | Ahmed Atef
**Purpose:** Draft SRS section 4.4 (F4, R10-R12) and BR07 in section 5.5.
**What the AI produced:** The 4.4 description and priority, the stimulus/response table, the R10-R12 table with case source and prototype location, and the BR07 row.
**How it was verified, tested and changed:** The rows were checked against the case (BG4, the problem statement, the "left open" list) and the prototype behaviour listed above. BR07 matches `BR.BR07` in `brRules.js`.

### 2026-11-28 | Claude Code (Claude Opus 5.5) | Ahmed Atef
**Purpose:** Read-only PDRE and traceability review of the whole SRS and prototype for the team.
**What the AI produced:** A list of findings, each with its owner. No teammate files were edited.
**How it was verified, tested and changed:** Each finding points to a line in `M1/SRS.md` or a file in the prototype so its owner can check it.
