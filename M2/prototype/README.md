# MakerLoan prototype (Milestone 2)

A browser prototype of MakerLoan for Iteration 2. F5 Safety clearance is removed, F1 to F4 follow the modified requirements, and F6 Semester reports (R16–R22) is added. Each screen and control carries a small badge such as `R04`, which names the requirement it demonstrates.

## Run it

You need Node.js 20 or newer. From `M2/prototype`:

```sh
npm ci
npm run dev        # open http://localhost:5173
```

Other scripts:

| Command | What it does |
| --- | --- |
| `npm test` | Runs the 66 automated checks (unit, integration, concurrency, edge cases) with Node's built-in test runner |
| `npm run lint` | ESLint |
| `npm run build` | Production build in `dist/` (any static web server can host it) |
| `npm run verify` | Runs test, lint and build together |

The app keeps its data in the browser (localStorage), so a refresh keeps your changes. **Reset demo** in the top bar puts back the seed data and sets the clock to **Mon 30 Nov 2026, 10:00**. Sign-in is per tab, so you can open two tabs as two different people.

## Demo accounts (simulated university sign-in, R05)

| University ID | Name | Role | Set up to show |
| --- | --- | --- | --- |
| s1001 | Leila Hassan | Student | Holds reservation RES-1 (VR-001, pickup today) |
| s1002 | Omar Nabil | Student | Camera CA-001 is overdue, so they are blocked by BR-04 |
| s1003 | Mariam Adel | Student |
| s1004 | Karim Fathy | Student | Holds 3 items (2 loans + 1 reservation), the BR-02 student maximum |
| st2001 | Nadia Salem | Staff | 14-day loans |
| l3001 | Prof. Lea Hoffmann | Lecturer | 28-day loans |
| a4001 | Samir Aziz | Desk assistant | Check-out, check-in, overview, notices |
| m5001 | Jonas Richter | Manager | Desk screens above, plus catalog editing, CSV export, rule settings and F6 Reports |


## Demo script and traceability (R01–R13, R16–R24)

Each row follows the SRS "Test:" line for that requirement. "Test file" names the automated check.

| Req | Type | Feature | Screen (role) | How to demonstrate | Code | Test file |
| --- | --- | --- | --- | --- | --- | --- |
| R01 | FR | F1 | Catalog (manager) | **Add item**: fill in all six fields, save. **Edit**: change the condition. Reload, and the values are still there. A duplicate ID is refused. | `domain/catalog.js` `saveItem` | `f1-catalog.test.js` |
| R02 | FR | F1 | Catalog (anyone) | Search "sony": CA-002 shows **On loan** and its due date under "Next free". Filter by category. | `catalog.js` `searchItems` | `f1-catalog.test.js` |
| R03 | NFR | F1 | Catalog | Click **Run search benchmark**: 2,000 items × 100 searches, p95 shown against the 2 s target. Each search also shows its time. | `catalog.js` search index | `f1-catalog.test.js` (100 concurrent searches) |
| R04 | FR | F2 | Reserve, My reservations (borrower) | (a) Nadia reserves EK-001 for tomorrow: confirmed. (b) Leila tries EK-001 on an overlapping date: refused (R04). (c) Karim reserves anything: refused (BR-02). (d) Leila reserves CA-002 (on loan) for a date after its due date: confirmed. | `domain/reservations.js` `reserve` | `f2-reservations.test.js` |
| R05 | C | F2 | Sign-in | Only university sign-in is offered; user records have no password field. | `screens/SignIn.jsx`, `domain/seed.js` | `f2-reservations.test.js` |
| R06 | NFR | F2 | Health (`#/health`, no sign-in) | Shows status OK, version, uptime and the 99% monthly target for an uptime monitor. | `screens/Health.jsx` | `f2-reservations.test.js` |
| R07 | FR | F3 | Desk check-out (assistant) | EK-001 + s1001: the loan is saved with borrower, assistant, time and a due date 7 days later (BR-01). Staff get 14 days, lecturers 28, and makerspace-only items (MI-002) are due today by 18:00. VR-001 + s1001 collects RES-1: it shows as Collected and counts once. | `domain/loans.js` `checkOut` | `f3-desk.test.js` |
| R08 | FR | F3 | Desk check-in (assistant) | CA-002 as Good → Available. LP-001 as Damaged with a note → Out of service. | `loans.js` `checkIn` | `f3-desk.test.js` |
| R09 | FR | F3 | Item overview (assistant, manager) | Tick **Overdue only**: just CA-001 (Omar). Filter by status and category. Borrowers don't see this screen. | `domain/overview.js` `overviewRows` | `f3-desk.test.js` |
| R10 | C | F3 | — | Runs in any modern browser; dependencies are React (MIT) and build tools (MIT); no new hardware. | `package.json` | `f3-desk.test.js` (licence check) |
| R11 | FR | F4 | Notice log (assistant, manager), My reservations (borrower) | Check out an item, then move the demo clock across its due date: reminder 1 day before, overdue 1 day after, repeat every 3 days, **Lost** at 21 days (manager notified). Jumping the clock never creates duplicates. | `domain/overdue.js`, `policy.js` `noticeSchedule` | `f4-overdue.test.js` |
| R12 | FR | F4 | Reserve, Desk check-out | As Omar, reserve: "Not allowed: you still have an overdue item (BR-04)." At the desk the same message appears. Check in CA-001 and both work again. | `domain/eligibility.js` | `f4-overdue.test.js` |
| R13 | NFR | F4 | Rule settings (manager) | Set student loan days to 10 and save. The next student check-out is due in 10 days; existing loans keep their date. No code change needed. | `domain/settings.js`, `rules.js` | `f4-overdue.test.js` |
| R23 | FR | F2 | My reservations (borrower) | After **Reset demo**, click **+1 day** until the clock is past 12:00 on 1 Dec: RES-1 turns Expired and VR-001 is Available. | `reservations.js` `expireReservations` | `f2-reservations.test.js` |
| R24 | FR | F3 | Desk check-out (assistant) | EK-001 + s1004: refused (BR-02). VR-001 + st2001: refused, reserved by someone else. VR-002 + s1001: refused, the loan would reach the pickup date. | `loans.js` `checkOut` | `f3-desk.test.js` |
| R16 | FR | F6 | Reports (manager only) | Sign in as Jonas Richter (`m5001`) and open **Reports**. Narrow the period so a known loan falls outside it; it disappears from every report. Widen the period and it returns. Desk assistants and borrowers cannot open Reports. | `domain/reports.js`, `screens/Reports.jsx` | `f6-reports.test.js` |
| R17 | FR | F6 | Reports — Usage (manager) | Pick a period covering multiple calendar weeks: each category shows check-outs per ISO week and the period total. | `reports.js` `usageReport` | `f6-reports.test.js` |
| R18 | FR | F6 | Reports — Demand (manager) | Items are ranked highest first by reservations + check-outs in the period with their category; a collected reservation counts once. | `reports.js` `demandReport` | `f6-reports.test.js` |
| R19 | FR | F6 | Reports — Overdue (manager) | Each category shows loans due in the period, how many came back late, and how many are still out. | `reports.js` `overdueReport` | `f6-reports.test.js` |
| R20 | FR | F6 | Reports — Lost and damaged (manager) | Lists items marked Lost (BR-04) or checked in Damaged/Incomplete (R08) during the period with finance asset numbers, new status, date changed and check-in note; earlier items are excluded. | `reports.js` `lostAndDamagedReport` | `f6-reports.test.js` |
| R21 | FR | F6 | Item overview, Reports (manager) | Click **Export CSV** on a filtered Item overview or any of the four reports to download a spreadsheet CSV with the exact screen rows and columns. Desk assistants see no export button. | `overview.js` `toCsv`, `reports.js` `*Csv` | `f3-desk.test.js`, `f6-reports.test.js` |
| R22 | NFR | F6 | Reports and CSV files | None of the R17–R20 report screens or downloaded CSV files contain any borrower's name or university ID. | `domain/reports.js`, `screens/Reports.jsx` | `f6-reports.test.js` |

R14 and R15 are deleted with F5.

Business-rule values exist in one place: `src/domain/rules.js` (defaults) and the manager's Rule settings (live values).

## What is simulated

- **University SSO (SRS 3.3)**: the sign-in screen lists the university accounts instead of redirecting to the real identity provider.
- **E-mail (SRS 3.4)**: notices are written to the notice log with `channel: e-mail` instead of being sent.
- **Time**: the demo clock in the top bar stands in for the daily scheduler.
- **Hosting (R06/R10)**: the build is a static web app that IT can serve from its VM. The health page is what an uptime monitor would poll.

More detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/VERIFICATION.md](docs/VERIFICATION.md).
