# Spec: Distribution day

- Feature: 03 Distribution
- Status: Done

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
Volunteers need a safe way to give ration on distribution day without duplicates, guesswork, or stock mistakes. The system must confirm the family is registered and eligible, give the correct package for the family size, refuse clearly when ration cannot be given, reduce stock only on a successful distribution, and keep a slip/history record so the desk can prove what was handed out.

## 2. User stories
- As a volunteer, I want to look up a registered family and see whether they can receive ration today, so that I do not give ration to the wrong family.
- As a volunteer, I want the system to tell me the correct package and whether stock is enough, so that I hand out the right quantity.
- As a volunteer, I want a clear refusal message when a family cannot receive ration, so that I can explain the reason confidently.
- As a supervisor, I want every successful distribution to get a slip number and be recorded in history, so that we can resolve disputes and track monthly distributions.

## 3. Rules

### Logic & Business Rules (R16â€“R21)
- R16: Only families with eligibility status **eligible** can receive ration. Families with status **review** are refused with a clear message that a supervisor must check first and no ration can be given yet. Families with status **not eligible** are refused with a clear message that the family is not eligible. No stock changes and no distribution record are created when refused.
- R17: A CNIC that is not registered is refused with a clear message that the CNIC is not registered. No stock changes and no distribution record are created.
- R18: A family may receive ration only once per calendar month. The month is determined by the `YYYY-MM` of the distribution date. If the same registered family has already received ration in that calendar month, refuse with a clear message that the family has already received ration this month. No stock changes and no second distribution record are created.
- R19: An eligible family receives the package for its family size (Small: 1â€“4 members = Flour 10 kg, Rice 5 kg, Sugar 2 kg, Oil 2 litres, Daal 2 kg; Large: 5 or more members = Flour 20 kg, Rice 10 kg, Sugar 4 kg, Oil 4 litres, Daal 4 kg). Before giving ration, the system checks every required item. If any item has insufficient stock, refuse with a clear insufficient-stock message and change nothing.
- R20: When a distribution succeeds, the system reduces stock by exactly the distributed package quantities (Flour, Rice, Sugar, Oil, Daal). Stock is reduced only after all checks pass; a failed attempt changes no stock.
- R21: Every successful distribution gets a unique slip number. The slip number is a whole number that starts at 1 and increases by 1 for each successful distribution. The slip number is shown to the volunteer and stored in the distribution record. Refused attempts do not consume a slip number.

### Distribution decision & recording rules (supporting R16â€“R21)
- D1: The distribution check uses the registered family record (CNIC, head-of-family name, family members, eligibility status), current stock, and the distribution date (`YYYY-MM-DD`). The CNIC is the family identifier; the full CNIC is never shown on screen (masked in the `42101-*******-1` style).
- D2: Check priority is deterministic: R17 not registered â†’ R16 eligibility/review â†’ R18 already received this month â†’ R19 insufficient stock. The first failing check stops the attempt, shows its clear message, and saves nothing (no stock change, no slip number, no history record).
- D3: A successful distribution creates a history record containing at least: slip number, distribution date (`YYYY-MM-DD`), masked CNIC, head-of-family name, family size/package type, and quantities given for all 5 items.
- D4: A refused attempt creates no slip number and no history record.

### UI/UX & Responsive Design Requirements (Distribution screen)
- U1: The Distribution page (`/distribution`) has a clear heading ("Distribution" / "Distribution Day") and short instruction text for volunteers.
- U2: The page provides a family lookup/selector by CNIC (text input) and a distribution date control. The date control accepts `YYYY-MM-DD`, defaults to today's date, and allows the volunteer to confirm or change it before distributing. A "Check family" (or similar) action loads the matching family.
- U3: After lookup, the UI shows a family summary card: head-of-family name, masked CNIC (never full CNIC), area, family size, eligibility status badge (`Eligible`, `Review`, `Not eligible`), and package-size badge (`Small` or `Large`) when applicable.
- U4: The UI shows a required-vs-available stock preview for all 5 items (Flour kg, Rice kg, Sugar kg, Oil litres, Daal kg) with required package quantity, available stock, and an insufficiency indicator when available stock is less than required.
- U5: The primary action button is labeled "Distribute ration" (or similar clear label). It is disabled when no eligible registered family is selected/loaded, when the family is review/not-eligible, when the family already received ration in the selected calendar month, or when any required item is insufficient. The disabled reason is visible as helper text.
- U6: On success, show a success alert/banner with the slip number and a clear message (for example, "Ration distributed. Slip #12"). On failure, show an error alert/banner with the exact refusal reason; no stock/history changes occur.
- U7: The page shows a Distribution History list/table with recent records (at least slip number, date, masked CNIC, head name, package type, and items summary). The newest record appears first.
- U8: Layout is responsive (Next.js + Tailwind CSS in implementation): mobile shows stacked cards/sections and a scrollable history table; tablet uses a two-column summary/stock layout where space allows; desktop shows lookup/summary and stock preview side-by-side with the history table below. Controls and table remain usable without horizontal page overflow.

## 4. Acceptance criteria

### R16 - Only eligible families get ration
- R16-a: Given registered family "Ayesha Khan" (CNIC `42101-1234567-1`, 4 members, monthly income 32000, income per person 8000, status **eligible**) has not received ration in 2026-12 and stock is Flour 50, Rice 50, Sugar 50, Oil 50, Daal 50, when the volunteer distributes ration on 2026-12-15, then the distribution succeeds and a slip number is created.
- R16-b: Given registered family "Bilal Hussain" (CNIC `42201-2222222-2`, 4 members, monthly income 40000, income per person 10000, status **review**), when the volunteer attempts distribution on 2026-12-15, then it is refused with a clear message that the family is in review and a supervisor must check first (no ration yet), and no stock changes and no slip/history record are created.
- R16-c: Given registered family "Sana Malik" (CNIC `42301-3333333-3`, 4 members, monthly income 60000, income per person 15000, status **not eligible**), when the volunteer attempts distribution on 2026-12-15, then it is refused with a clear message that the family is not eligible, and no stock changes and no slip/history record are created.

### R17 - Unregistered CNIC refused
- R17-a: Given no family is registered with CNIC `42401-9999999-9`, when a volunteer attempts distribution for `42401-9999999-9` on 2026-12-15, then it is refused with a clear message that the CNIC is not registered, and no stock changes and no slip/history record are created.

### R18 - Once per calendar month
- R18-a: Given eligible family "Ayesha Khan" (`42101-1234567-1`) successfully received ration on 2026-12-03 (slip #1), when a volunteer attempts distribution again for the same CNIC on 2026-12-28, then it is refused with a clear message that the family has already received ration this month, and no stock changes and no second slip/history record are created.
- R18-b (boundary - next calendar month): Given eligible family "Ayesha Khan" (`42101-1234567-1`) successfully received ration on 2026-12-31, when a volunteer attempts distribution for the same CNIC on 2027-01-01 and stock is sufficient, then the distribution succeeds and a new slip number is created.

### R19 - Correct package and insufficient-stock refusal
- R19-a (small package, 1â€“4 members): Given eligible family "Ayesha Khan" has 4 members and stock is Flour 10, Rice 5, Sugar 2, Oil 2, Daal 2, when distribution succeeds on 2026-12-15, then the required package is Small (Flour 10, Rice 5, Sugar 2, Oil 2, Daal 2).
- R19-b (large package, 5+ members): Given eligible family "Imran Ali" (`42501-4444444-4`) has 5 members and stock is Flour 20, Rice 10, Sugar 4, Oil 4, Daal 4, when distribution succeeds on 2026-12-15, then the required package is Large (Flour 20, Rice 10, Sugar 4, Oil 4, Daal 4).
- R19-c (insufficient stock - refuse, change nothing): Given eligible family "Imran Ali" has 5 members (Large package needs Flour 20, Rice 10, Sugar 4, Oil 4, Daal 4) and stock is Flour 20, Rice 10, Sugar 3, Oil 4, Daal 4, when a volunteer attempts distribution on 2026-12-15, then it is refused with a clear insufficient-stock message, stock remains Flour 20, Rice 10, Sugar 3, Oil 4, Daal 4, and no slip/history record is created.
- R19-d (boundary - exactly enough): Given an eligible small family needs Flour 10, Rice 5, Sugar 2, Oil 2, Daal 2 and stock is exactly Flour 10, Rice 5, Sugar 2, Oil 2, Daal 2, when distribution succeeds, then stock becomes Flour 0, Rice 0, Sugar 0, Oil 0, Daal 0.

### R20 - Stock reduction on success only
- R20-a: Given stock is Flour 30, Rice 20, Sugar 10, Oil 10, Daal 10 and an eligible 4-member family receives a Small package on 2026-12-15, when distribution succeeds, then stock becomes Flour 20, Rice 15, Sugar 8, Oil 8, Daal 8.
- R20-b: Given stock is Flour 30, Rice 20, Sugar 10, Oil 10, Daal 10 and a review family is refused (R16), when the attempt completes, then stock remains Flour 30, Rice 20, Sugar 10, Oil 10, Daal 10.

### R21 - Slip number
- R21-a: Given no prior distributions, when the first successful distribution is completed on 2026-12-15, then it gets slip number 1.
- R21-b: Given slip number 1 already exists for a successful distribution, when the next successful distribution is completed, then it gets slip number 2.
- R21-c: Given a distribution attempt is refused because stock is insufficient, when the next distribution later succeeds, then the refused attempt consumes no slip number and the successful one gets the next number in sequence.

### UI/UX acceptance criteria
- U1-a: Given the volunteer opens `/distribution` on a mobile screen (360px wide), when the page loads, then the lookup form, family summary/stock preview, action button, and history section are visible in a stacked layout with no horizontal page overflow.
- U2-a: Given a registered eligible family is looked up, when the summary renders, then the CNIC is shown masked (for example, `42101-*******-1`) and the full CNIC is not shown anywhere on the page.
- U3-a: Given an eligible 4-member family is loaded and stock is sufficient, when the volunteer views the stock preview, then the UI shows required Small-package quantities (10/5/2/2/2), available stock, and the "Distribute ration" button is enabled.
- U4-a: Given an eligible 5-member family is loaded and Sugar stock is 3 (required 4), when the volunteer views the page, then the Sugar row shows an insufficient indicator, the "Distribute ration" button is disabled, and helper/error text explains stock is insufficient.
- U5-a: Given a review family is loaded, when the volunteer views the action area, then the "Distribute ration" button is disabled and the UI shows a clear review message (supervisor must check; no ration yet).
- U6-a: Given a successful distribution, when the action completes, then a success alert shows the slip number and the history list/table shows the new record at the top with masked CNIC.
- U7-a: Given a refused distribution attempt (for example, already received this month), when the action completes, then an error alert shows the refusal reason and no new history row is added.

## 5. Edge cases
- CNIC not registered (R17): refuse with clear message; no stock change; no slip/history.
- Registered but review/not eligible (R16): refuse with clear status-specific message; no stock change; no slip/history.
- Already received in the same calendar month (R18): refuse; no stock change; no second slip/history.
- Received in previous calendar month, new month attempt (R18 boundary): allowed if otherwise eligible and stock is sufficient.
- Exactly enough stock for every required item (R19 boundary): succeeds; stock may reach 0 but never below 0.
- One item short by 1 (R19 boundary): refuses; all stock unchanged (atomic).
- Multiple items short: refuses with clear insufficient-stock message; no partial deduction.
- Duplicate submit / double-click on distribute action: must not create two distributions or two slips for the same family in the same calendar month (UI disables action while submitting; logic enforces R18).
- Distribution date missing or invalid format: refuse with clear validation message (no record, no stock change).
- Empty CNIC lookup: do not run distribution; show clear validation message.
- Family has 1â€“4 members => Small package; 5 or more members => Large package (boundary at 4 and 5).
- Full CNIC must never appear in lookup results, summary, alerts, or history.

## 6. Not included
- Login/authentication and role enforcement (separate spec-driven feature; client confirmed yes).
- Database/persistent storage integration (separate spec-driven feature; requires explicit approval before adding packages/env vars).
- Editing or deleting registered families (separate spec-driven feature; client confirmed yes).
- SMS/WhatsApp notifications (separate spec-driven feature; client confirmed yes).
- Printing slips.
- Editing/deleting distribution history records.
- Payment, donations, or inventory purchasing.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Should we add a login page to the application? | Yes. (Handle as a separate spec-driven feature per AGENTS.md; not part of R1â€“R15 or R16â€“R21.) |
| Should we integrate a database for persistent storage? | Yes. (Handle as a separate spec-driven feature per AGENTS.md; requires explicit approval before adding packages/env vars like `DATABASE_URL`.) |
| Should we add functionality to edit and delete registered families? | Yes. (Handle as a separate spec-driven feature unless decided otherwise.) |
| Should we add SMS and WhatsApp notifications/messages? | Yes. (Handle as a separate spec-driven feature unless decided otherwise.) |
| Is monthly income of 0 allowed? | Yes, confirmed (whole number >= 0). |
| When income per person is not a whole number, how should it be compared to the 8000/12000 thresholds? | Confirmed: use exact comparison (no rounding). Calculate `incomePerPerson = income / members` and compare directly: `<= 8000` = eligible, `> 8000 and <= 12000` = review, `> 12000` = not eligible. |
| Does "once a month" (R18) mean calendar month or 30-day cooldown? | Confirmed: calendar month (`YYYY-MM` of the distribution date). |
| What distribution date is used by logic and UI? | Confirmed: logic accepts `YYYY-MM-DD`; UI defaults to today's date and allows the volunteer to confirm or change it. |
| What is the slip number format (R21)? | Confirmed: unique incrementing whole number per successful distribution (`1, 2, 3...`), increasing by 1 each time. |
| If multiple checks fail, which message is shown first? | Confirmed: R17 not registered â†’ R16 eligibility/review â†’ R18 already received this month â†’ R19 insufficient stock. The first failing check stops the attempt, shows its message, and saves nothing. |

## 8. Change log
- v1 (2026-12-15): first draft for Feature 3 (Distribution, R16â€“R21) including UI/UX and responsive requirements, with client confirmations recorded.
