# Plan: Families

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Write one Vitest test for every acceptance criterion (R1-a through R10-c) in `tests/01-families.test.ts` first, using made-up names, CNICs and phone numbers, then build only the family parts of the existing contract in `lib/ration-desk.ts` (`maskCnic`, and `registerFamily` / `getFamily` / `getData` / desk state). Keep `lib/ration-desk.ts` pure: rules only, no React, storage, database or auth code. Build the home and Families screens so they call the lib functions and own only form/list UI state; they never re-implement R1–R10. Use the confirmed exact comparison (`income / members`, no rounding) for R8, and the approved Tailwind CSS v4 setup for a clean, accessible, responsive UI.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `specs/01-families/spec.md` | Changed | Source of rules R1–R10, acceptance criteria and UI/UX requirements (WHAT/WHY). |
| `specs/01-families/plan.md` | Changed | This plan (HOW). |
| `specs/01-families/tasks.md` | Changed | Small, ordered tasks: tests first, then lib code, then UI. |
| `tests/01-families.test.ts` | New/Changed | One Vitest test per acceptance criterion (R1-a..R10-c) using contract names. |
| `lib/ration-desk.ts` | Changed | Implement `maskCnic` and family desk behavior; keep all names, inputs and outputs unchanged. |
| `app/globals.css` | Changed | Tailwind v4 entrypoint (`@import "tailwindcss"`) and small base styles. |
| `app/layout.tsx` | Changed | Shared app shell: content width, padding, background/text defaults. |
| `app/page.tsx` | Changed | Home page with title, purpose text and a visible link to Families. |
| `app/families/page.tsx` | New/Changed | Families screen: registration form, feedback messages and list with masked CNICs. |
| `postcss.config.mjs` | New (if approved) | PostCSS config for Tailwind v4. |
| `package.json` / `package-lock.json` | Changed (if approved) | Tailwind/PostCSS dev dependencies only after explicit approval. |

## 3. Data
Desk data is a plain in-memory object; no database in this feature. `createRationDesk(saved?)` restores it and `getData()` returns it, so data round-trips through those two functions. Families are identified by their full CNIC for duplicate checks (R7), but any display value is masked with `maskCnic` (R9). Status is one of `eligible`, `review`, `not_eligible` (R8). Stock, distribution and report data belong to other features.

```json
{
  "families": [
    {
      "name": "Amina Bibi",
      "cnic": "42101-1234567-1",
      "phone": "03001234567",
      "area": "Lyari",
      "members": 4,
      "income": 20000,
      "status": "eligible"
    }
  ]
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `maskCnic(cnic)` | `cnic: string`, format `42101-1234567-1` | `string`, e.g. `42101-*******-1` | R9. Hide the middle 7 digits; never expose a full CNIC on screen. |
| `createRationDesk(saved?)` | optional `saved?: DeskData` | `RationDesk` | Contract. Restores saved data; each desk keeps its own families (no sharing). |
| `registerFamily(input)` | `FamilyInput`: name, cnic, phone, area, members, income | `Result<{ status: Status }>` | R1–R8, R10. Validate every field, refuse duplicates, compute status by exact `income / members`, save nothing on error, return a clear message. |
| `getFamily(cnic)` | `cnic: string` | `Family \| undefined` | Lookup support. Returns the saved family or `undefined`; UI must not render its raw CNIC. |
| `getData()` | none | `DeskData` | Contract. Returns current data for save/restore. |
| `addStock` / `getStock` / `getLowStockItems` / `distribute` / `getMonthlyReport` | per contract | per contract | Not Feature 01 behavior. Keep the names; implement only when their own specs/tasks require it. |

## 5. Screens
- **Home (`/`)**: app title "Ration Desk", short purpose text, and a visible, focusable link/card to `/families`.
- **Families (`/families`)**: page header with title and helper text; registration form with labeled fields for head of family name, CNIC, phone, area (select of the five allowed areas), members and monthly income, plus a prominent "Register family" button; a feedback area that shows a success message with the eligibility status on `ok:true` and a clear error text near the form on `ok:false` while keeping entered values; and a registered-families list/table showing name, masked CNIC, phone, area, members, income and status, or a friendly empty state ("No families registered yet.").
- The page reads and writes data only through the desk functions; all validation, duplicate, eligibility and masking decisions come from `lib/ration-desk.ts`.
- Responsive and accessible behavior is part of the screen: single-column form on mobile (360px+), two-column grid where sensible on tablet (768px+) and a centered readable layout on desktop (1024px+); table container scrolls horizontally on small screens without page-level overflow; every input has a visible label and focus ring; messages are text, not color alone, and use a live region; CNICs are always displayed masked (R9).

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `R1-a registers a family when head of family name is present` | R1-a | `tests/01-families.test.ts` |
| `R1-b rejects empty head of family name and saves nothing` | R1-b | `tests/01-families.test.ts` |
| `R2-a accepts CNIC 42101-1234567-1` | R2-a | `tests/01-families.test.ts` |
| `R2-b rejects CNIC missing dashes` | R2-b | `tests/01-families.test.ts` |
| `R2-c rejects CNIC with only 4 digits before first dash` | R2-c | `tests/01-families.test.ts` |
| `R3-a accepts phone 03001234567` | R3-a | `tests/01-families.test.ts` |
| `R3-b rejects 10-digit phone below length limit` | R3-b | `tests/01-families.test.ts` |
| `R3-c accepts 11-digit phone at length limit` | R3-c | `tests/01-families.test.ts` |
| `R3-d rejects 12-digit phone above length limit` | R3-d | `tests/01-families.test.ts` |
| `R3-e rejects 11-digit phone not starting with 03` | R3-e | `tests/01-families.test.ts` |
| `R4-a accepts allowed area Korangi` | R4-a | `tests/01-families.test.ts` |
| `R4-b rejects area outside allowed list (Saddar)` | R4-b | `tests/01-families.test.ts` |
| `R5-a rejects members 0 below lower limit` | R5-a | `tests/01-families.test.ts` |
| `R5-b accepts members 1 at lower limit` | R5-b | `tests/01-families.test.ts` |
| `R5-c accepts members 2 just above lower limit` | R5-c | `tests/01-families.test.ts` |
| `R5-d accepts members 19 just below upper limit` | R5-d | `tests/01-families.test.ts` |
| `R5-e accepts members 20 at upper limit` | R5-e | `tests/01-families.test.ts` |
| `R5-f rejects members 21 above upper limit` | R5-f | `tests/01-families.test.ts` |
| `R5-g rejects non-whole members 2.5` | R5-g | `tests/01-families.test.ts` |
| `R6-a accepts monthly income 0 at lower boundary` | R6-a | `tests/01-families.test.ts` |
| `R6-b rejects monthly income -1 below lower boundary` | R6-b | `tests/01-families.test.ts` |
| `R6-c accepts monthly income 1 above lower boundary` | R6-c | `tests/01-families.test.ts` |
| `R6-d rejects non-whole monthly income 15000.50` | R6-d | `tests/01-families.test.ts` |
| `R7-a rejects duplicate CNIC and saves nothing` | R7-a | `tests/01-families.test.ts` |
| `R7-b accepts a different CNIC when one family is registered` | R7-b | `tests/01-families.test.ts` |
| `R8-a marks 24000/3 eligible at 8000 boundary` | R8-a | `tests/01-families.test.ts` |
| `R8-b marks 23999/3 eligible below 8000 boundary` | R8-b | `tests/01-families.test.ts` |
| `R8-c marks 24001/3 review above 8000 boundary` | R8-c | `tests/01-families.test.ts` |
| `R8-d marks 36000/3 review at 12000 boundary` | R8-d | `tests/01-families.test.ts` |
| `R8-e marks 35999/3 review below 12000 boundary` | R8-e | `tests/01-families.test.ts` |
| `R8-f marks 36001/3 not eligible above 12000 boundary` | R8-f | `tests/01-families.test.ts` |
| `R8-g marks 0/4 eligible with zero income` | R8-g | `tests/01-families.test.ts` |
| `R9-a masks 42101-1234567-1 as 42101-*******-1` | R9-a | `tests/01-families.test.ts` |
| `R9-b masks 35202-7654321-9 as 35202-*******-9` | R9-b | `tests/01-families.test.ts` |
| `R10-a invalid phone saves nothing and returns a clear error` | R10-a | `tests/01-families.test.ts` |
| `R10-b duplicate CNIC leaves registered count unchanged` | R10-b | `tests/01-families.test.ts` |
| `R10-c multiple invalid fields save nothing and return a clear error` | R10-c | `tests/01-families.test.ts` |

## 7. Risks
- **R8 boundaries/confirmed rule:** client confirmed exact comparison with no rounding, so 8000 is eligible and 12000 is review. Mitigation: spec, all seven R8 tests and the implementation use the same direct `income / members` comparison.
- **Unhelpful or inconsistent errors (R10):** a wrong validation order can hide the real problem. Mitigation: tests assert a clear message plus no saved record for each invalid case; keep messages specific to the field.
- **Partial saves (R10):** a failure must not add a family. Mitigation: R1/R2/R3/R7/R10 tests check that the record count and data do not change on failure.
- **Duplicate check on raw CNIC (R7):** only valid-format CNICs are accepted (R2), so duplicates compare exact strings. Mitigation: R2 and R7 tests cover both cases.
- **Full CNIC leaked on screen (R9):** rendering `family.cnic` instead of `maskCnic(...)` is a privacy bug. Mitigation: R9 tests on `maskCnic` and a UI check that the list shows only masked values.
- **Contract drift:** renaming an export or changing an input/output would break the lead's hidden tests. Mitigation: keep every name, input and output in `lib/ration-desk.ts`; build the insides only.
- **Scope creep into DB/login:** these are client-requested but separate spec-driven features. Mitigation: no new packages, env vars, database or auth code in Feature 01; UI state stays in memory.
- **Small-screen overflow/accessibility:** long tables and unlabeled inputs break mobile use. Mitigation: scrollable table container, visible labels/focus states and text messages in the UI tasks.
