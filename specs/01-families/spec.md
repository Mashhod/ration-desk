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
- R8: Eligibility is decided by income per person (total monthly income divided by number of family members):
  - up to Rs 8,000 per person: **eligible**
  - more than Rs 8,000 and up to Rs 12,000 per person: **review** (a supervisor must check; no ration yet)
  - more than Rs 12,000 per person: **not eligible**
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
| When income per person is not a whole number, how should it be compared to the 8000/12000 thresholds? | Client requested "roundoff" (instead of exact comparison). **Needs clarification:** round to the nearest whole rupee, round down, round up, or round to a specific number of decimal places? Please confirm the rounding rule. |

## 8. Change log
- v1 (2026-12-15): first draft covering R1–R10 with Given/When/Then criteria and boundary cases; recorded client answers about login, database, edit/delete, and SMS/WhatsApp.
