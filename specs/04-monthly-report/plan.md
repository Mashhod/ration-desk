# Plan: Monthly Report

- Spec: specs/04-monthly-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Write one Vitest test for every Monthly Report acceptance criterion (R22-a through R26-d, UI-a through UI-d) in `tests/04-monthly-report.test.ts` first, using made-up names/CNICs/phones, fixed dates, and the existing desk contract. Then implement only the monthly-report rule parts of `lib/ration-desk.ts`: complete `getMonthlyReport(month)` (currently throws) to return the existing `MonthlyReport` shape (R22-R25) without changing its name, input, or output. Keep `lib/ration-desk.ts` pure (rules/data only, no React, storage, database, or auth). Reuse existing desk data (`families`, `distributions`, `ITEMS`, `AREAS`, `PACKAGES`, `maskCnic`, eligibility/package rules) and filter by calendar month using `YYYY-MM` date prefixes. For R26, add a small pure CSV builder export in `lib/ration-desk.ts` as an approved contract addition (recorded in `AGENTS.md` section 10 before code) so CSV content is testable in Vitest; the page only triggers the browser download. Build the `/monthly-report` page after logic tests pass; the page owns only month selection/UI state and uses lib functions for all calculations and masking.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `specs/04-monthly-report/spec.md` | Changed | Source of rules R22–R26, acceptance criteria, and UI/UX requirements (WHAT/WHY); status becomes Done only at the end. |
| `specs/04-monthly-report/plan.md` | Changed | This plan (HOW). |
| `specs/04-monthly-report/tasks.md` | Changed | Small, ordered tasks: contract check, tests first, then lib code, then UI. |
| `AGENTS.md` | Changed (approval needed before code) | Record any approved Feature 04 contract addition for CSV export (proposed: `buildMonthlyReportCsv`) in section 10; keep all existing names/inputs/outputs unchanged (`getMonthlyReport` stays the same). |
| `tests/04-monthly-report.test.ts` | New | One Vitest test per acceptance criterion (R22-a..R26-d, UI-a..UI-d) using contract names and made-up data. |
| `lib/ration-desk.ts` | Changed | Implement `getMonthlyReport(month)` and approved CSV helper; keep existing exports/names/inputs/outputs unchanged and lib pure. |
| `app/monthly-report/page.tsx` | New | Monthly Report screen: month picker, KPI cards, By Area table, Item Usage table, Eligible Not Served list, Download CSV action, empty states. |
| `app/page.tsx` | Changed (if needed) | Add a visible, focusable link/card to `/monthly-report` alongside existing page links. |
| `app/globals.css` / `app/layout.tsx` / `postcss.config.mjs` / `package.json` | Unchanged | Reuse existing Tailwind/App Router setup; no new packages, no env vars, no DB/auth code. |

## 3. Data
Monthly Report uses existing in-memory desk state only (families + distributions + stock context already in desk). No new stored data shape is required. `getMonthlyReport(month)` reads saved state and returns a computed `MonthlyReport`:

```json
{
  "familiesServed": 3,
  "byArea": {
    "Naya Nazimabad": 0,
    "Orangi": 0,
    "Korangi": 2,
    "Lyari": 1,
    "Malir": 0
  },
  "stockUsed": {
    "flour": 40,
    "rice": 20,
    "sugar": 8,
    "oil": 8,
    "daal": 8
  },
  "notServed": ["42201-7654321-0"]
}
```

Notes:
- `month` input is `"YYYY-MM"` (e.g. `"2026-12"`). The report includes only distributions whose date starts with that month.
- `familiesServed` is the number of distribution records in the selected month (R22). Because R18 prevents same-family duplicates in a calendar month, this equals unique families served.
- `byArea` always contains all 5 fixed areas in `AREAS` order/keys with 0 defaults (R23).
- `stockUsed` always contains all 5 fixed items in `ITEMS` with 0 defaults and totals are sums of distributed package quantities (R24), not remaining stock.
- `notServed` contains full CNICs of families currently marked `eligible` in stored family data who have no distribution record in the selected month, in the order they were registered (existing contract). UI/CSV display must mask CNICs and show name/area/members/package size by looking up family data; full CNIC is never shown.
- CSV export is a downloaded file (`ration-report-YYYY-MM.csv`) generated from report data; download does not change desk data.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `getMonthlyReport(month)` | `month: string` (`"YYYY-MM"`) | `MonthlyReport` | R22-R25. Count only selected-month distributions; return 0/zeros/empty when none. `byArea` includes all 5 areas with 0 defaults. `stockUsed` includes all 5 items with 0 defaults and sums distributed package quantities (Small/Large per R13). `notServed` lists CNICs of currently eligible families with no distribution in selected month, in registration order. No mutation of families/stock/distributions. |
| `buildMonthlyReportCsv(input)` (proposed new export, needs approval) | `{ month: string; report: MonthlyReport; notServedFamilies: Array<{ name: string; cnic: string; area: Area; members: number; packageSize: PackageSize }>; }` where `cnic` is already masked | `string` (CSV text) | R26. Pure formatter only. Output includes labeled sections/rows for Summary, By Area, Item Usage, Eligible Not Served. Summary includes month and families served. By Area includes all 5 areas (including 0). Item Usage includes all 5 items with quantities and units. Eligible Not Served includes provided rows or a clear none row/message. No data mutation, no UI/file API. |
| `createRationDesk(saved?)` / `getData()` | per contract | per contract | Existing behavior unchanged; report reads restored families/distributions. |
| `registerFamily` / `getFamily` / `addStock` / `getStock` / `getLowStockItems` / `distribute` / `getDistributionHistory` | per contract | per contract | Existing behavior unchanged; used to set up test scenarios and UI actions. |
| `maskCnic(cnic)` | `cnic: string` | masked string | R25-g/UI-d, D1. Used by UI/CSV row preparation; never display full CNIC. |
| `checkPackage` / `PACKAGES` / `getStockStatus` | per contract | per contract | Reuse package-size/quantity rules where helpful; do not mutate stock. |

## 5. Screens
- **Home (`/`)**: keep existing links and add a visible, focusable link/card to `/monthly-report` (Monthly Report).
- **Monthly Report (`/monthly-report`)**: page title "Monthly Report" and helper text "Select a month to see distribution totals." (UI-a).
- **Controls**: labeled `YYYY-MM` month picker (default current month) and a primary "Download CSV" button. Changing month recalculates the report for that month only. Invalid/missing month shows a clear prompt/error state and no misleading report.
- **Summary KPI cards**: Families served (R22), Eligible not served (count from R25 result), and selected month label. Future/empty month shows 0 values, not an error (UI-b).
- **By Area section**: table/cards showing all 5 fixed areas with counts, including zeros (R23).
- **Item Usage section**: table/cards showing all 5 fixed items with quantity used and unit (`kg` / `litres`), including zeros (R24).
- **Eligible Families Not Served section**: table/list showing head name, masked CNIC, area, and members/package size for each CNIC returned by `getMonthlyReport` (resolved via registered family data). Never show full CNIC (R25, UI-d). Empty states: "All eligible families were served this month" when eligible families exist but none missing; "No eligible families" when no eligible families exist (R25).
- **CSV download**: clicking "Download CSV" downloads `ration-report-YYYY-MM.csv` for the selected month using lib-generated CSV content; no family/distribution/stock data changes (R26).
- **Responsive/accessible behavior**: mobile (360px) single-column stacked controls/cards/sections with no horizontal page overflow; tablet uses 2-up KPI cards; desktop uses multi-column KPI row and clear table sections. Inputs/buttons have visible labels/focus rings; tables/lists have clear labels; empty states are text-visible; messages use visible text.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `R22-a families served counts only selected month unique families` | R22-a | `tests/04-monthly-report.test.ts` |
| `R22-b families served is 0 when selected month has no distributions` | R22-b | `tests/04-monthly-report.test.ts` |
| `R22-c future month with no records returns 0 families served (no error)` | R22-c | `tests/04-monthly-report.test.ts` |
| `R22-d switching month recalculates families served for selected month only` | R22-d | `tests/04-monthly-report.test.ts` |
| `R23-a by-area counts show served areas and zeros for others` | R23-a | `tests/04-monthly-report.test.ts` |
| `R23-b by-area shows all 5 fixed areas with 0 when month is empty` | R23-b | `tests/04-monthly-report.test.ts` |
| `R23-c by-area counts sum equals families served` | R23-c | `tests/04-monthly-report.test.ts` |
| `R23-d month boundary includes first day of selected month only` | R23-d | `tests/04-monthly-report.test.ts` |
| `R24-a item usage sums Small and Large package quantities for selected month` | R24-a | `tests/04-monthly-report.test.ts` |
| `R24-b item usage shows all 5 items as 0 when month is empty` | R24-b | `tests/04-monthly-report.test.ts` |
| `R24-c item usage excludes distributions from other months` | R24-c | `tests/04-monthly-report.test.ts` |
| `R24-d item usage uses exact Large package quantities (not remaining stock)` | R24-d | `tests/04-monthly-report.test.ts` |
| `R25-a notServed lists eligible family missing in selected month (masked-CNIC display data available)` | R25-a | `tests/04-monthly-report.test.ts` |
| `R25-b notServed excludes review and not-eligible families` | R25-b | `tests/04-monthly-report.test.ts` |
| `R25-c notServed is empty when all eligible families were served` | R25-c | `tests/04-monthly-report.test.ts` |
| `R25-d exact 8000-per-person boundary family is eligible and listed when not served` | R25-d | `tests/04-monthly-report.test.ts` |
| `R25-e just-above-8000 review family is not listed as eligible not served` | R25-e | `tests/04-monthly-report.test.ts` |
| `R25-f no eligible families gives empty notServed list` | R25-f | `tests/04-monthly-report.test.ts` |
| `R25-g not-served display uses masked CNIC only (never full CNIC)` | R25-g | `tests/04-monthly-report.test.ts` |
| `R26-a CSV download content has filename month and labeled sections` | R26-a | `tests/04-monthly-report.test.ts` |
| `R26-b CSV content includes correct summary, all areas, item usage, and not-served rows` | R26-b | `tests/04-monthly-report.test.ts` |
| `R26-c CSV for empty month includes zeros for all areas and item usage` | R26-c | `tests/04-monthly-report.test.ts` |
| `R26-d generating/downloading CSV does not change family, distribution, or stock data` | R26-d | `tests/04-monthly-report.test.ts` |
| `UI-a monthly report screen shows month picker, Download CSV, KPIs, and all sections` | UI-a | `Manual smoke (Task 12; no UI test library installed, adding one needs approval)` |
| `UI-b future month shows empty state with zeros and no error` | UI-b | `Manual smoke (Task 12; no UI test library installed, adding one needs approval)` |
| `UI-c mobile 360px layout stacks sections with no horizontal page overflow` | UI-c | `Manual smoke (Task 12; no UI test library installed, adding one needs approval)` |
| `UI-d eligible-not-served list shows masked CNIC only on mobile/desktop` | UI-d | `Manual smoke (Task 12; no UI test library installed, adding one needs approval)` |

## 7. Risks
- **Contract gap for CSV/details:** `getMonthlyReport` exists but returns `notServed` as CNIC strings only; R26 needs CSV content. Mitigation: Task 1 proposes/records an approved pure CSV builder export in `AGENTS.md` section 10 before code; keep existing names/inputs/outputs unchanged. UI resolves not-served display rows using existing `getFamily` + `maskCnic` + package-size rule.
- **R25 display vs contract shape:** spec asks for name/masked CNIC/area/members/package size in UI, while contract returns CNICs. Mitigation: treat CNIC selection/order as lib rule (tested) and display mapping as UI using existing contract functions; never show full CNIC.
- **Month filtering mistakes:** wrong comparison could mix months. Mitigation: compare `YYYY-MM` month key only; tests cover different-month records and month boundary (2026-12-01 included, 2027-01-01 excluded).
- **Eligibility boundary (R25):** rounding would misclassify 24001/3. Mitigation: reuse exact comparison rule (`income / members`) already used by registration; tests cover exact 8000 and just-above boundary.
- **Area/item completeness (R23/R24):** missing zero rows would confuse supervisors. Mitigation: initialize report with all `AREAS` and all `ITEMS` set to 0 before counting.
- **CSV/download side effects (R26):** export must not mutate data. Mitigation: pure CSV builder in lib + UI download only; R26-d asserts desk data unchanged after CSV generation.
- **Full CNIC leak (R25-g/UI-d):** showing raw CNIC would violate safety rules. Mitigation: use `maskCnic` for display/CSV rows; tests/manual smoke confirm no full CNIC appears.
- **No UI test tooling:** UI-a..UI-d cannot be automated without adding packages. Mitigation: list each UI criterion in test plan and verify by manual smoke Task 12; adding UI test packages would require explicit approval.
- **Scope creep:** login, DB/Neon, family edit/delete, notifications are separate spec-driven features. Mitigation: no new packages/env vars/routes outside allowed `app/monthly-report/`; no DB/auth code in `lib/ration-desk.ts`.
