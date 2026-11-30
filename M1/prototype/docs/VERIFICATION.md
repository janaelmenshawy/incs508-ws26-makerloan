# Verification notes

Run on 30 Nov 2026 with Node 26, Windows 11 and Chromium (the Claude desktop browser pane).

## Results

| Check | Command | Result |
| --- | --- | --- |
| Automated tests | `npm test` | 60 passed, 0 failed (17 suites, about 150 ms) |
| Lint | `npm run lint` | 0 problems |
| Production build | `npm run build` | OK (about 82 kB gzipped JS) |
| R03 in-app benchmark | Catalog → Run search benchmark | p95 0.50 ms, max 1.80 ms (target ≤ 2,000 ms) |
| Browser smoke test | see below | All passed, no console errors |

## What the suites cover

- **Unit tests, one per SRS "Test:" line** (`f1`–`f5` files): every R01–R15 acceptance test is written as a test named after it, e.g. "(c) a student at the BR-02 maximum is refused, naming BR-02 (SRS R04 test c)".
- **Edge cases**: hold released at exactly 12:00 (still held at 11:59); pickup at +14 days accepted and +15 refused; overdue block starts the day after the due date, not on it; Lost on day 21, not day 20; briefing valid the day before its 12-month anniversary and expired on it; makerspace-only items due the same day with no reminder; BR-02 counting loans and reservations together; Out of service, Lost, makerspace-only and unknown items; IDs with extra spaces and different letter case; CSV quoting and formula neutralisation; invalid rule settings.
- **Integration** (`integration.test.js`): reserve → collect → reminder → overdue → Lost → BR-04 block → found again; clearance → safety-item reservation → check-out; persistence across reloads; corrupted storage; storage unavailable.
- **Concurrency**: two tabs reserving the same item and day (exactly one wins, the other gets R04); desk check-out vs. a reservation in another tab; two tabs ticking the clock (no duplicate notices, version only increases); one borrower reserving from six tabs (the BR-02 limit still holds); 100 concurrent searches over 2,000 items (R03).

## Browser smoke test (manual, against `npm run dev`)

1. Signed in as Omar (s1002) → Reserve EK-001 → "Not allowed: you still have an overdue item (BR-04)." (R12)
2. Signed in as Samir (a4001) → Desk check-out PT-001 to s1002 → BR-04 refusal; to s1003 → "Not allowed: no valid safety briefing for Power tools (BR-05)." (R15); `pt-001` to ` s1001 ` → checked out, due 2026-12-07 (R07, BR-01)
3. Desk check-in CA-001 as Damaged → "now Out of service" (R08)
4. Item overview renders with filters (R09); notice log shows 4 seeded notices (R11)
5. Signed in as Richter (m5001) → Rule settings: student days = 10 saved (R13); safety briefings, catalog and health pages render (R14, R01–R03, R06)

## Test output

```
▶ R01 create and edit item records
  ✔ saves all seven fields and edits condition (SRS R01 test)
  ✔ refuses non-managers, duplicate IDs (case-insensitive), missing fields and bad enums
  ✔ setting an Out of service item back to Good makes it Available (Appendix B)
✔ R01 create and edit item records
▶ R02 search, filter, status and next free date
  ✔ an item on loan shows "On loan" and its due date (SRS R02 test)
  ✔ filters by category and matches name case-insensitively
  ✔ shows every status: Available, Reserved, On loan, Out of service, Lost
✔ R02 search, filter, status and next free date
▶ R03 search performance
  ✔ p95 of 100 concurrent searches over 2,000 items is under 2 s
✔ R03 search performance
▶ R04 reservations
  ✔ (a) reserves a free item (SRS R04 test a)
  ✔ (b) refuses an overlapping date with the reason (SRS R04 test b)
  ✔ refuses dates that overlap an open loan, allows after its due date
  ✔ (c) a student at the BR-02 maximum is refused, naming BR-02 (SRS R04 test c)
  ✔ (d) an uncollected reservation is released at the BR-03 hold time (SRS R04 test d)
  ✔ enforces the BR-03 pickup window: today to 14 days ahead
  ✔ refuses makerspace-only (BR-01), Out of service and unknown items, and non-borrowers
  ✔ a borrower can cancel only their own active reservation
  ✔ lecturer course reservations use the BR-01 course period for overlap
✔ R04 reservations
▶ R05 university sign-in only (constraint)
  ✔ user records hold no password field
  ✔ the sign-in screen offers only university sign-in
✔ R05 university sign-in only (constraint)
▶ R06 availability
  ✔ a health page exists that reports status and the 99% target
✔ R06 availability
▶ R07 check-out
  ✔ records borrower, assistant, time and BR-01 due date (SRS R07 test)
  ✔ uses staff 14 days, lecturer 28 days for course use, staff period otherwise
  ✔ makerspace-only items are due the same day by desk closing
  ✔ accepts IDs with different case and whitespace (scanner input)
  ✔ collects the borrower's own reservation and blocks someone else's held item
  ✔ refuses when the loan would run into a future reservation by someone else
  ✔ refuses unknown IDs, items on loan, Out of service items and non-desk users
✔ R07 check-out
▶ R08 check-in
  ✔ Good -> Available; Damaged with note -> Out of service (SRS R08 test)
  ✔ Incomplete -> Out of service; refuses items not on loan and bad conditions
✔ R08 check-in
▶ R09 item overview and CSV
  ✔ overdue filter shows only loans past their due date; CSV has the same rows (SRS R09 test)
  ✔ filters by status and category and lists every item unfiltered
  ✔ escapes commas, quotes and formula prefixes in CSV
  ✔ the overview screen is restricted to desk assistants and the manager
✔ R09 item overview and CSV
▶ R10 free browser app (constraint)
  ✔ uses only MIT-licensed npm dependencies
✔ R10 free browser app (constraint)
▶ R11 BR-04 notice schedule
  ✔ moves the clock across a loan: each step on the right day, Lost on the threshold day (SRS R11 test)
  ✔ item turns Lost exactly on the threshold day, not the day before
  ✔ is idempotent: re-running and jumping the clock never duplicates notices
  ✔ stops notices once the item is returned
  ✔ a Lost item that comes back in Good condition becomes Available (Appendix B)
  ✔ a same-day makerspace-only loan gets no reminder before it starts
✔ R11 BR-04 notice schedule
▶ R12 overdue block
  ✔ refuses reservation and check-out until the late item is checked in (SRS R12 test)
  ✔ blocks from 1 day after the due date, not on the due date itself
✔ R12 overdue block
▶ R13 rule settings
  ✔ a new student period applies to the next check-out, the old loan keeps its date (SRS R13 test)
  ✔ BR-04 changes affect only later loans (policy frozen on each loan)
  ✔ BR-02 and BR-03 changes apply to the next reservation
  ✔ only the manager may change settings; invalid values and BR-05 are rejected
✔ R13 rule settings
▶ R14 record safety briefings
  ✔ a briefing dated today clears; one older than BR-05 shows expired (SRS R14 test)
  ✔ is valid up to the day before 12 months, expired on the anniversary
  ✔ is per category
  ✔ only the safety officer records briefings; future dates and unknown IDs refused
✔ R14 record safety briefings
▶ R15 safety gate
  ✔ refuses reservation and check-out without clearance, both work after R14 (SRS R15 test)
  ✔ an expired briefing does not clear; a valid one does; non-flagged items need none
✔ R15 safety gate
▶ end-to-end flows
  ✔ reserve -> collect -> overdue notices -> Lost -> found again
  ✔ briefing -> safety item reservation -> desk check-out
  ✔ state and clock survive a reload from storage; reset restores the seed
  ✔ a corrupted saved snapshot falls back to the seed
  ✔ works with no storage and when storage throws
✔ end-to-end flows
▶ concurrency
  ✔ two tabs reserving the same item for the same day: exactly one wins
  ✔ desk check-out in one tab and reservation in another cannot double-book
  ✔ two tabs adding notices on clock moves never duplicate them; versions only increase
  ✔ the BR-02 limit holds when one borrower reserves from many tabs
✔ concurrency
ℹ tests 60
ℹ suites 17
ℹ pass 60
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```
