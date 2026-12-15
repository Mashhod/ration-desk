# Plan: Distribution day

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Write one Vitest test for every Distribution acceptance criterion (R16-a through R21-c) in `tests/03-distribution.test.ts` first, using made-up names/CNICs/phones and fixed dates, then implement only the distribution parts of the existing contract in `lib/ration-desk.ts` (`distribute`, plus desk state/getData/restoreState needed to support it). Keep `lib/ration-desk.ts` pure: rules and data only, no React, storage, database or auth. Reuse existing helpers/data (`getFamily` state, `PACKAGES`, `checkPackage`/stock checks, `maskCnic`) and enforce the deterministic check order (R17 → R16 → R18 → R19) so failed attempts change nothing (D2/D4). Because history is required by the spec/UI (D3, U7) but no history function exists in the contract, add an approved contract addition for distribution history (record type + `getDistributionHistory()` on the desk) and record it in `AGENTS.md` section 10 before code. Build the `/distribution` page after logic tests pass; the page owns only form/UI state and calls lib functions for all decisions (eligibility, month check, package/stock, slip/history).

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `specs/03-distribution/spec.md` | Changed | Source of rules R16–R21, D1–D4, U1–U8 and acceptance criteria (WHAT/WHY); status set to Done only at the end. |
| `specs/03-distribution/plan.md` | Changed | This plan (HOW). |
| `specs/03-distribution/tasks.md` | Changed | Small, ordered tasks: contract approval, tests first, then lib code, then UI. |
| `AGENTS.md` | Changed | Add approved Distribution contract additions (history record/type and `getDistributionHistory()`) to section 10 before coding; keep all existing names/inputs/outputs unchanged. |
| `tests/03-distribution.test.ts` | New | One Vitest test per logic acceptance criterion (R16-a..R21-c) using contract names and made-up data. |
| `lib/ration-desk.ts` | Changed | Implement `distribute`, distribution history/state, and data round-trip; keep existing exports/names/inputs/outputs unchanged. |
| `app/distribution/page.tsx` | New | Distribution screen: CNIC lookup, date input, family summary, stock preview, distribute action, messages, and history list/table. |
| `app/page.tsx` | Changed (if needed) | Add a visible, focusable link/card to `/distribution` alongside existing page links. |
| `app/globals.css` / `app/layout.tsx` / `postcss.config.mjs` / `package.json` | Unchanged | Reuse existing Tailwind/App Router setup; no new packages, no env vars, no DB/auth code. |

## 3. Data
Distribution data is in-memory desk state (no database in this feature). Extend desk state to store successful distribution records and the next/derived slip sequence; include them in `getData()` and restore them in `createRationDesk(saved?)` without disturbing existing families/stock data. A refused attempt creates no record and consumes no slip number (D4, R21). The family identifier is the full CNIC internally, but any displayed CNIC uses `maskCnic` (D1, R9). Month uniqueness uses the `YYYY-MM` prefix of the distribution date (R18).

```json
{
  "families": [
    {
      "name": "Ayesha Khan",
      "cnic": "42101-1234567-1",
      "phone": "03001234567",
      "area": "Lyari",
      "members": 4,
      "income": 32000,
      "status": "eligible"
    }
  ],
  "stock": { "flour": 20, "rice": 15, "sugar": 8, "oil": 8, "daal": 8 },
  "distributions": [
    {
      "slip": 1,
      "date": "2026-12-15",
      "cnic": "42101-1234567-1",
      "headName": "Ayesha Khan",
      "familySize": 4,
      "packageSize": "small",
      "items": { "flour": 10, "rice": 5, "sugar": 2, "oil": 2, "daal": 2 }
    }
  ]
}
```

Notes:
- `distribute` returns `{ ok: true, slip: "1", package: { ...items } }` (contract keeps `slip` as string).
- History exposed to UI uses masked CNIC (D1/D3). Internal saved data may keep full CNIC for R18 checks; UI never renders full CNIC.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `distribute(cnic, date)` | `cnic: string`, `date: string` (`YYYY-MM-DD`) | `Result<{ slip: string; package: Record<Item, number> }>` | R16-R21, D1-D4. Validate date format; apply check order R17 -> R16 -> R18 -> R19; on first failure return clear error and save nothing; on success deduct exact package, create record, return next slip number as string. |
| `getDistributionHistory()` (new export/method, needs approval) | none | `DistributionRecord[]` (or equivalent approved shape) | D3, D4, U7. Returns successful distribution records for display, newest first or with date/slip sortable data; CNIC field is masked (`42101-*******-1`), never full. Refused attempts do not appear. |
| `DistributionRecord` (new type, needs approval) | n/a | type shape | D3. Contains at least slip number, date, masked CNIC, head name, family size/package type, quantities given for all 5 items. |
| `createRationDesk(saved?)` / `getData()` | optional saved data / none | `RationDesk` / `DeskData` | Contract. Round-trip families, stock, and distribution history/slip state; each desk keeps its own data. |
| `registerFamily` / `getFamily` / `addStock` / `getStock` / `getLowStockItems` / `maskCnic` / `checkPackage` / `getStockStatus` / `PACKAGES` | per contract | per contract | Existing behavior unchanged; `distribute` may reuse package/stock/family helpers without changing their outputs. |
| `getMonthlyReport(month)` | `month: string` | `MonthlyReport` | Feature 04 behavior; keep name but do not implement in Feature 03. |

## 5. Screens
- **Home (`/`)**: keep existing links and add a visible, focusable link/card to `/distribution` (Distribution Day).
- **Distribution (`/distribution`)**: heading "Distribution" / "Distribution Day" and short volunteer instruction (U1). Lookup form has CNIC input, date input (`YYYY-MM-DD`, defaults to today's date, editable) and a "Check family" action (U2). Empty CNIC/invalid date show clear validation messages and do not run distribution.
- **Family summary card (after lookup)**: shows head name, masked CNIC only, area, family size, eligibility badge (`Eligible` / `Review` / `Not eligible`), and package-size badge (`Small` or `Large`) when applicable (U3, D1).
- **Stock preview**: shows all 5 items (Flour kg, Rice kg, Sugar kg, Oil litres, Daal kg) with required package quantity, available stock, and an insufficiency indicator/text when available < required (U4).
- **Distribute action and messages**: primary "Distribute ration" button is disabled when no eligible registered family is loaded, family is review/not-eligible, family already received ration in selected calendar month, or any required item is insufficient; visible helper text explains why (U5). While submitting, disable to prevent duplicate submit. On success show success alert/banner with slip number (U6). On failure show error alert/banner with exact refusal reason (U6). No full CNIC appears in alerts.
- **History section**: table/list of recent successful distributions, newest first, showing at least slip number, date, masked CNIC, head name, package type, and items summary (U7, D3). Refused attempts create no row.
- **Responsive/accessible behavior**: mobile (360px) stacks lookup, summary, stock preview, action, and history with no horizontal page overflow; history table uses a scrollable container. Tablet (768px) may use two-column summary/stock layout. Desktop (1024px+) shows lookup/summary and stock preview side-by-side with history below (U8). Inputs have visible labels/focus rings; messages are text and announced via a live region.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `R16-a eligible family receives ration and gets a slip` | R16-a | `tests/03-distribution.test.ts` |
| `R16-b review family is refused with supervisor-check message and no changes` | R16-b | `tests/03-distribution.test.ts` |
| `R16-c not-eligible family is refused with clear message and no changes` | R16-c | `tests/03-distribution.test.ts` |
| `R17-a unregistered CNIC is refused with clear message and no changes` | R17-a | `tests/03-distribution.test.ts` |
| `R18-a same-calendar-month duplicate is refused and no second record created` | R18-a | `tests/03-distribution.test.ts` |
| `R18-b next-calendar-month boundary allows eligible family with sufficient stock` | R18-b | `tests/03-distribution.test.ts` |
| `R19-a eligible 4-member family gets Small package quantities` | R19-a | `tests/03-distribution.test.ts` |
| `R19-b eligible 5-member family gets Large package quantities` | R19-b | `tests/03-distribution.test.ts` |
| `R19-c insufficient stock is refused with clear message and nothing changes` | R19-c | `tests/03-distribution.test.ts` |
| `R19-d exactly enough stock succeeds and stock reaches zero` | R19-d | `tests/03-distribution.test.ts` |
| `R20-a successful Small distribution reduces stock by exact package quantities` | R20-a | `tests/03-distribution.test.ts` |
| `R20-b refused review attempt leaves stock unchanged` | R20-b | `tests/03-distribution.test.ts` |
| `R21-a first successful distribution gets slip number 1` | R21-a | `tests/03-distribution.test.ts` |
| `R21-b next successful distribution gets slip number 2` | R21-b | `tests/03-distribution.test.ts` |
| `R21-c refused attempt consumes no slip number` | R21-c | `tests/03-distribution.test.ts` |
| `U1-a mobile layout shows lookup/summary/preview/action/history with no horizontal overflow` | U1-a | `Manual smoke (Task 12; no UI test library installed, adding one needs approval)` |
| `U2-a lookup summary shows masked CNIC and never full CNIC` | U2-a | `Manual smoke (Task 12; no UI test library installed, adding one needs approval)` |
| `U3-a eligible small family with sufficient stock shows required 10/5/2/2/2 and enabled Distribute button` | U3-a | `Manual smoke (Task 12; no UI test library installed, adding one needs approval)` |
| `U4-a insufficient Sugar row shows indicator, button disabled, and insufficient-stock helper text` | U4-a | `Manual smoke (Task 12; no UI test library installed, adding one needs approval)` |
| `U5-a review family shows disabled Distribute button and clear review message` | U5-a | `Manual smoke (Task 12; no UI test library installed, adding one needs approval)` |
| `U6-a successful distribution shows slip-number success alert and new top history row with masked CNIC` | U6-a | `Manual smoke (Task 12; no UI test library installed, adding one needs approval)` |
| `U7-a refused attempt shows refusal alert and adds no history row` | U7-a | `Manual smoke (Task 12; no UI test library installed, adding one needs approval)` |

## 7. Risks
- **Contract/history gap:** spec requires stored/displayed history (D3, U7) but the contract has no history method. Mitigation: Task 1 adds an approved minimal history type/method to `AGENTS.md` section 10 before code; keep existing names/inputs/outputs unchanged.
- **Check-order bugs (D2):** wrong order could leak information or change state before refusal. Mitigation: tests cover R17/R16/R18/R19 refusals and assert no stock change, no slip, no history record.
- **Month boundary mistakes (R18):** comparing full dates instead of `YYYY-MM` can block or allow incorrectly. Mitigation: R18-a uses same month different days; R18-b uses 2026-12-31 to 2027-01-01 boundary.
- **Slip consumption on failure (R21/R18/R19):** slip could increment before checks complete. Mitigation: generate/increment slip only after a successful distribution is committed; R21-c asserts refused attempt consumes no number.
- **Atomic stock changes (R19/R20):** partial deduction on multi-item shortage would corrupt inventory. Mitigation: check all required items first, then deduct all; R19-c/R20-b/R15-style assertions confirm unchanged stock.
- **Full CNIC leak (D1/U2/U7):** rendering raw CNIC breaks privacy. Mitigation: history stores/returns masked CNIC for display, UI uses `maskCnic`, and manual smoke checks confirm no full CNIC appears.
- **Invalid/missing date:** malformed date could create wrong month keys. Mitigation: validate `YYYY-MM-DD` format before checks and return a clear error with no record/stock change.
- **No UI test tooling:** U1-U7 are UI criteria but no React testing library/jsdom setup exists. Mitigation: list every UI criterion in the test plan and verify via manual smoke Task 12; adding UI test packages would require explicit approval.
- **Scope creep:** login, DB, edit/delete families, notifications are separate spec-driven features. Mitigation: no new packages/env vars/routes outside allowed `app/distribution/` page; no DB/auth code in `lib/ration-desk.ts`.
