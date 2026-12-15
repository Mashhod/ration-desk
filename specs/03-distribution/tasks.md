# Tasks: Distribution day

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (D3, U7): Before any code, confirm and add the approved Distribution contract additions to `AGENTS.md` section 10: a `DistributionRecord` type (at least slip number, date, masked CNIC, head name, family size/package type, quantities for 5 items) and `getDistributionHistory()` on `RationDesk` (returns successful distribution records for display; refused attempts never included; CNIC masked). Do not rename/change existing contract names, inputs, or outputs. | Files: `AGENTS.md` | Time: 10 min | Done when: the two additions are listed in section 10 and all existing contract entries remain unchanged.

- [x] 2 (R16): Write R16 tests in `tests/03-distribution.test.ts`: R16-a eligible family succeeds and gets a slip; R16-b review family refused with clear supervisor-check message and no stock/slip/history change; R16-c not-eligible family refused with clear message and no stock/slip/history change. Use made-up data and fixed dates. | Files: `tests/03-distribution.test.ts` | Time: 20 min | Done when: R16-a/b/c exist with IDs and are red until `distribute` is built.

- [x] 3 (R17): Write R17 test: R17-a unregistered CNIC refused with clear "not registered" message and no stock/slip/history change. | Files: `tests/03-distribution.test.ts` | Time: 10 min | Done when: R17-a exists with ID and asserts no state change.

- [x] 4 (R18): Write R18 tests: R18-a same-family second attempt in same calendar month (2026-12-03 then 2026-12-28) refused with clear already-received-this-month message and no stock/second-slip/second-record change; R18-b boundary success when previous was 2026-12-31 and next is 2027-01-01 with sufficient stock. | Files: `tests/03-distribution.test.ts` | Time: 20 min | Done when: R18-a/b exist with IDs and cover same-month and next-month boundary.

- [x] 5 (R19): Write R19 tests: R19-a 4-member Small package quantities (10/5/2/2/2); R19-b 5-member Large package quantities (20/10/4/4/4); R19-c insufficient stock (Sugar 3 for Large package) refused with clear insufficient-stock message and stock/history unchanged; R19-d exactly enough Small stock succeeds and stock becomes 0/0/0/0/0. | Files: `tests/03-distribution.test.ts` | Time: 20 min | Done when: R19-a/b/c/d exist with IDs and R19-c/d assert exact stock values.

- [x] 6 (R20): Write R20 tests: R20-a successful Small distribution reduces stock by exact quantities (30/20/10/10/10 -> 20/15/8/8/8); R20-b refused review attempt leaves stock unchanged. | Files: `tests/03-distribution.test.ts` | Time: 10 min | Done when: R20-a/b exist with IDs and compare full stock records.

- [x] 7 (R21): Write R21 tests: R21-a first successful distribution gets slip number 1; R21-b next successful distribution gets slip number 2; R21-c refused insufficient-stock attempt consumes no slip number and next success gets next sequence number. | Files: `tests/03-distribution.test.ts` | Time: 15 min | Done when: R21-a/b/c exist with IDs and prove refused attempts do not consume slips.

- [x] 8 (R16-R21, D2, D4): Implement `distribute` in `lib/ration-desk.ts` with deterministic check order R17 -> R16 -> R18 -> R19, date validation (`YYYY-MM-DD`), month-key check (`YYYY-MM`), package selection (Small 1-4, Large 5+), and atomic behavior: on any failure return clear error and change no stock/no slip/no history; on success deduct exact package, create record, return slip string and package. Keep lib pure (no React/storage/DB/auth). | Files: `lib/ration-desk.ts` | Time: 30 min | Done when: R16-R21 tests pass.

- [x] 9 (D3, D4, U7): Implement distribution history/state round-trip: add `DistributionRecord`/history storage, `getDistributionHistory()` (masked CNIC, newest-first records for display), and include distribution data in `getData()`/`createRationDesk(saved?)` restore without breaking families/stock. | Files: `lib/ration-desk.ts`, `AGENTS.md` (only if task 1 not yet reflected in code/types) | Time: 20 min | Done when: history contains only successful distributions with masked CNICs and saved/restored desk keeps slip sequence/history.

- [x] 10 (R16-R21): Run focused distribution tests, then full `npm test`; fix only proven mismatches with the spec. Never skip, weaken, or delete tests. | Files: `lib/ration-desk.ts`, `tests/03-distribution.test.ts` | Time: 15 min | Done when: `npm test` passes with all R16-R21 tests present and Features 01/02 remain green.

- [x] 11 (U1-U7): Build `/distribution` page UI: heading/instructions, CNIC lookup, date input defaulting to today (`YYYY-MM-DD`), family summary card (name, masked CNIC, area, members, status badge, package badge), required-vs-available stock preview for 5 items, "Distribute ration" action with disabled-reason helper text, success/error alerts, and newest-first distribution history table. UI must use lib functions for decisions and never show full CNIC. | Files: `app/distribution/page.tsx`, `app/page.tsx` (if adding home link) | Time: 30 min | Done when: page renders and supports lookup/distribute flow with masked CNIC and clear messages.

- [x] 12 (U1-U8): Apply responsive/accessible styling and manual smoke checks with made-up data at 360px, 768px, and 1024px: stacked mobile layout, no horizontal page overflow, scrollable history container, visible labels/focus rings, text status indicators, live-region messages, and duplicate-submit protection while action is pending. | Files: `app/distribution/page.tsx` | Time: 20 min | Done when: U1-a through U7-a pass by manual smoke and no full CNIC appears anywhere.

- [x] Last (R16-R21, U1-U8): Run `npm test` and `npm run build`, then set the Distribution spec status to Done when the feature is complete. | Files: `specs/03-distribution/spec.md` | Time: 10 min | Done when: both commands are green and `spec.md` status is Done.
