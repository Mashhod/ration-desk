# Plan: Stock

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Write one Vitest test for every Stock acceptance criterion (R11-a through R15-e) in `tests/02-stock.test.ts` first, using made-up quantities, then build only the stock parts of the contract in `lib/ration-desk.ts`: `getStock`, `addStock`, `getLowStockItems` and the stock portion of the desk state/`getData` round-trip. Keep `lib/ration-desk.ts` pure — rules and data only, no React, storage, database or auth. The package section is preview/check only (R13-b): implement the package table, family-size mapping and enough/not-enough check as pure data and functions in the lib, and never call `distribute` or change stock from a check. The three small rule helpers this needs (`PACKAGES`, `getStockStatus`, `checkPackage`) are new exports, so their names, inputs and outputs must be approved and added to AGENTS.md section 10 before code is written. Build the Stock screen and a home link to call the lib functions and own only form/check UI state; reuse the already-approved Tailwind setup with no new packages.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `specs/02-stock/spec.md` | Changed | Source of rules R11–R15, acceptance criteria and UI/UX requirements (WHAT/WHY); status set to Done at the end. |
| `specs/02-stock/plan.md` | Changed | This plan (HOW). |
| `specs/02-stock/tasks.md` | Changed | Small, ordered tasks: contract approval, tests first, then lib code, then UI. |
| `AGENTS.md` | Changed | Add the approved new contract names (`PACKAGES`, `getStockStatus`, `checkPackage`) to section 10 before coding. |
| `tests/02-stock.test.ts` | New | One Vitest test per acceptance criterion (R11-a..R15-e) using the contract names. |
| `lib/ration-desk.ts` | Changed | Implement stock state and rules; keep every existing name, input and output unchanged. |
| `app/stock/page.tsx` | New | Stock screen: inventory, add-stock form, package table/check controls and per-item badges. |
| `app/page.tsx` | Changed | Add a visible link/card to `/stock` alongside the Families link. |
| `app/globals.css` / `app/layout.tsx` / `postcss.config.mjs` / `package.json` | Unchanged | Reuse the Tailwind v4 setup and shell approved in Feature 01; no new packages or env vars. |

## 3. Data
Stock is a plain in-memory object in the desk data; no database in this feature. Extend the desk state with a `stock` record keyed by the fixed five items from `ITEMS`, default every item to `0` on a fresh desk, and include `stock` in `getData()` so it round-trips through `createRationDesk(saved?)`. Keep the existing `families` data untouched. No distribution, slip or report data belongs to Feature 02.

```json
{
  "families": [],
  "stock": { "flour": 0, "rice": 0, "sugar": 0, "oil": 0, "daal": 0 }
}
```

After a volunteer adds 10 kg of flour the saved shape is:
```json
{
  "families": [],
  "stock": { "flour": 10, "rice": 0, "sugar": 0, "oil": 0, "daal": 0 }
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `addStock(item, quantity)` | `item: string` (must be one of `ITEMS`); `quantity: number` (page passes `NaN` for empty/non-number) | `Result` | R12. Refuse anything but one fixed item and a whole number above 0; save nothing and return a clear error when invalid; otherwise add to that item only. |
| `getStock()` | none | `Record<Item, number>` | R11. Return all five items, `0` when nothing was added. Never return a negative value (R15). |
| `getLowStockItems()` | none | `Item[]` | R14. Return items whose quantity is 0–10 (Out of stock or Low stock), using the same status rule as every item. |
| `PACKAGES` (new export, needs approval) | data | `{ small: {flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2}, large: {flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4} }` | R13-a, R13-b. The table is check/preview data only. |
| `getStockStatus(quantity)` (new export, needs approval) | `quantity: number` | `"out_of_stock" \| "low_stock" \| "in_stock"` | R14. `0` = out, `1–10` = low, `11+` = in stock; same rule for all items; text label comes from this value. |
| `checkPackage(familySize, stock)` (new export, needs approval) | `familySize: number`; `stock: Record<Item, number>` | `Result<{ package, required, available, enough, shortItems, message }>` | R13-c..h, R15. Map 1–4 to Small and 5+ to Large, compare required with available, report short items, and never change stock. A page-level Small/Large choice maps to family size 1 or 5. |
| `createRationDesk(saved?)` / `getData()` | optional `saved?: DeskData` / none | `RationDesk` / `DeskData` | Contract. Restore and return stock with the existing families data; each desk keeps its own stock. |
| `registerFamily` / `getFamily` / `maskCnic` | per contract | per contract | Feature 01 behavior; leave unchanged so its tests stay green. |
| `distribute` / `getMonthlyReport` | per contract | per contract | Feature 03/04 behavior; keep the names but do not build them here. Checking a package must not call them (R13-b). |

## 5. Screens
- **Home (`/`)**: keep the existing title and Families link, and add a visible, focusable link/card to `/stock`.
- **Stock (`/stock`)**: page heading "Stock" with short helper text; an inventory table/cards listing exactly flour (kg), rice (kg), sugar (kg), oil (litres) and daal (kg) with whole-number quantity and a per-item status badge whose text is `In stock`, `Low stock` or `Out of stock` (never color alone). All five rows stay visible at quantity 0 with Out-of-stock badges.
- **Add-stock form**: a select limited to the fixed five items, one whole-number quantity input, a submit button, and an inline area showing a success message after a valid add or a clear error beside the input after an invalid add; no stock changes and no new item type on failure.
- **Package section**: the Small (10/5/2/2/2) and Large (20/10/4/4/4) table is always visible. A volunteer checks with either a Small/Large choice or a family-size input, and the result shows per item: required, available (current stock) and enough/not enough, highlighting short items and saying the package can be given only when all are enough. A check never deducts stock, registers a family, checks CNIC or creates a slip.
- **Responsive and accessible**: mobile is single-column with stacked inventory cards or a scrollable table, form fields stacked and the package table scrollable inside its container; tablet may place inventory and form side by side; desktop uses a wider multi-section layout with the inventory prominent. No horizontal page scroll at 360px, 768px or 1024px+. Every input has a visible label and focus ring, messages use a live region and text (not color alone), and no CNIC or eligibility content appears on this page.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `R11-a getStock lists exactly flour, rice, sugar, oil, daal` | R11-a | `tests/02-stock.test.ts` |
| `R11-b getStock returns 0 for all five items on a fresh desk` | R11-b | `tests/02-stock.test.ts` |
| `R11-c all zero-quantity items have Out of stock status` | R11-c | `tests/02-stock.test.ts` |
| `R12-a adding 10 flour to 0 gives 10 and an ok result` | R12-a | `tests/02-stock.test.ts` |
| `R12-b adding 3 rice to 5 gives 8` | R12-b | `tests/02-stock.test.ts` |
| `R12-c adding 0 sugar is refused with a clear error and no change` | R12-c | `tests/02-stock.test.ts` |
| `R12-d adding -1 oil is refused with a clear error and no change` | R12-d | `tests/02-stock.test.ts` |
| `R12-e adding 2.5 daal is refused with a clear error and no change` | R12-e | `tests/02-stock.test.ts` |
| `R12-f empty quantity passed as NaN is refused and flour stays 10` | R12-f | `tests/02-stock.test.ts` |
| `R12-g adding 2 rice changes only rice, flour stays 10` | R12-g | `tests/02-stock.test.ts` |
| `R13-a Small package shows Flour 10, Rice 5, Sugar 2, Oil 2, Daal 2` | R13-a | `tests/02-stock.test.ts` |
| `R13-b Large package shows Flour 20, Rice 10, Sugar 4, Oil 4, Daal 4` | R13-b | `tests/02-stock.test.ts` |
| `R13-c family size 1 checks with the Small package` | R13-c | `tests/02-stock.test.ts` |
| `R13-d family size 4 checks with the Small package` | R13-d | `tests/02-stock.test.ts` |
| `R13-e family size 5 checks with the Large package` | R13-e | `tests/02-stock.test.ts` |
| `R13-f family size 12 checks with the Large package` | R13-f | `tests/02-stock.test.ts` |
| `R13-g exact Large stock reports all enough and says it can be given` | R13-g | `tests/02-stock.test.ts` |
| `R13-h checking the Large package leaves stock at 20/10/4/4/4` | R13-h | `tests/02-stock.test.ts` |
| `R14-a quantity 11 has In stock status` | R14-a | `tests/02-stock.test.ts` |
| `R14-b quantity 10 has Low stock status` | R14-b | `tests/02-stock.test.ts` |
| `R14-c quantity 1 has Low stock status` | R14-c | `tests/02-stock.test.ts` |
| `R14-d quantity 0 has Out of stock status` | R14-d | `tests/02-stock.test.ts` |
| `R14-e mixed stock gives Low, In, Out, Low, In statuses per item` | R14-e | `tests/02-stock.test.ts` |
| `R14-f a low status includes the text Low stock, not color alone` | R14-f | `tests/02-stock.test.ts` |
| `R15-a exactly enough Small package is allowed` | R15-a | `tests/02-stock.test.ts` |
| `R15-b flour 9 is short so the Small package is refused` | R15-b | `tests/02-stock.test.ts` |
| `R15-c daal 3 is short so the Large package is refused` | R15-c | `tests/02-stock.test.ts` |
| `R15-d zero stock refuses a package and all quantities stay 0` | R15-d | `tests/02-stock.test.ts` |
| `R15-e a refused check changes no item (no partial deduction)` | R15-e | `tests/02-stock.test.ts` |

## 7. Risks
- **New exports need approval:** the check/status rules have no existing contract function, so inventing exports silently would break AGENTS.md section 10. Mitigation: task 1 records `PACKAGES`, `getStockStatus` and `checkPackage` in that list before any code; existing names/inputs/outputs stay unchanged.
- **Package check must not deduct (R13-b, R13-h, R15-e):** it is easy to accidentally reuse distribution logic. Mitigation: tests assert stock is unchanged before and after every check, and the UI never calls `distribute`.
- **Threshold boundaries (R14):** 0, 1, 10 and 11 are easy to get wrong. Mitigation: R14-a..e test each boundary plus a mixed-stock case with the same helper for all items.
- **Invalid quantities (R12):** empty/non-number arrives as `NaN`, and decimals can slip through a loose parse. Mitigation: R12-c..f cover 0, -1, 2.5 and `NaN`, and each asserts no change plus a clear error.
- **Duplicate stock across desks/round-trip:** adding stock to one desk must not affect another, and saved data must restore stock. Mitigation: use a fresh desk per test and check `getData()` → `createRationDesk(saved)` keeps quantities.
- **Feature 03 leakage:** distribution, slip numbers, CNIC and monthly-once checks do not belong here. Mitigation: leave `distribute` and `getMonthlyReport` unbuilt and keep CNIC/eligibility off the Stock page.
- **No new packages:** Tailwind was already approved in Feature 01. Mitigation: reuse existing setup; no env vars, database or auth code.
- **Mobile overflow and color-only status:** wide tables and colored badges can hide information. Mitigation: scrollable containers, text badge labels and a manual 360/768/1024px smoke task.
