# Plan: Monthly Report

- Spec: specs/04-monthly-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Write one Vitest test for every Monthly Report logic acceptance criterion (R22-a through R26-d) in `tests/04-monthly-report.test.ts` first, using made-up names/CNICs/phones and fixed dates/months, then implement only the monthly-report parts of the existing contract in `lib/ration-desk.ts` (`getMonthlyReport`) and the approved CSV helper if needed for R26. Keep `lib/ration-desk.ts` pure: rules and data only, no React, storage, database, or auth. Reuse existing desk state (`families`, `distributions`) and existing rules: fixed AREAS/ITEMS order (R4/R11), eligibility exact comparison (R8), package quantities (R13/PACKAGES), one-ration-per-month distribution records (R18), and `maskCnic` for any displayed CNIC. `getMonthlyReport` must return the contract shape (`familiesServed`, `byArea` for every area, `stockUsed` for every item, `notServed` CNICs of currently eligible families not served in selected month, in registration order). The UI resolves `notServed` CNICs to display rows (name, masked CNIC, area, members/package size) without exposing full CNICs. For R26, add a small pure CSV builder as an approved contract addition (recorded in `AGENTS.md` section 10 before code) so the CSV format is testable without UI; the page uses it for download and does not mutate data.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `specs/04-monthly-report/spec.md` | Changed | Source of rules R22-R26, D1/D3 context, and acceptance criteria (WHAT/WHY); status set to Done only at the end. |
| `specs/04-monthly-report/plan.md` | Changed | This plan (HOW). |
| `specs/04-monthly-report/tasks.md` | Changed | Small, ordered tasks: contract approval, tests first, then lib code, then UI. |
| `AGENTS.md` | Changed (only if approved) | Record any approved Feature 04 contract addition for CSV export helper in section 10 before coding; keep all existing names/inputs/outputs unchanged. |
| `tests/04-monthly-report.test.ts` | New | One Vitest test per logic acceptance criterion (R22-a..R26-d) using contract names and made-up data. |
| `lib/ration-desk.ts` | Changed | Implement `getMonthlyReport` and approved CSV helper; keep existing exports/names/inputs/outputs unchanged and lib pure. |
| `app/monthly-report/page.tsx` | New | Monthly Report screen: month picker, summary KPIs, by-area table, item-usage table, eligible-not-served list, CSV download, empty states. |
| `app/page.tsx` | Changed (if needed) | Add a visible, focusable link/card to `/monthly-report` if missing. |
| `app/globals.css` / `app/layout.tsx` / `postcss.config.mjs` / `package.json` | Unchanged | Reuse existing Tailwind/App Router setup; no new packages, no env vars, no DB/auth code. |

## 3. Data
Monthly report uses existing in-memory desk state only (no database in this feature). No new persisted data shape is required. `getMonthlyReport(month)` reads `families` and `distributions` and computes a report for the selected `YYYY-MM` month only.

```json
{
  "input": { "month": "2026-12" },
  "output": {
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
}
```

Notes:
- `familiesServed` counts unique families served in the selected month (R22; R18 means one record per family per month).
- `byArea` always includes all 5 fixed areas in fixed order; missing areas are 0 (R23).
- `stockUsed` always includes all 5 fixed items in fixed order; values are total distributed quantities for the month (R24), not remaining stock.
- `notServed` contains full CNICs internally per contract, only for currently eligible families with no distribution record in selected month, in registration order (R25). UI must display masked CNICs and never show full CNIC.
- Month boundaries use calendar month `YYYY-MM`; 2026-12-01 is included in 2026-12, 2027-01-01 is not (R23/R24 boundary).

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `getMonthlyReport(month)` | `month: string` (`YYYY-MM`) | `MonthlyReport` | R22-R25. Filter distributions to selected month only; count families served; return all 5 area counts (0 when none); sum distributed package quantities for all 5 items (0 when none); return CNICs of currently eligible families not served in selected month in registration order. Invalid/unknown month input must not crash; UI prevents misleading selection (edge case). |
| `buildMonthlyReportCsv(report, month, notServedRows)` (new export, needs approval) | `report: MonthlyReport`, `month: string`, `notServedRows: Array<{ name: string; cnicMasked: string; area: string; members: number; packageSize: PackageSize }>` (or equivalent approved minimal shape) | `string` (CSV content) | R26. Pure formatter only. Produces labeled sections/rows for Summary, By Area, Item Usage, Eligible Not Served; includes selected month, all 5 areas/items (including zeros), units, and clear "none" row when no eligible-not-served rows. Must not mutate data. |
| `createRationDesk(saved?)` / `getData()` | per contract | per contract | Existing behavior unchanged; report reads restored families/distributions. |
| `registerFamily` / `getFamily` / `addStock` / `getStock` / `getLowStockItems` / `distribute` / `getDistributionHistory` / `maskCnic` / `checkPackage` / `getStockStatus` / `PACKAGES` | per contract | per contract | Existing behavior unchanged; UI uses `getFamily` + `maskCnic` to render R25 rows safely. |

## 5. Screens
- **Home (`/`)**: keep existing links and add a visible, focusable link/card to `/monthly-report` (Monthly Report) if missing.
- **Monthly Report (`/monthly-report`)**: page title "Monthly Report" and helper text "Select a month to see distribution totals." (UI-a). Top controls include a visible-label `YYYY-MM` month picker defaulting to current month and a primary "Download CSV" button.
- **Summary KPIs**: cards show Families served (R22), Eligible not served count (R25), and selected month label. Values update when month changes.
- **By Area section**: clear table/list showing all 5 fixed areas (Naya Nazimabad, Orangi, Korangi, Lyari, Malir) with counts, including zeros (R23).
- **Item Usage section**: clear table/list showing all 5 fixed items with quantity used and unit (flour kg, rice kg, sugar kg, oil litres, daal kg), including zeros (R24).
- **Eligible Families Not Served section**: table/list showing head-of-family name, masked CNIC (`42101-*******-1`), area, and members/package size for each not-served eligible family (R25, D1). Empty states are text-visible: "All eligible families were served this month" when eligible families exist but none missing; "No eligible families" when none exist.
- **Empty/future month state**: for a future month or month with no distributions, show Families served 0, all 5 areas 0, all 5 items 0, and not-served section based on currently eligible families; no error/blank sections (R22-c, UI-b).
- **CSV download**: clicking "Download CSV" downloads `ration-report-YYYY-MM.csv` for the selected month using report data; download does not change family/distribution/stock data (R26). Button has clear name and disabled/loading state only while download is in progress.
- **Responsive/accessible behavior**: mobile (360px) stacks controls, KPI cards, and sections vertically with no horizontal page scroll; tables use scrollable containers or stacked rows with labels. Tablet (768px) uses 2-up KPI cards/readable spacing. Desktop (1024px+) uses multi-column KPI row and separated sections. Inputs have visible labels/focus rings; empty states/messages are text-visible.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `R22-a families served counts unique families in selected month only` | R22-a | `tests/04-monthly-report.test.ts` |
| `R22-b families served is 0 when selected month has no distributions` | R22-b | `tests/04-monthly-report.test.ts` |
| `R22-c future month with no records returns families served 0` | R22-c | `tests/04-monthly-report.test.ts` |
| `R22-d switching month recalculates families served for selected month` | R22-d | `tests/04-monthly-report.test.ts` |
| `R23-a by-area shows all areas with selected-month counts including zeros` | R23-a | `tests/04-monthly-report.test.ts` |
| `R23-b by-area shows all five areas as 0 when month has no distributions` | R23-b | `tests/04-monthly-report.test.ts` |
| `R23-c by-area counts sum equals families served` | R23-c | `tests/04-monthly-report.test.ts` |
| `R23-d month boundary includes first day of selected month only` | R23-d | `tests/04-monthly-report.test.ts` |
| `R24-a item usage sums distributed package quantities for selected month` | R24-a | `tests/04-monthly-report.test.ts` |
| `R24-b item usage shows all five items as 0 when month has no distributions` | R24-b | `tests/04-monthly-report.test.ts` |
| `R24-c item usage excludes distributions from other months` | R24-c | `tests/04-monthly-report.test.ts` |
| `R24-d item usage uses exact large-package quantities` | R24-d | `tests/04-monthly-report.test.ts` |
| `R25-a notServed lists eligible family missing in selected month in registration order context` | R25-a | `tests/04-monthly-report.test.ts` |
| `R25-b notServed excludes review and not-eligible families` | R25-b | `tests/04-monthly-report.test.ts` |
| `R25-c notServed is empty when all eligible families were served` | R25-c | `tests/04-monthly-report.test.ts` |
| `R25-d notServed includes exact-8000 eligible boundary family` | R25-d | `tests/04-monthly-report.test.ts` |
| `R25-e notServed excludes review boundary family above 8000` | R25-e | `tests/04-monthly-report.test.ts` |
| `R25-f notServed is empty when there are no eligible families` | R25-f | `tests/04-monthly-report.test.ts` |
| `R25-g UI shows masked CNIC only for not-served row` | R25-g | `Manual smoke (Task 10; no UI test library installed, adding one needs approval)` |
| `R26-a CSV download creates ration-report-YYYY-MM.csv with required sections` | R26-a | `tests/04-monthly-report.test.ts` (CSV builder) + manual smoke (Task 10) |
| `R26-b CSV content includes summary, all areas/items/units, and not-served rows` | R26-b | `tests/04-monthly-report.test.ts` |
| `R26-c CSV for empty month includes zeros and units` | R26-c | `tests/04-monthly-report.test.ts` |
| `R26-d CSV download/report generation does not change desk data` | R26-d | `tests/04-monthly-report.test.ts` |
| `UI-a monthly report screen shows month picker, download button, KPIs, and sections` | UI-a | `Manual smoke (Task 10; no UI test library installed, adding one needs approval)` |
| `UI-b future month shows empty state with zeros and no error` | UI-b | `Manual smoke (Task 10; no UI test library installed, adding one needs approval)` |
| `UI-c mobile layout stacks and has no horizontal page scroll` | UI-c | `Manual smoke (Task 10; no UI test library installed, adding one needs approval)` |
| `UI-d not-served list shows masked CNIC only on mobile and desktop` | UI-d | `Manual smoke (Task 10; no UI test library installed, adding one needs approval)` |

## 7. Risks
- **Contract mismatch for R25 display fields:** `MonthlyReport.notServed` is CNICs only, but UI must show name/masked CNIC/area/members/package size. Mitigation: keep contract unchanged; UI resolves CNICs with `getFamily` and masks CNIC for display.
- **R26 testability vs contract:** CSV download is UI behavior, but rules require tests. Mitigation: add a small pure approved CSV builder export in lib (recorded in AGENTS section 10) and test R26-a/b/c/d against it; manually smoke actual download.
- **Month filtering bugs:** using full date equality or wrong prefix can mix months. Mitigation: compare `YYYY-MM` prefix only; include R22/R23/R24 boundary tests.
- **Eligibility timing/error:** R25 must use currently eligible families in stored data and exact R8 comparison. Mitigation: tests cover exact 8000 boundary, >8000 review boundary, review/not-eligible exclusion, and all-served/no-eligible empty cases.
- **Full CNIC leak:** notServed contains full CNICs in data contract. Mitigation: UI never renders raw notServed CNIC; always resolve and display `maskCnic(...)`; manual smoke checks mobile/desktop.
- **Data mutation by report/CSV:** report/download must be read-only. Mitigation: R26-d asserts families/stock/distributions/getData unchanged after report/CSV generation.
- **Invalid month input:** malformed month could produce misleading results. Mitigation: UI uses `type="month"` and validates selection; lib handles defensively without crashing.
- **No UI test tooling:** UI-a..UI-d/R25-g download behavior cannot be automated without new packages. Mitigation: manual smoke in Task 10; do not add test libraries without approval.
- **Scope creep:** no login, DB, edit/delete, notifications, charts, print layout, or new packages/env vars. Mitigation: only allowed files/folders and existing stack.
