# Spec: Families

- Feature: 01 Families
- Status: Done
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The welfare desk in Karachi needs a reliable way to register families who come for ration. Volunteers use this feature to capture a family's details, confirm whether the family qualifies, and avoid duplicate or bad records. This replaces error-prone register/WhatsApp tracking for family registration.

## 2. User stories
- As a desk volunteer, I want to register a family with their details, so that the family is on record for ration distribution.
- As a desk volunteer, I want the system to decide eligibility from income per person, so that I apply the same rule to every family.
- As a desk volunteer, I want a clear error when something is wrong, so that I can fix the entry without saving bad data.
- As a supervisor, I want families marked "review" when they fall in the middle income band, so that I can check them before any ration is given.
- As a desk volunteer, I want CNICs shown in a masked form, so that private family details are not exposed on screen.

## 3. Rules
- R1: Every family record must include the name of the head of the family. The name cannot be missing or empty.
- R2: The family's CNIC must match the format `42101-1234567-1` (5 digits, a dash, 7 digits, a dash, 1 digit). Any other format is not accepted.
- R3: The family's phone number must be exactly 11 digits and must start with `03` (example: `03001234567`).
- R4: The family's area must be one of the allowed areas: Naya Nazimabad, Orangi, Korangi, Lyari, Malir. No other area is accepted.
- R5: The number of family members must be a whole number from 1 to 20 (inclusive).
- R6: The monthly income of the whole family must be a whole number of rupees (no fractions, no negative values).
- R7: The same CNIC cannot be registered twice. A CNIC that is already registered must be refused.
- R8: Eligibility is decided by income per person using exact comparison (no rounding): `incomePerPerson = total monthly income / number of family members`.
  - `incomePerPerson <= 8000`: **eligible**
  - `8000 < incomePerPerson <= 12000`: **review** (a supervisor must check; no ration yet)
  - `incomePerPerson > 12000`: **not eligible**
- R9: The full CNIC must never be shown on the screen. When a CNIC is displayed, show it masked like `42101-*******-1` (first 5 digits and last 1 digit visible; the middle 7 digits hidden).
- R10: If any input is invalid or a rule is broken, save nothing and show a clear message that explains what is wrong.

## 4. Acceptance criteria

### R1 — Head of family name required
- R1-a: Given a volunteer enters head of family name "Amina Bibi", CNIC "42101-1234567-1", phone "03001234567", area "Lyari", members 4, monthly income 20000, when they save the family, then the family is saved successfully.
- R1-b: Given a volunteer leaves the head of family name empty, and all other fields are valid (CNIC "42101-1234567-1", phone "03001234567", area "Lyari", members 4, monthly income 20000), when they save the family, then the family is not saved and a clear message explains that the head of family name is required.

### R2 — CNIC format
- R2-a: Given a volunteer enters CNIC "42101-1234567-1" with all other fields valid (name "Amina Bibi", phone "03001234567", area "Lyari", members 4, monthly income 20000), when they save the family, then the CNIC is accepted and the family is saved.
- R2-b: Given a volunteer enters CNIC "4210112345671" (missing dashes) with all other fields valid, when they save the family, then the family is not saved and a clear message explains the CNIC format must be like `42101-1234567-1`.
- R2-c: Given a volunteer enters CNIC "4210-1234567-1" (only 4 digits before the first dash) with all other fields valid, when they save the family, then the family is not saved and a clear message explains the CNIC format must be like `42101-1234567-1`.

### R3 — Phone format (11 digits, starts with 03)
- R3-a: Given a volunteer enters phone "03001234567" (11 digits, starts with 03) with all other fields valid, when they save the family, then the phone is accepted and the family is saved.
- R3-b (just below length limit): Given a volunteer enters phone "0300123456" (10 digits) with all other fields valid, when they save the family, then the family is not saved and a clear message explains the phone must be 11 digits and start with 03.
- R3-c (at limit): Given a volunteer enters phone "03999888777" (exactly 11 digits, starts with 03) with all other fields valid, when they save the family, then the phone is accepted and the family is saved.
- R3-d (just above length limit): Given a volunteer enters phone "030012345678" (12 digits) with all other fields valid, when they save the family, then the family is not saved and a clear message explains the phone must be 11 digits and start with 03.
- R3-e: Given a volunteer enters phone "04123456789" (11 digits but does not start with 03) with all other fields valid, when they save the family, then the family is not saved and a clear message explains the phone must start with 03.

### R4 — Area must be in allowed list
- R4-a: Given a volunteer selects area "Korangi" (an allowed area) with all other fields valid, when they save the family, then the family is saved.
- R4-b: Given a volunteer enters area "Saddar" (not in the allowed list) with all other fields valid, when they save the family, then the family is not saved and a clear message explains the area must be one of Naya Nazimabad, Orangi, Korangi, Lyari, Malir.

### R5 — Family members (whole number, 1 to 20)
- R5-a (just below lower limit): Given a volunteer enters members 0 with all other fields valid (name "Amina Bibi", CNIC "42101-1234567-1", phone "03001234567", area "Lyari", monthly income 20000), when they save the family, then the family is not saved and a clear message explains members must be a whole number from 1 to 20.
- R5-b (at lower limit): Given a volunteer enters members 1 with all other fields valid, when they save the family, then the family is saved.
- R5-c (just above lower limit): Given a volunteer enters members 2 with all other fields valid, when they save the family, then the family is saved.
- R5-d (just below upper limit): Given a volunteer enters members 19 with all other fields valid, when they save the family, then the family is saved.
- R5-e (at upper limit): Given a volunteer enters members 20 with all other fields valid, when they save the family, then the family is saved.
- R5-f (just above upper limit): Given a volunteer enters members 21 with all other fields valid, when they save the family, then the family is not saved and a clear message explains members must be a whole number from 1 to 20.
- R5-g: Given a volunteer enters members 2.5 (not a whole number) with all other fields valid, when they save the family, then the family is not saved and a clear message explains members must be a whole number.

### R6 — Monthly income (whole number of rupees)
- R6-a (at lower boundary): Given a volunteer enters monthly income 0 with all other fields valid (name "Amina Bibi", CNIC "42101-1234567-1", phone "03001234567", area "Lyari", members 4), when they save the family, then the family is saved.
- R6-b (just below lower boundary): Given a volunteer enters monthly income -1 with all other fields valid, when they save the family, then the family is not saved and a clear message explains monthly income must be a whole number of rupees (0 or more).
- R6-c (just above lower boundary): Given a volunteer enters monthly income 1 with all other fields valid, when they save the family, then the family is saved.
- R6-d: Given a volunteer enters monthly income 15000.50 (not a whole number) with all other fields valid, when they save the family, then the family is not saved and a clear message explains monthly income must be a whole number of rupees.

### R7 — CNIC cannot be registered twice
- R7-a: Given a family with CNIC "42101-1234567-1" is already registered, when a volunteer tries to register another family with the same CNIC "42101-1234567-1" (even if the name is "Sana Khan"), then the second registration is not saved and a clear message explains this CNIC is already registered.
- R7-b: Given a family with CNIC "42101-1234567-1" is already registered, when a volunteer registers a different family with CNIC "42101-7654321-2" and all other fields valid, then the new family is saved.

### R8 — Eligibility by income per person
- R8-a (eligible, at upper boundary of eligible band): Given a family has monthly income 24000 and 3 members (income per person = 8000), when eligibility is decided, then the family is marked **eligible**.
- R8-b (eligible, just below 8000 boundary): Given a family has monthly income 23999 and 3 members (income per person = 7999.67), when eligibility is decided, then the family is marked **eligible**.
- R8-c (review, just above 8000 boundary): Given a family has monthly income 24001 and 3 members (income per person = 8000.33), when eligibility is decided, then the family is marked **review**.
- R8-d (review, at upper boundary of review band): Given a family has monthly income 36000 and 3 members (income per person = 12000), when eligibility is decided, then the family is marked **review**.
- R8-e (review, just below 12000 boundary): Given a family has monthly income 35999 and 3 members (income per person = 11999.67), when eligibility is decided, then the family is marked **review**.
- R8-f (not eligible, just above 12000 boundary): Given a family has monthly income 36001 and 3 members (income per person = 12000.33), when eligibility is decided, then the family is marked **not eligible**.
- R8-g (eligible, zero income): Given a family has monthly income 0 and 4 members (income per person = 0), when eligibility is decided, then the family is marked **eligible**.

### R9 — CNIC masking on screen
- R9-a: Given a family is registered with CNIC "42101-1234567-1", when the family is shown on screen, then the CNIC is displayed as "42101-*******-1" and the full CNIC "42101-1234567-1" is not shown.
- R9-b: Given a family is registered with CNIC "35202-7654321-9", when the family is shown on screen, then the CNIC is displayed as "35202-*******-9".

### R10 — Invalid input saves nothing and shows a clear message
- R10-a: Given a volunteer enters an invalid phone "12345" while other fields are valid, when they try to save, then no family record is saved and a clear message is shown describing the phone problem.
- R10-b: Given there are 2 families already registered, when a volunteer submits a form with a duplicate CNIC "42101-1234567-1", then the total number of registered families remains 2 and a clear message is shown.
- R10-c: Given a volunteer enters members 25 (above the limit) and an invalid area "Saddar", when they try to save, then no family record is saved and a clear message is shown explaining what is wrong.

## 5. Edge cases
- Head of family name contains only spaces: treated as missing/empty; refused with a clear message (R1, R10).
- CNIC has correct digits but wrong separators (e.g. `42101/1234567/1` or spaces): refused as wrong format (R2, R10).
- Phone contains spaces, dashes, or a `+92` prefix (e.g. `+923001234567`, `0300-1234567`): refused; the user must enter 11 digits starting with `03` (R3, R10).
- Members is entered as a decimal (e.g. 2.5) or as text: only a whole number 1–20 is accepted; otherwise refused (R5, R10).
- Monthly income is negative, a decimal, or not a number: refused (R6, R10).
- Income per person falls exactly on a boundary (8000 or 12000): 8000 means **eligible**; 12000 means **review** (R8).
- A very large income (e.g. 999999) with 1 member: income per person is 999999, which is > 12000, so **not eligible** (R8).
- The same CNIC value cannot be registered twice (R7). Only a CNIC in the valid format is accepted (R2).
- Multiple fields are invalid at once: nothing is saved; a clear message is shown (R10). The system must not partially save.

## 6. Not included
- Giving out ration / distribution (Feature 3).
- Stock management (Feature 2).
- Monthly reporting (Feature 4).
- Printing slips or reports.
- Real people's data (only made-up names, CNICs, and phone numbers are used).
- Login/authentication, database/persistence, edit/delete families, and SMS/WhatsApp notifications are client-requested additions recorded in section 7; they are not part of R1–R10 and should be handled as separate spec-driven feature(s) per AGENTS.md (unless you confirm they belong in this spec).

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Should we add a login page to the application? | Yes. (Handle as a separate spec-driven feature per AGENTS.md; not part of R1–R10.) |
| Should we integrate a database for persistent storage? | Yes. (Handle as a separate spec-driven feature per AGENTS.md; requires explicit approval before adding packages/env vars like `DATABASE_URL`.) |
| Should we add functionality to edit and delete registered families? | Yes. (Originally "Not included in this version" in the brief; needs its own rules/acceptance criteria in a separate feature spec unless you decide otherwise.) |
| Should we add SMS and WhatsApp notifications/messages? | Yes. (Originally "Not included in this version" in the brief; needs its own rules/acceptance criteria in a separate feature spec unless you decide otherwise.) |
| Is monthly income of 0 allowed? | Yes, confirmed (whole number >= 0). |
| When income per person is not a whole number, how should it be compared to the 8000/12000 thresholds? | Confirmed: use exact comparison (no rounding). Calculate `incomePerPerson = income / members` and compare directly: `<= 8000` = eligible, `> 8000 and <= 12000` = review, `> 12000` = not eligible. |
| Can we use Tailwind CSS for the UI? | Yes (confirmed). Use Tailwind v4 with Next.js App Router (`tailwindcss` + `@tailwindcss/postcss` + `postcss.config.mjs`, and `@import "tailwindcss"` in `app/globals.css`). Requires explicit package approval (recorded here). |
| What is the UI visual direction and language? | Clean, simple welfare-desk look with calm green/teal accent, neutral background, clear typography. English-only UI. No logo required; use "Ration Desk" name. |
| Should the UI add persistence (localStorage/DB) now? | No. Keep current in-memory desk state for this feature/UI work. Business rules stay in `lib/ration-desk.ts`; no DB/auth/localStorage rule logic added. |
| Which responsive sizes must be supported? | Mobile (360px+), tablet (768px+), desktop (1024px+) with the same features available on all sizes. |

## 8. UI/UX requirements (Families feature)

### Layout structure
- **Global layout (`app/layout.tsx`)**: simple page shell with max-width content area, comfortable padding, and consistent background/text styles.
- **Home (`/`)**: clear app title, short purpose text, and a visible link/card to the Families page.
- **Families (`/families`)**: page header (title + short helper text), registration form card/section, feedback message area, and registered-families list/table section.
- **Form layout**: labeled fields in a single column on mobile; two-column grid for suitable fields on tablet/desktop. Primary action button ("Register family") is visually prominent.
- **List layout**: on mobile show readable stacked rows/cards or a horizontally scrollable table container; on tablet/desktop show a full table. The list must never force the page to break layout.

### Responsive breakpoints
- **Mobile (base, 360px+)**: single-column form, full-width inputs/buttons, stacked content, table/list scrolls horizontally if needed.
- **Tablet (`md`, 768px+)**: increased spacing, form fields can use 2 columns where sensible, table has more room.
- **Desktop (`lg`, 1024px+)**: content centered with max width, comfortable whitespace, table/list fully readable.

### Interactive states
- **Default**: all inputs editable; submit button enabled.
- **Validation/error (R10)**: when `registerFamily` returns `ok:false`, show a clear error message near the form (visible color + text), keep entered values, and do not add a row.
- **Success**: when registration succeeds, show a clear success message including eligibility status (Eligible/Review/Not eligible) and clear the form.
- **Empty list**: when no families are registered, show a friendly empty-state message ("No families registered yet.").
- **Populated list**: show saved families with masked CNIC and status.
- **Disabled**: disabled controls (if any) must look disabled and be non-interactive; submit button may show a disabled/loading style only while a submit handler is in progress (if implemented).
- **Loading**: no remote loading state is required for current in-memory flow; if a loading state is added later, it must be visible and not block understanding of the page.

### Accessibility basics
- Every input has a visible `<label>` and usable name.
- Form errors/success messages are text (not color-only) and announced via an appropriate live region (e.g. `role="status"` / `aria-live="polite"`).
- Keyboard navigation works for links, inputs, select, and button in logical order.
- Focus states are clearly visible.
- Use semantic elements (`main`, `header/section`, `h1/h2`, `form`, `table`/list structure).
- Color contrast must remain readable for text, buttons, and status/error messages.
- CNIC must never be displayed in full (R9); UI uses `maskCnic`.

### Out of scope (UI work for this feature)
- No login/auth UI, DB persistence, edit/delete family UI, SMS/WhatsApp UI.
- No new business rules in components; validation/eligibility/masking rules remain in `lib/ration-desk.ts`.
- No new routes beyond existing home/families unless required by a future approved spec.
- No animation libraries or design-system packages beyond approved Tailwind setup.

## 9. Change log
- v1 (2026-12-15): first draft covering R1–R10 with Given/When/Then criteria and boundary cases; recorded client answers about login, database, edit/delete, and SMS/WhatsApp.
- v2 (2026-12-15): confirmed R8 exact comparison (no rounding). Added UI/UX requirements (layout, responsive breakpoints, interactive states, accessibility, out-of-scope) and recorded Tailwind/UI decisions.
