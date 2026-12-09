# Architecture

## Layout

```
src/
  domain/        pure JavaScript, no React: all business logic
    rules.js         BR-01..BR-05 default values, roles, statuses, refusal format
    policy.js        rule evaluations: due date, limit, hold time, overdue, BR-04 schedule
    eligibility.js   one guard chain for reserve and check-out (BR-04 -> BR-05 -> BR-02)
    status.js        derived item status (SRS Appendix B) + cached lookup indexes
    catalog.js       F1  R01 saveItem, R02/R03 searchItems
    reservations.js  F2  R04 reserve, cancel, BR-03 expiry
    loans.js         F3  R07 checkOut, R08 checkIn
    overview.js      F3  R09 rows, filters, CSV
    overdue.js       F4  R11 notice engine, tick()
    settings.js      F4  R13 updateSettings
    safety.js        F5  R14 recordBriefing, validity (used by R15)
    commands.js      the single command dispatcher
    seed.js          demo data and the 2,000-item generator
  state/
    store.js         versioned, persisted store (framework-free, testable)
    useStore.js      React binding and per-tab sign-in
  screens/           one component per SRS 3.1 screen, plus the role-gated registry
  ui/                shared components and CSS
test/                node:test suites per feature, plus integration/concurrency
```

## Decisions

**AD-1: A pure domain core, separate from React.** Every command is a function `(state, input, clock) → { ok, state } | { ok: false, rule, message }`. Each requirement's behaviour can be tested in milliseconds without a browser, and the screens stay thin. When the real backend arrives, the same modules can run on the server unchanged (SRS 1.2 open/closed principle).

**AD-2: Business rules live in one place (PDRE DRY/D, SRS 1.2).** Numbers exist only in `rules.js` (defaults) and `state.settings` (the manager's live values, R13). Requirements and screens read them; none repeat them. Changing a value is one edit, with no shotgun surgery.

**AD-3: One shared eligibility chain.** Reservation (R04) and check-out (R07) both call `checkEligibility`, which applies R12/BR-04, then R15/BR-05, then BR-02. Each rule is therefore enforced identically on both paths (no duplicate business), and every refusal names its rule in the SRS 3.1 format: `Not allowed: <reason> (<rule>).`

**AD-4: Status is derived, never stored.** Available, Reserved, On loan, Out of service and Lost are computed from the item's condition and lost flag plus its open loan and active reservations (Appendix B). Status can never drift out of sync with the records. Lookups use WeakMap-cached indexes that are rebuilt only when the underlying arrays change (immutable updates).

**AD-5: Values frozen at creation (R13).** A loan stores its due date and a copy of the BR-04 values in force at check-out. A reservation stores its hold time. Changing the settings therefore affects only loans and reservations created afterwards, as R13 requires.

**AD-6: Idempotent, catch-up overdue engine (R11).** `noticeSchedule(loan)` lists every BR-04 step with its date. `tick(clock)` logs each step on or before today that hasn't been logged yet, keyed `loan|type|date`. The results are identical whether the clock moves one day at a time or jumps a month, and running the engine twice (or in two tabs) never sends a duplicate.

**AD-7: Safe concurrency through serialized, re-validated writes.** All writes go through `store.dispatch`, which is synchronous and therefore atomic in a tab. Shared storage holds a version counter. Before each write the store adopts any newer snapshot another tab saved, then re-runs the command's checks against it. Two tabs reserving the same item for the same day therefore produce one success and one R04 refusal, and the BR-02 limit holds across tabs (see `test/integration.test.js`). In production the same rule becomes one transaction per command on the server.

**AD-8: Search performance (R03).** Search scans a precomputed lowercase key per item, cached per items array. 100 concurrent searches over 2,000 items take well under a millisecond each, far inside the 2 s p95 target (see VERIFICATION.md).

**AD-9: Availability and cost (R06, R10).** The build output is static files. IT can serve them from its VM with any free web server, and an uptime monitor polls `#/health`. All dependencies are free, MIT-licensed open source. There is no new hardware: the desk uses its existing PCs and browsers, and an optional keyboard-mode barcode scanner works with the ID fields.

**AD-10: Tests use Node's built-in runner.** `node --test` adds no dependency, which keeps R10 trivially true and makes the suite run in about 150 ms.

## Extending

- New notice channel: add it under SRS 3.4 and set `channel` in `overdue.js`. The schedule stays the same.
- New rule value: add it to `DEFAULT_SETTINGS` and `EDITABLE_RULES` in `rules.js`. The Rule settings screen renders it automatically.
- New screen: add a component and one entry in `screens/screens.js` with its roles and requirement IDs.
