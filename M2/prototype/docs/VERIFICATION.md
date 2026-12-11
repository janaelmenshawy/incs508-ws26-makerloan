# Verification notes

Automated checks run on 11 Dec 2026 with Node 22.

## Results

| Check | Command | Result |
| --- | --- | --- |
| Automated tests | `npm test` | 68 passed, 0 failed (24 suites) |
| Lint | `npm run lint` | 0 problems |
| Production build | `npm run build` | OK (82.28 kB gzipped JS) |

## What the suites cover

- **Unit tests** (`f1`–`f4`, `f6` files): cover F1–F4 and F6 Semester reports (R16–R22) along with their SRS acceptance tests, including manager-only access, ISO calendar week aggregation, single-counting of collected reservations, overdue breakdown, lost/damaged status changes with asset numbers and notes, CSV export fidelity, and zero borrower PII in R17–R20.
- **Edge cases**: hold released at exactly 12:00 (still held at 11:59); pickup at +14 days accepted and +15 refused; overdue block starts the day after the due date, not on it; Lost on day 21, not day 20; makerspace-only items due the same day with no reminder; BR-02 counting loans and reservations together; Out of service, Lost, makerspace-only and unknown items; IDs with extra spaces and different letter case; CSV quoting and formula neutralisation; invalid rule settings.
-- **Integration** (`integration.test.js`): reserve → collect → reminder → overdue → Lost → BR-04 block → found again; persistence across reloads; corrupted storage; storage unavailable.
- **Concurrency**: two tabs reserving the same item and day (exactly one wins, the other gets R04); desk check-out vs. a reservation in another tab; two tabs ticking the clock (no duplicate notices, version only increases); one borrower reserving from six tabs (the BR-02 limit still holds); 100 concurrent searches over 2,000 items (R03).

## Browser smoke test (headless Chromium against `npm run dev`, 10 Dec 2026)

1. Desk check-out EK-001 to s1004: refused, BR-02 (R24)
2. VR-001 to st2001 and VR-002 to s1001: refused, reserved by someone else (R24)
3. VR-001 to s1001: checked out, RES-1 shows Collected (R07)
4. EK-002 to l3001: due 28 days later (BR-01)
5. Item overview with **Overdue only** shows just CA-001 (R09); the manager's **Export CSV** carries the R21 badge
6. The catalog has no Power tools, and no console errors appeared
