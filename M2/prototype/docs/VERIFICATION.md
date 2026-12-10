# Verification notes

Run on 30 Nov 2026 with Node 26, Windows 11 and Chromium (the Claude desktop browser pane).

## Results

| Check | Command | Result |
| --- | --- | --- |
| Automated tests | `npm test` | 53 passed, 0 failed (15 suites, about 349 ms) |
| Lint | `npm run lint` | 0 problems |
| Production build | `npm run build` | OK (80.38 kB gzipped JS) |

## What the suites cover

- **Unit tests** (`f1`–`f4` files): cover the retained F1–F4 prototype functionality and its acceptance tests.
- **Edge cases**: hold released at exactly 12:00 (still held at 11:59); pickup at +14 days accepted and +15 refused; overdue block starts the day after the due date, not on it; Lost on day 21, not day 20; makerspace-only items due the same day with no reminder; BR-02 counting loans and reservations together; Out of service, Lost, makerspace-only and unknown items; IDs with extra spaces and different letter case; CSV quoting and formula neutralisation; invalid rule settings.
-- **Integration** (`integration.test.js`): reserve → collect → reminder → overdue → Lost → BR-04 block → found again; persistence across reloads; corrupted storage; storage unavailable.
- **Concurrency**: two tabs reserving the same item and day (exactly one wins, the other gets R04); desk check-out vs. a reservation in another tab; two tabs ticking the clock (no duplicate notices, version only increases); one borrower reserving from six tabs (the BR-02 limit still holds); 100 concurrent searches over 2,000 items (R03).

## Browser smoke test (manual, against `npm run dev`)

1. Signed in as Omar (s1002) → Reserve EK-001 → "Not allowed: you still have an overdue item (BR-04)." (R12)
2. Signed in as Samir (a4001) → Desk check-out PT-001 to s1002 → BR-04 refusal; `pt-001` to ` s1001 ` → checked out, due 2026-12-07 (R07, BR-01)
3. Desk check-in CA-001 as Damaged → "now Out of service" (R08)
4. Item overview renders with filters (R09); notice log shows 4 seeded notices (R11)
5. Signed in as Richter (m5001) → Rule settings: student days = 10 saved (R13); catalog and health pages render (R01–R03, R06)

## Test output

The final verification run completed successfully:

- Tests: 53
- Suites: 15
- Passed: 53
- Failed: 0
- Cancelled: 0
- Skipped: 0