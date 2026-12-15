# Spec: Stock (Ration Inventory)

- Feature: 02 Stock
- Status: Draft

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
The welfare desk runs out of ration without warning because stock is tracked informally. Volunteers need one clear stock screen to see current quantities, add stock when it arrives, check package requirements against available stock, and see low-stock warnings before stock runs out.

## 2. User stories
- As a volunteer, I want to see the current quantity of all ration items, so that I know what is available.
- As a volunteer, I want to add stock when supplies arrive, so that the inventory stays accurate.
- As a volunteer, I want to check Small and Large package requirements against current stock, so that I know whether we have enough before distribution.
- As a volunteer, I want a clear warning when stock is low or finished, so that the desk can arrange more supplies in time.

## 3. Rules

### 3.1 Stock items and starting state
- R11: The desk keeps exactly 5 stock items: flour (kg), rice (kg), sugar (kg), oil (litres), daal (kg).
- R11-a: Stock starts at 0 for each item. On first load, all 5 items are visible with quantity 0.

### 3.2 Adding stock
- R12: Volunteers add stock when it arrives.
- R12-a: Only one stock item is added at a time.
- R12-b: The quantity to add must be a whole number greater than 0.
- R12-c: If the quantity is invalid (0, negative, decimal, empty, or non-number), nothing is saved, stock is unchanged, and a clear error message is shown.
- R12-d: If the quantity is valid, it is added to the existing quantity of the selected item.

### 3.3 Package sizes (check/preview only)
- R13: Each family gets a package based on family size:

  | Package | Family size | Flour (kg) | Rice (kg) | Sugar (kg) | Oil (litres) | Daal (kg) |
  |---|---:|---:|---:|---:|---:|---:|
  | Small | 1 to 4 members | 10 | 5 | 2 | 2 | 2 |
  | Large | 5 or more members | 20 | 10 | 4 | 4 | 4 |

- R13-a: The Stock screen shows both package sizes and their quantities.
- R13-b: The package section is for checking/preview only. It does not deduct stock, register a family, check CNIC, check monthly-once rules, or create a slip number.
- R13-c: For checking, family size 1–4 uses the Small package; family size 5 or more uses the Large package.

### 3.4 Low-stock warning
- R14: The Stock screen shows a stock-status warning for each item:
  - 0 = **Out of stock**
  - 1–10 = **Low stock**
  - 11 or more = **In stock**
- R14-a: The same status rule applies to all 5 items.
- R14-b: The status is shown per item, not only as one general page message.

### 3.5 Stock floor
- R15: Stock can never go below 0.
- R15-a: If a package check shows an item would go below 0, the check reports that the item is not enough. No stock is changed.

## 4. UI/UX & Responsive Design Requirements

Implementation will use Next.js and Tailwind CSS, but this section describes required behavior and layout, not code.

### 4.1 Stock screen layout
The Stock screen shows:
1. **Page heading and short helper text** (e.g., "Stock" and a short explanation).
2. **Stock inventory cards/table**: all 5 items with name, unit, current quantity, and status badge.
3. **Add-stock form**: select one item, enter quantity, submit button, and inline error/success message area.
4. **Package distribution preview/controls**: Small/Large package table plus controls to check a package or family size.
5. **Low-stock warning badges**: visible per item in the inventory.
6. **Empty/zero-stock state**: visible 0 quantities and Out-of-stock badges.
7. **Validation messages**: clear errors next to the relevant input and clear warnings near the package check result.

### 4.2 Inventory cards/table
- All 5 items are always shown, even when quantity is 0.
- Each item shows: name, unit (`kg` or `litres`), whole-number quantity, and status badge.
- Badge text must include the status word (not color only): `In stock`, `Low stock`, or `Out of stock`.
- Suggested badge styling: green for In stock, amber/yellow for Low stock, red for Out of stock.

### 4.3 Add-stock form
- The form allows selecting one item from the fixed list of 5.
- The form has one quantity input for whole numbers.
- On valid submit: quantity is added to the selected item, the inventory updates, and a clear success message appears.
- On invalid submit: no stock changes and a clear error message appears next to the form.
- The form cannot create new item types.

### 4.4 Package preview/check controls
- The Small and Large package table is always visible.
- A volunteer can check a package using either:
  - a Small/Large choice, or
  - a family-size input (1–4 => Small; 5+ => Large).
- The check result shows, for each item: required quantity, available quantity (current stock), and whether it is enough.
- If any item is not enough, the result highlights that item and shows a clear message. No stock is deducted.
- If all items are enough, the result shows that the package can be given. No stock is deducted.

### 4.5 Empty/zero-stock states
- On initial load, all items show `0`.
- Zero stock is shown as a normal inventory state with `Out of stock` badges, not a blank page.
- If a package check is attempted with zero stock, the result clearly says stock is not enough.

### 4.6 Responsive behavior
- **Mobile:** single-column layout. Inventory shown as stacked cards or a readable scrollable table. Form fields stack vertically. Package table remains readable inside a scrollable container if needed. Badges/messages wrap without hiding content.
- **Tablet:** comfortable two-column or stacked layout. Inventory and add-stock form may sit side by side when readable.
- **Desktop:** wider multi-section layout with inventory prominent; add-stock form and package check visible together without crowding.
- No horizontal page scroll on normal mobile/tablet/desktop widths.
- Inputs have visible labels and focus states. Status is not communicated by color alone.

## 5. Acceptance criteria

### R11 - Five items, initial quantity 0
- R11-a: Given the Stock screen has no saved changes, when it loads, then all 5 items are listed: flour (kg), rice (kg), sugar (kg), oil (litres), daal (kg).
- R11-b: Given the Stock screen has no saved changes, when it loads, then each item quantity is 0.
- R11-c: Given all quantities are 0, when the inventory is displayed, then all 5 items are visible and each shows an Out-of-stock badge.

### R12 - Add stock, whole number above 0, one item at a time
- R12-a: Given flour is 0, when the volunteer selects flour and adds 10, then flour becomes 10 and a success message is shown.
- R12-b: Given rice is 5, when the volunteer selects rice and adds 3, then rice becomes 8.
- R12-c: Given sugar is 4, when the volunteer tries to add 0, then sugar stays 4 and a clear error message is shown.
- R12-d: Given oil is 2, when the volunteer tries to add -1, then oil stays 2 and a clear error message is shown.
- R12-e: Given daal is 2, when the volunteer tries to add 2.5, then daal stays 2 and a clear error message is shown.
- R12-f: Given flour is 10, when the volunteer submits an empty quantity, then flour stays 10 and a clear error message is shown.
- R12-g: Given flour is 10 and rice is 5, when the volunteer selects rice and adds 2, then rice becomes 7 and flour stays 10 (only one item changes).

### R13 - Package sizes and preview/check only
- R13-a: Given the package section is visible, when the volunteer views Small package, then it shows Flour 10, Rice 5, Sugar 2, Oil 2, Daal 2.
- R13-b: Given the package section is visible, when the volunteer views Large package, then it shows Flour 20, Rice 10, Sugar 4, Oil 4, Daal 4.
- R13-c: Given family size 1 is checked, when the result is shown, then Small package quantities are used.
- R13-d: Given family size 4 is checked, when the result is shown, then Small package quantities are used.
- R13-e: Given family size 5 is checked, when the result is shown, then Large package quantities are used.
- R13-f: Given family size 12 is checked, when the result is shown, then Large package quantities are used.
- R13-g: Given stock is Flour 20, Rice 10, Sugar 4, Oil 4, Daal 4, when Large package is checked, then all items show enough and the result says the package can be given.
- R13-h: Given stock is Flour 20, Rice 10, Sugar 4, Oil 4, Daal 4, when Large package is checked, then stock remains exactly 20/10/4/4/4 after the check (preview only).

### R14 - Low-stock warning thresholds
- R14-a: Given flour quantity is 11, when the inventory status is shown, then flour shows In stock.
- R14-b: Given flour quantity is 10, when the inventory status is shown, then flour shows Low stock.
- R14-c: Given rice quantity is 1, when the inventory status is shown, then rice shows Low stock.
- R14-d: Given sugar quantity is 0, when the inventory status is shown, then sugar shows Out of stock.
- R14-e: Given Flour 10, Rice 20, Sugar 0, Oil 1, Daal 11, when the inventory is shown, then statuses are: Flour Low stock, Rice In stock, Sugar Out of stock, Oil Low stock, Daal In stock.
- R14-f: Given a low badge is shown, when the label is read, then it includes the text `Low stock` (not color alone).

### R15 - Stock never below 0
- R15-a: Given stock is Flour 10, Rice 5, Sugar 2, Oil 2, Daal 2, when Small package is checked, then all items are exactly enough (would become 0) and the check allows the package.
- R15-b: Given stock is Flour 9, Rice 5, Sugar 2, Oil 2, Daal 2, when Small package is checked, then Flour is not enough and the check refuses the package.
- R15-c: Given stock is Flour 20, Rice 10, Sugar 4, Oil 4, Daal 3, when Large package is checked, then Daal is not enough (needs 4, has 3) and the check refuses the package.
- R15-d: Given stock is Flour 0, Rice 0, Sugar 0, Oil 0, Daal 0, when any package is checked, then it is refused and all quantities remain 0.
- R15-e: Given a package check is refused because Daal is short, when the result is displayed, then no item quantity changes (no partial deduction).

## 6. Edge cases
- Adding a decimal quantity (e.g., 2.5) is invalid; no stock changes.
- Adding 0 or a negative quantity is invalid; no stock changes.
- Empty/non-number quantity is invalid; no stock changes.
- Very large whole quantity (e.g., 999999) is accepted if above 0.
- Package check with one item exactly enough and another short: refused with no deduction.
- All items at 0: all five rows/cards still visible with Out-of-stock badges.
- Adding stock then checking a package uses the newly updated quantities.

## 7. Not included
- Actual ration distribution and recording (Feature 3: R16–R21).
- CNIC lookup, eligibility checks, monthly-once checks, or slip numbers on the Stock page.
- Monthly report stock usage calculations (Feature 4).
- Login/authentication, database persistence, edit/delete families, SMS/WhatsApp notifications (separate spec-driven features; explicit approval required before new packages/env vars).
- Printing.

## 8. Questions and client answers
| Question | Confirmed answer |
|---|---|
| Should we add a login page to the application? | Yes. Separate spec-driven feature, not part of R1–R10 or R11–R15. |
| Should we integrate a database for persistent storage? | Yes. Separate spec-driven feature; explicit approval required before adding packages or env vars such as `DATABASE_URL`. |
| Should we add functionality to edit and delete registered families? | Yes. Separate spec-driven feature unless decided otherwise. |
| Should we add SMS and WhatsApp notifications/messages? | Yes. Separate spec-driven feature unless decided otherwise. |
| Is monthly income of 0 allowed? | Yes (whole number >= 0). This is Feature 1 context and does not affect R11–R15. |
| When income per person is not a whole number, how should it be compared to 8000/12000? | Exact comparison, no rounding: `incomePerPerson = income / members`; `<= 8000` eligible, `> 8000 and <= 12000` review, `> 12000` not eligible. Feature 1 context only. |
| What is the R14 low-stock threshold? | `0 = Out of stock`, `1–10 = Low stock`, `11+ = In stock`, same rule for all items. |
| Does the package section perform actual deduction? | No. Preview/check only; no actual stock deduction. |
| How many items can be added at a time? | One item at a time. |
| What happens on invalid add-stock input? | Save nothing and display a clear error message. |
| What is shown on initial load? | All 5 items start with quantity 0. |

## 9. Change log
- v1 (2026-12-15): first version of Feature 2 Stock spec with rules R11–R15, UI/UX and responsive requirements, and acceptance criteria. 
