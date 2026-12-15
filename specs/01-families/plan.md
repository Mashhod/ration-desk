# Plan: Families

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
- Build Feature 01 (Families) only: implement the family-related parts of the existing contract in `lib/ration-desk.ts` (`maskCnic`, and the `registerFamily` / `getFamily` / `getData` behavior of `createRationDesk`). Keep all rules in `lib/ration-desk.ts` (no React, no storage, no UI, no DB/auth).
- Write tests first in `tests/01-families.test.ts` (Vitest), one test per acceptance criterion (R1-a..R10-c), using made-up data only. Then implement the minimal rule logic to pass them.
- `registerFamily` validates inputs in a clear order, checks for duplicate CNIC (R7), computes eligibility (R8), saves only when everything is valid (R10), and returns `{ ok: true, status }` or `{ ok: false, error }`. `maskCnic` returns the masked CNIC for display (R9).
- Build the Families page (`app/families/page.tsx`) to register a family and show the saved families list with masked CNICs and status; the page calls the lib functions and handles storage/state (lib stays pure).
- Open decision from spec: R8 rounding method for income-per-person is marked "needs clarification". Confirm the rounding rule before writing R8 tests/code; then reflect it in spec + tests.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `specs/01-families/spec.md` | Changed | Feature rules and acceptance criteria (WHAT/WHY); update R8/section 7 when rounding is confirmed. |
| `specs/01-families/plan.md` | Changed | This plan (HOW) for Feature 01. |
| `specs/01-families/tasks.md` | Changed | Small, ordered tasks for Feature 01. |
| `tests/01-families.test.ts` | New | Vitest tests for R1–R10, one test per acceptance criterion, using the contract names. |
| `lib/ration-desk.ts` | Changed | Implement `maskCnic` and family-related desk behavior (`registerFamily`, `getFamily`, `getData`, and desk state) per spec; keep contract names/inputs/outputs unchanged. |
| `app/families/page.tsx` | New | Families screen: registration form, clear error/success messages, and list of registered families showing masked CNIC + status. |
| `app/page.tsx` | Changed (only if needed) | Add/link navigation to the Families page so it is reachable from home (no new top-level folders). |

## 3. Data
<!-- What do we store? Show its shape with one example. -->
We store desk data as a plain object (no DB in this feature). It holds the registered families keyed/identified by CNIC. `createRationDesk(saved?)` restores from this data and `getData()` returns it. (Exact in-memory structure is an implementation detail; it must round-trip through `getData()`/`createRationDesk(saved)`.)

Example shape (conceptual):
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
Notes:
- The full CNIC is stored in data for identity/duplicate checks, but any on-screen display uses `maskCnic` (R9).
- `status` is one of `"eligible" | "review" | "not_eligible"` (R8).
- Stock/distribution/report data is not part of Feature 01 (other features).

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `maskCnic` | `cnic: string` (format `42101-1234567-1`) | `string` like `42101-*******-1` | R9. Never expose full CNIC on screen; mask middle 7 digits. |
| `createRationDesk` | optional `saved?: DeskData` | `RationDesk` | Contract. Restores saved data when provided; each desk keeps its own data (no sharing). |
| `registerFamily` (on desk) | `input: FamilyInput` (`name, cnic, phone, area, members, income`) | `Result<{ status: Status }>` | R1–R8, R10. Validate all fields, reject duplicates, compute status by income-per-person (rounding rule must be confirmed for R8), save nothing on any error, return clear error message. |
| `getFamily` (on desk) | `cnic: string` | `Family \| undefined` | Supports tests/lookup. Returns the saved family (including status) or `undefined` if not found. Must not be used by UI to display an unmasked CNIC. |
| `getData` (on desk) | none | `DeskData` | Contract. Returns current desk data for saving/restoring. |
| `addStock` / `getStock` / `getLowStockItems` / `distribute` / `getMonthlyReport` (on desk) | per contract | per contract | Not Feature 01 behavior; keep contract names. Implement only when their feature specs/tasks require it (do not break Families). |

## 5. Screens
<!-- What does the user see and click? -->
- **Families page (`/families`)**:
  - A form to register a family: Head of family name, CNIC, Phone, Area (select: Naya Nazimabad, Orangi, Korangi, Lyari, Malir), Number of family members, Monthly income (rupees).
  - A "Register family" (submit) button.
  - On success: show a clear success message including the eligibility status (eligible / review / not eligible).
  - On error: show a clear error message explaining what is wrong; keep the user entered values so they can fix them; do not add a family to the list.
  - A list/table of registered families showing name, **masked CNIC** (`42101-*******-1`), phone, area, members, income, and status. The full CNIC is never shown.
  - Data shown on the page comes from the desk; persistence wiring (if any) stays outside `lib/ration-desk.ts`.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `R1-a registers family when head of family name is present` | R1-a | `tests/01-families.test.ts` |
| `R1-b rejects missing/empty head of family name and saves nothing` | R1-b | `tests/01-families.test.ts` |
| `R2-a accepts CNIC in 42101-1234567-1 format` | R2-a | `tests/01-families.test.ts` |
| `R2-b rejects CNIC missing dashes` | R2-b | `tests/01-families.test.ts` |
| `R2-c rejects CNIC with wrong digit groups` | R2-c | `tests/01-families.test.ts` |
| `R3-a accepts phone 03001234567 (11 digits, starts with 03)` | R3-a | `tests/01-families.test.ts` |
| `R3-b rejects phone just below length limit (10 digits)` | R3-b | `tests/01-families.test.ts` |
| `R3-c accepts phone at length limit (11 digits)` | R3-c | `tests/01-families.test.ts` |
| `R3-d rejects phone just above length limit (12 digits)` | R3-d | `tests/01-families.test.ts` |
| `R3-e rejects phone that does not start with 03` | R3-e | `tests/01-families.test.ts` |
| `R4-a accepts allowed area Korangi` | R4-a | `tests/01-families.test.ts` |
| `R4-b rejects area not in allowed list` | R4-b | `tests/01-families.test.ts` |
| `R5-a rejects members just below lower limit (0)` | R5-a | `tests/01-families.test.ts` |
| `R5-b accepts members at lower limit (1)` | R5-b | `tests/01-families.test.ts` |
| `R5-c accepts members just above lower limit (2)` | R5-c | `tests/01-families.test.ts` |
| `R5-d accepts members just below upper limit (19)` | R5-d | `tests/01-families.test.ts` |
| `R5-e accepts members at upper limit (20)` | R5-e | `tests/01-families.test.ts` |
| `R5-f rejects members just above upper limit (21)` | R5-f | `tests/01-families.test.ts` |
| `R5-g rejects non-whole-number members (2.5)` | R5-g | `tests/01-families.test.ts` |
| `R6-a accepts monthly income at lower boundary (0)` | R6-a | `tests/01-families.test.ts` |
| `R6-b rejects monthly income just below lower boundary (-1)` | R6-b | `tests/01-families.test.ts` |
| `R6-c accepts monthly income just above lower boundary (1)` | R6-c | `tests/01-families.test.ts` |
| `R6-d rejects non-whole-number monthly income (15000.50)` | R6-d | `tests/01-families.test.ts` |
| `R7-a rejects duplicate CNIC and saves nothing` | R7-a | `tests/01-families.test.ts` |
| `R7-b accepts a different CNIC when another family is already registered` | R7-b | `tests/01-families.test.ts` |
| `R8-a marks eligible at 8000 per person boundary (24000/3)` | R8-a | `tests/01-families.test.ts` |
| `R8-b marks eligible just below 8000 boundary (23999/3)` | R8-b | `tests/01-families.test.ts` |
| `R8-c marks review just above 8000 boundary (24001/3)` | R8-c | `tests/01-families.test.ts` |
| `R8-d marks review at 12000 per person boundary (36000/3)` | R8-d | `tests/01-families.test.ts` |
| `R8-e marks review just below 12000 boundary (35999/3)` | R8-e | `tests/01-families.test.ts` |
| `R8-f marks not eligible just above 12000 boundary (36001/3)` | R8-f | `tests/01-families.test.ts` |
| `R8-g marks eligible when income is 0 (0/4)` | R8-g | `tests/01-families.test.ts` |
| `R9-a masks CNIC 42101-1234567-1 as 42101-*******-1` | R9-a | `tests/01-families.test.ts` |
| `R9-b masks CNIC 35202-7654321-9 as 35202-*******-9` | R9-b | `tests/01-families.test.ts` |
| `R10-a invalid input saves nothing and returns clear error` | R10-a | `tests/01-families.test.ts` |
| `R10-b duplicate CNIC does not change registered family count` | R10-b | `tests/01-families.test.ts` |
| `R10-c multiple invalid fields save nothing and return clear error` | R10-c | `tests/01-families.test.ts` |

## 7. Risks
- **R8 rounding rule is unresolved (spec section 7):** "roundoff" was requested but the exact method is not confirmed. Risk: tests/code could pick the wrong rule. *Notice/mitigation:* do not implement R8 until rounding is confirmed; update spec + R8 tests to match the confirmed rule.
- **Validation order / unclear messages:** if checks run in a confusing order, messages may be unhelpful. *Notice/mitigation:* tests assert save-nothing + clear error behavior (R10) and specific invalid cases; keep messages specific.
- **Duplicate check uses raw CNIC:** only valid-format CNICs are accepted (R2) so duplicates are compared on the accepted format. *Notice/mitigation:* R7 tests cover duplicate refusal and different-CNIC acceptance.
- **CNIC exposed on screen:** accidental full-CNIC rendering is a privacy bug. *Notice/mitigation:* R9 tests for `maskCnic`; UI lists use masked value only.
- **Contract drift:** changing names/inputs/outputs in `lib/ration-desk.ts` would break lead tests. *Notice/mitigation:* keep contract unchanged; only build insides.
- **Scope creep into DB/login:** client requested DB/login but they are separate features requiring spec + approval. *Notice/mitigation:* keep Feature 01 lib pure; no packages/env vars/DB/auth code in this feature.
