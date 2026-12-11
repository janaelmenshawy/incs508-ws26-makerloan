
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

Date: 27 Nov 2026 (AI use)
Tool: OpenAI Codex
Team Member: Fady Maher (Member 6)
Purpose: Implement and verify the MakerLoan prototype foundation.
Output Produced: App shell and F1–F5 navigation, demo role and account pickers, a shared store with localStorage persistence, seed data, date and reset controls, BR01–BR08 constants and date helpers, requirement badge styling, and an integration guide. The prototype changes were delivered in PR #1.
How Verified, Tested, or Modified: Codex ran `npm ci`, `npm run dev`, `npm run lint`, and `npm run build`. Chrome checks covered navigation, all seven roles, the three student accounts, date changes, persistence after refresh, reset, and badge rendering. Node checks covered rule values and date arithmetic. The account and role selectors received explicit labels after the first browser test, and the rerun passed.
Recorded: 29 Nov 2026. Codex added this entry at Member 6's request.

---

---

Date: 30 Nov 2026
Tool: Claude Code (Anthropic)
Team Member: Amina Samer (Member 3)
Purpose: Build the F3 prototype screens: Login (R07), Desk: Check-out (R08) and Desk: Check-in (R09). AI was used only for the prototype, not for the SRS.
Output Produced: The files in M1/prototype/src/features/F3/: F3Page.jsx, Login.jsx, DeskCheckout.jsx, DeskCheckin.jsx and f3Logic.js.
How Verified, Tested, or Modified: Lint and production build pass. Node checks of f3Logic.js with a stub for canCheckout covered: success for a student (due 7 days), staff (14 days) and lecturer (course end date, required), refusal for Makerspace-only, Damaged and already-loaned items, and check-in with Damaged updating the item condition. Modifications: none.

---

Date: 30 Nov 2026
Tool: Claude Code (Anthropic)
Team Member: Amina Samer (Member 3)
Purpose: Fix two check-out bugs in F3 reported in peer feedback (M1/prototype/src/features/F3/f3Logic.js and DeskCheckout.jsx).
Output Produced: (1) canCheckout is now called only for safety-flagged items, so non-safety items no longer get refused with "Safety checks are unavailable" while F4 is missing. (2) The course end date field is now always visible on the check-out form and is required when the borrower is a lecturer.
How Verified, Tested, or Modified: Lint and production build pass. A Node check showed a student can check out ITM-001 (non-safety), a lecturer gets due date 2026-12-20 when a course end date is given, and the safety-flagged drill still goes through canCheckout. Modifications: none.

---

Date: 30 Nov 2026
Tool: Antigravity (Google)
Team Member: Ziad Islam (Member 2)
Purpose: Build the F2 prototype screens: Catalog / Availability view (R04), Take-home reservation form (R05), and Lecturer course reservation form (R06). AI was used only for the prototype, not for the SRS.
Output Produced: The files in M1/prototype/src/features/F2/: F2Page.jsx, f2Logic.js, AvailabilityView.jsx, ReservationForm.jsx, CourseReservationForm.jsx, and F2.css.
How Verified, Tested, or Modified: Lint (`npm run lint`) and production build (`npm run build`) passed with zero errors. Node unit test checks verified all business rules and edge cases: R04 availability determination on chosen date (distinguishing available items from damaged/missing items, active loans, and active reservations), R05 take-home reservation validation (rejecting pickup dates > 7 days ahead per BR02, rejecting a fourth reservation when reaching the 3 active reservations limit per BR03, rejecting Makerspace-only items, and updating the visible "x of 3" active reservations counter upon reservation creation), and R06 lecturer course reservation validation (enforcing single category, rejecting quantities > 10 units per BR05, rejecting durations > 4 weeks / 28 days per BR05, rejecting start dates > 3 months ahead per BR05, and restricting access to the Lecturer persona). Modifications: none.

---

Date: 30 Nov 2026
Tool: Claude Code (Anthropic, Claude Opus 5.5)
Team Member: Ahmed Atef
Purpose: Align the prototype with the final SRS. The earlier prototype followed an older draft that had different R01–R15 numbering, BR01–BR08 and F4/F5 swapped. AI was used to rebuild the prototype, write tests and documentation, and tidy the repository. The SRS text was written by the team; the AI only copied the final version into `M1/SRS.md`.
Output Produced: A new `M1/prototype/src/domain/` (pure business logic per feature, with BR-01–BR-05 in one place), `src/state/` (versioned store that is safe across tabs), `src/screens/` (the 10 SRS 3.1 screens plus Health, each with R-badges), 60 automated tests in `M1/prototype/test/`, `M1/prototype/README.md` (setup, demo accounts, R01–R15 traceability table) and `docs/ARCHITECTURE.md`/`docs/VERIFICATION.md`. The old draft-based feature folders were removed. PRs #16 and #17 were closed as superseded by the final SRS, and merged branches were deleted.
How Verified, Tested, or Modified: `npm test` (60/60 pass, including every SRS "Test:" line, edge cases, and concurrency between two simulated tabs), `npm run lint` (clean), and `npm run build` (OK). I checked the app by hand in the browser: the R12 and R15 refusals, check-out/check-in, overdue filter, notice log, rule settings and the R03 benchmark (p95 0.5 ms). Two lint errors from the AI's first version (an impure call during render, and a non-component export) were fixed. Results are recorded in `M1/prototype/docs/VERIFICATION.md`.

---

Date: 9 Dec 2026
Tool: ChatGPT (OpenAI)
Team Member: Valen George (Member 2)
Purpose: Remove the retired F5 Safety clearance functionality from the M2 prototype,following the team's decision to remove F5. AI was used only for prototype implementation guidance and documentation updates, not for writing or editing the SRS.
Output Produced: Guidance for removing the safety role, BR-05 checks, safety briefing functionality, safety-related item flags, F5 screens and tests. Also provided guidance for updating the prototype README, architecture documentation and verification documentation.
How Verified, Tested, or Modified: I applied the changes manually. Ran `npm run verify` successfully: 53 tests passed across 15 suites, lint reported 0 problems, and the production build succeeded. A search of the prototype source, tests and documentation found no remaining references to the retired safety functionality. Modifications: implemented the changes manually following AI guidance.

---

Date: 10 Dec 2026
Tool: Claude (Anthropic, Claude Sonnet 5.5)
Team Member: Fady Maher (Member 6)
Purpose: Update the M2 prototype for the modified requirements (R01, R04, R07, R09) and finish removing what F5 left behind. AI was used only for the prototype and its documentation, not for the SRS.
Output Produced: Changes in M2/prototype: lecturer loan period no longer depends on a course (BR-01), Power tools removed from the demo data (AS-6), R21/R23/R24 badges and refusal codes on existing behaviour, new tests for R07 and R24, a fixed `npm test` script, a new storage key, and updated README, ARCHITECTURE and VERIFICATION notes.
How Verified, Tested, or Modified: Claude ran `npm run verify` (57 tests pass, lint clean, build OK) and a headless Chromium smoke test of the changed flows.

---

Date: 11 Dec 2026
Tool: Antigravity (Google)
Team Member: Ziad Islam (Member 5)
Purpose: Implement F6 Semester reports (R16–R22) in the M2 prototype, including pure report logic, CSV exports, the manager-only Reports screen, automated tests, and prototype documentation updates. AI was used only for the prototype, not for the SRS.
Output Produced: Added `isoWeek` and `weeksInRange` to `M2/prototype/src/domain/dates.js`; created `M2/prototype/src/domain/reports.js` (R16–R22 report calculations and RFC 4180 CSV serializers), `M2/prototype/src/screens/Reports.jsx` (period picker, Usage, Demand, Overdue, Lost-and-damaged tables with Export CSV buttons and R16–R22 badges), and `M2/prototype/test/f6-reports.test.js` (9 automated tests covering every SRS R16–R22 test); wired Reports into `M2/prototype/src/screens/screens.js` (manager-only) and added heading styles in `M2/prototype/src/ui/app.css`; updated `M2/prototype/README.md`, `docs/ARCHITECTURE.md`, and `docs/VERIFICATION.md`.
How Verified, Tested, or Modified: Ran `npm run verify` in `M2/prototype`: all 66 tests across 24 suites pass (including all R16–R22 acceptance tests and R22 PII checks), ESLint reports 0 problems, and the Vite production build succeeds cleanly. Modifications: none.

---

Date: 11 Dec 2026
Tool: Claude Code (Anthropic, Claude Sonnet 5.5)
Team Member: Ahmed Atef
Purpose: Audit `Itr2` against the team's final Milestone 2 SRS and the Milestone 2 brief, and fix the gaps. The SRS text was not written by the AI.
Output Produced: `M2/SRS.md` replaced with the final Version 2.0 text. In `M2/prototype`: the item-overview screen and its CSV now use one column list (`OVERVIEW_COLUMNS` and `overviewTable` in `src/domain/overview.js`), so the CSV has the same columns as the screen (R21). Seed finance asset numbers were made unique (`FIN-LP001` instead of `FIN-001` for every `-001` item). Tests were added for both, and the R20 test now expects the unique asset numbers.
How Verified, Tested, or Modified: Compared every requirement line of `M2/SRS.md` with the `Itr1` SRS by script: untagged lines are identical, `[deleted]` lines keep their text, and the 15 tags use the exact format. `npm run verify` in `M2/prototype` passes (70 tests, lint clean, build OK). Modifications: none yet by the team member; the team member should review this entry before submission.
Follow-up (11 Dec 2026, same tool): checked every SRS "Test:" line against the prototype. Fixed the check-out refusal text so it says the item is reserved (R24 test b), made a role that may not open Reports get a "Not allowed" message instead of a silent redirect (SRS 4.6.2), added the missing R24 (b) and (d) tests and corrected a stale R01 test title. Verified with `npm run verify` (70 tests) and by hand in the browser as desk assistant and manager. The team member should review this entry.
