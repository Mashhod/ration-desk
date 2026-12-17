# Spec: Monthly Report

- Feature: 04 Monthly Report (Ration Desk)
- Status: Done
> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
At the end of the month, the desk cannot tell how many families were helped, what was distributed, or where stock went. The supervisor needs a monthly report for a selected calendar month so they can review impact, spot gaps, and keep a simple CSV record without using WhatsApp or paper totals.

## 2. User stories
- As a supervisor, I want to see how many families received ration in a selected month, so that I know how many families we helped.
- As a supervisor, I want to see distribution totals by area and by item for a selected month, so that I can understand where ration went and what stock was used.
- As a supervisor, I want to see which eligible families did not receive ration in a selected month, so that I can follow up with missed families.
- As a supervisor, I want to download the monthly report as a CSV file, so that I can save and share the monthâ€™s record.

## 3. Rules

### Scope and dependencies
- This spec covers Feature 4: Monthly Report (R22â€“R26) only.
- Login, persistent database storage, family edit/delete, and SMS/WhatsApp notifications are confirmed separate spec-driven features and are not implemented by this spec.
- The report uses existing Ration Desk rules/data from Features 1â€“3: fixed areas (R4), eligibility (R8, exact comparison), package sizes (R13), fixed stock items/units (R11), and â€œone ration per family per monthâ€ distribution records (R18/R21).

### Logic & Business Rules (R22â€“R26)

- **R22 (Families served in month):** The report shows how many families received ration in the selected calendar month.
  - The user selects a report month using a `YYYY-MM` month picker. The default selected month is the current month.
  - The count is based on distribution records in the selected month only.
  - Because a family can receive ration only once per month (R18), this is the count of unique families served in that month.
  - If there are no distribution records in the selected month (including a future month), the count is 0.

- **R23 (Area breakdown, all areas shown):** The report shows how many families received ration in each area for the selected month.
  - All 5 fixed areas are always shown: Naya Nazimabad, Orangi, Korangi, Lyari, Malir (R4).
  - An area with no distributions in the selected month is shown with count 0 (not hidden).
  - The sum of area counts equals the R22 total for the selected month.
  - Changing the selected month updates the area breakdown to that month only; records from other months are not mixed in.

- **R24 (Item usage in month):** The report shows how much of each item was used in the selected month.
  - â€œUsed in monthâ€ means total quantity distributed in that month (sum of distributed package quantities), not remaining stock.
  - All 5 fixed items are always shown with their fixed units: flour (kg), rice (kg), sugar (kg), oil (litres), daal (kg) (R11).
  - An item with no distributions in the selected month is shown as 0 in its unit.
  - Item totals follow package rules (R13): Small (1â€“4 members) = flour 10, rice 5, sugar 2, oil 2, daal 2. Large (5+ members) = flour 20, rice 10, sugar 4, oil 4, daal 4.

- **R25 (Eligible families not served):** The report lists which eligible families did not receive ration in the selected month.
  - â€œEligibleâ€ uses the confirmed exact income-per-person comparison (R8): `incomePerPerson = income / members` (no rounding). `incomePerPerson <= 8000` means eligible.
  - This list includes any family currently marked Eligible in stored family data that has no distribution record in the selected month.
  - Families with status review or not eligible are not included in this list.
  - If every eligible family received ration in the selected month, the report shows a clear â€œAll eligible families were served this monthâ€ empty state (not a blank area).
  - If there are no eligible families in stored family data, the list is empty and the report shows a clear â€œNo eligible familiesâ€ message.

- **R26 (CSV download):** The supervisor can download the selected monthâ€™s report as a CSV file.
  - The export is one CSV file named `ration-report-YYYY-MM.csv` (using the selected month).
  - The CSV contains labeled sections/rows for: Summary, By Area, Item Usage, and Eligible Not Served.
  - Summary includes the selected month and the R22 families-served total.
  - By Area includes all 5 fixed areas, including areas with 0.
  - Item Usage includes all 5 fixed items, their used quantities, and units (including 0 values).
  - Eligible Not Served includes the eligible families not served for the selected month (or a clear â€œnoneâ€ row/message when empty).
  - Downloading the CSV does not change any family, distribution, or stock data.
  - If the selected month has no distribution data (including a future month), the CSV still downloads and shows zeros/empty sections as applicable.

### Report period / filtering rules
- The report shows data for the selected calendar month only.
- The default selected month is the current month.
- A future month may be selected; if it has no records, the report shows 0 totals and empty states (not an error).
- Month boundaries are calendar-month boundaries: a distribution on the first day of the selected month is included; a distribution on the first day of the next month is not included.
- The report must not mix records from different months.

### UI/UX & Responsive Design Requirements (for implementation)
- The Monthly Report screen is built with Next.js and Tailwind CSS in implementation.
- **Layout (desktop):**
  - Page title (â€œMonthly Reportâ€) and short helper text (â€œSelect a month to see distribution totals.â€).
  - A month/period selector near the top using a `YYYY-MM` month picker (default: current month) and a primary â€œDownload CSVâ€ action.
  - Summary KPI cards below the selector showing at least: Families served (R22), Eligible not served (count from R25), and the selected month label.
  - A â€œBy Areaâ€ section showing all 5 areas with counts (clear table on desktop).
  - An â€œItem Usageâ€ section showing all 5 items, quantity used, and unit (clear table on desktop).
  - An â€œEligible Families Not Servedâ€ section listing missing eligible families (clear table/list on desktop). Each row shows head-of-family name, masked CNIC (`42101-*******-1`), area, and members/package size. Never show the full CNIC.
  - A clear empty-month/future-month state when no distributions exist for the selected month: KPI values show 0 where appropriate, all areas show 0, all items show 0, and the not-served section reflects eligible-family status.
- **Responsive behavior:**
  - **Mobile (small screens):** single-column layout; month selector and Download CSV button stack/full-width; KPI cards stack vertically (or 2-up only if readable); By Area, Item Usage, and Eligible Not Served sections use stacked cards/rows with field labels; no horizontal page scroll required for core content.
  - **Tablet:** 2-up KPI cards and comfortable spacing; sections may use two-column card grids or readable tables.
  - **Desktop:** multi-column KPI row and clearly separated report sections with readable table columns.
- **Accessibility/usability:**
  - Month selector has a visible label.
  - Tables/lists have clear column/field labels.
  - Empty states are text-visible (not color-only).
  - Download CSV button has a clear name and disabled/loading state only if a download is in progress (no silent failure).
  - Layout remains readable at common mobile widths (e.g., 360px) without overlapping text.
- **Printing:** Printing and print-specific layout are out of scope for this version.

## 4. Acceptance criteria

### R22 - Families served in month
- R22-a: Given the selected month is 2026-12 and distribution records exist for 3 different families in 2026-12 (and 2 distribution records exist in 2026-11), when the supervisor views the monthly report for 2026-12, then â€œFamilies servedâ€ shows 3.
- R22-b: Given the selected month is 2026-12 and there are no distribution records in 2026-12, when the supervisor views the monthly report for 2026-12, then â€œFamilies servedâ€ shows 0.
- R22-c: Given the selected month is 2027-01 (a future month) and there are no distribution records in 2027-01, when the supervisor selects 2027-01, then â€œFamilies servedâ€ shows 0 and the report shows the empty-month state (not an error).
- R22-d: Given the selected month is 2026-11 and the same 3 families received ration in 2026-12 but 1 family received ration in 2026-11, when the supervisor switches the month picker from 2026-12 to 2026-11, then â€œFamilies servedâ€ updates to 1.

### R23 - Area breakdown (all areas shown, including 0)
- R23-a: Given the selected month is 2026-12 and distributions in 2026-12 were for 2 families in Korangi, 1 in Lyari, and none in Naya Nazimabad/Orangi/Malir, when the supervisor views the report, then the By Area section shows Korangi 2, Lyari 1, Naya Nazimabad 0, Orangi 0, Malir 0.
- R23-b: Given the selected month is 2026-12 and no families received ration in 2026-12, when the supervisor views the report, then all 5 areas (Naya Nazimabad, Orangi, Korangi, Lyari, Malir) are shown with count 0.
- R23-c: Given the selected month is 2026-12 and the area counts are Korangi 2, Lyari 1, Naya Nazimabad 0, Orangi 0, Malir 0, when the supervisor views the summary, then the sum of area counts (3) matches â€œFamilies servedâ€ (3).
- R23-d: Given a distribution was recorded on 2026-12-01 (included) and another on 2027-01-01 (next month), when the supervisor views the 2026-12 report, then only the 2026-12-01 distribution is counted in the area totals.

### R24 - Item usage in month
- R24-a: Given the selected month is 2026-12 and 2 Small packages and 1 Large package were distributed in 2026-12, when the supervisor views the report, then Item Usage shows flour 40 kg, rice 20 kg, sugar 8 kg, oil 8 litres, daal 8 kg.
- R24-b: Given the selected month is 2026-12 and no distributions happened in 2026-12, when the supervisor views the report, then Item Usage shows flour 0 kg, rice 0 kg, sugar 0 kg, oil 0 litres, daal 0 kg.
- R24-c: Given the selected month is 2026-12 and 1 Small package was distributed in 2026-12 and 1 Large package was distributed in 2026-11, when the supervisor views the 2026-12 report, then Item Usage shows only the 2026-12 Small package totals (flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg).
- R24-d: Given the selected month is 2026-12 and 1 Large package was distributed in 2026-12, when the supervisor views the report, then Item Usage shows flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg (the exact Large package quantities, not remaining stock).

### R25 - Eligible families not served
- R25-a: Given eligible family â€œAyesha Khanâ€ (CNIC 42101-1234567-1, Korangi, 4 members, Small) and eligible family â€œBilal Ahmedâ€ (CNIC 42201-7654321-0, Lyari, 6 members, Large) exist in stored family data, and only Ayesha received ration in 2026-12, when the supervisor views the 2026-12 report, then â€œEligible Families Not Servedâ€ lists Bilal Ahmed (masked CNIC 42201-*******-0, Lyari, 6 members/Large) and does not list Ayesha Khan.
- R25-b: Given a review family â€œSana Malikâ€ (income 9000, members 1; income per person is 9000 by exact comparison, which is > 8000 and <= 12000 = review) and a not-eligible family â€œOmar Farooqâ€ (income 13000, members 1; income per person 13000 = not eligible) did not receive ration in 2026-12, when the supervisor views the 2026-12 report, then neither Sana Malik nor Omar Farooq appears in â€œEligible Families Not Servedâ€.
- R25-c: Given all families currently marked Eligible in stored family data received ration in 2026-12, when the supervisor views the 2026-12 report, then the â€œEligible Families Not Servedâ€ section shows â€œAll eligible families were served this monthâ€.
- R25-d: Given an eligible family â€œHina Saeedâ€ has income 24000 and 3 members (income per person is exactly 8000 by exact comparison, so eligible) and did not receive ration in 2026-12, when the supervisor views the 2026-12 report, then Hina Saeed is included in â€œEligible Families Not Servedâ€.
- R25-e: Given a family â€œImran Aliâ€ has income 24001 and 3 members (income per person is 8000 and 1/3 by exact comparison, which is greater than 8000 and <= 12000, so review) and did not receive ration in 2026-12, when the supervisor views the 2026-12 report, then Imran Ali is not included in â€œEligible Families Not Servedâ€.
- R25-f: Given there are no families currently marked Eligible in stored family data, when the supervisor views the 2026-12 report, then the â€œEligible Families Not Servedâ€ section shows â€œNo eligible familiesâ€ and the not-served count is 0.
- R25-g: Given an eligible family is listed as not served with CNIC 42101-1234567-1, when the list is displayed on mobile or desktop, then the CNIC appears as 42101-*******-1 only and the full CNIC is not shown.

### R26 - Download CSV
- R26-a: Given the selected month is 2026-12 and the report has R22â€“R25 data, when the supervisor clicks â€œDownload CSVâ€, then one CSV file named `ration-report-YYYY-MM.csv` (for 2026-12: `ration-report-2026-12.csv`) downloads containing labeled sections/rows for Summary, By Area, Item Usage, and Eligible Not Served.
- R26-b: Given the selected month is 2026-12 and the downloaded CSV is opened, when the supervisor reviews its contents, then Summary shows month 2026-12 and families served 3; By Area shows all 5 areas including Naya Nazimabad 0, Orangi 0, Korangi 2, Lyari 1, Malir 0; Item Usage shows flour 40 kg, rice 20 kg, sugar 8 kg, oil 8 litres, daal 8 kg; and Eligible Not Served includes the eligible families not served for 2026-12.
- R26-c: Given the selected month is 2026-12 and no distributions happened in 2026-12, when the supervisor clicks â€œDownload CSVâ€, then a CSV file still downloads and shows Summary families served as 0, all 5 areas as 0, and all 5 item usage values as 0 with units.
- R26-d: Given the supervisor downloads the 2026-12 CSV, when the download completes, then no family, distribution, or stock data is changed and the on-screen report still shows the same 2026-12 values.

### UI/UX & responsive acceptance criteria
- UI-a: Given the supervisor opens the Monthly Report screen on desktop, when the page loads, then they can see a `YYYY-MM` month selector (defaulting to the current month), a â€œDownload CSVâ€ button, summary KPI cards, a By Area section, an Item Usage section, and an Eligible Families Not Served section without navigating to another page.
- UI-b: Given the selected month is 2027-01 (a future month) with no distribution records, when the supervisor views the report, then the screen shows a clear empty state (Families served 0, all 5 areas shown with 0, all 5 items shown with 0, not-served section based on currently eligible families) instead of blank sections or an error.
- UI-c: Given the supervisor is on a mobile-width screen (e.g., 360px), when they view the monthly report, then the month selector, Download CSV button, KPI cards, and report sections stack vertically and remain readable without horizontal page scrolling.
- UI-d: Given the Eligible Families Not Served list contains a family with CNIC 42101-1234567-1, when the list is displayed on mobile or desktop, then the CNIC appears as 42101-*******-1 only.

## 5. Edge cases
- Selected month has no distribution records: R22 is 0, R23 shows all 5 areas with 0, R24 shows all 5 items with 0, CSV still downloads.
- Selected month is a future month with no records: same as no-data month (0 totals/empty states), not an error.
- All eligible families were served in the selected month: R25 shows â€œAll eligible families were served this monthâ€.
- No eligible families exist in stored family data: R25 shows â€œNo eligible familiesâ€ and count 0.
- A family received ration in a different month only: they do not count in the selected monthâ€™s R22/R23/R24; they appear in R25 only if they are currently marked Eligible and have no distribution record in the selected month.
- Month boundary: a distribution on the first day of the selected month is included; a distribution on the first day of the next month is not included.
- Eligibility boundary (exact comparison): income 24000 / 3 members = exactly 8000 (eligible, included in R25 when not served); income 24001 / 3 members = 8000 and 1/3 (> 8000, review, not included in R25).
- Large report values (e.g., many distributions/item totals): numbers remain readable and CSV includes exact totals.
- Repeated CSV download: downloading again produces the same report for the same selected month and changes no data.
- Missing/invalid month selection in UI: the page shows a clear prompt/error state and does not show a misleading report for an unknown month.

## 6. Not included
- Login/authentication (separate confirmed feature).
- Persistent database storage / Neon integration (separate confirmed feature; needs explicit approval before adding packages/env vars).
- Edit/delete registered families (separate confirmed feature).
- SMS/WhatsApp notifications (separate confirmed feature).
- Printing / print-specific layout (excluded by client brief).
- Editing past distribution records from the report screen.
- Charts/graphs (not requested; tables/cards are sufficient for this version).
- Export formats other than CSV.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Should we add a login page to the application? | Yes. (Handle as a separate spec-driven feature per AGENTS.md; not part of R22â€“R26.) |
| Should we integrate a database for persistent storage? | Yes. (Handle as a separate spec-driven feature per AGENTS.md; requires explicit approval before adding packages/env vars like `DATABASE_URL`.) |
| Should we add functionality to edit and delete registered families? | Yes. (Handle as a separate spec-driven feature unless decided otherwise.) |
| Should we add SMS and WhatsApp notifications/messages? | Yes. (Handle as a separate spec-driven feature unless decided otherwise.) |
| Is monthly income of 0 allowed? | Yes, confirmed (whole number >= 0). |
| When income per person is not a whole number, how should it be compared to the 8000/12000 thresholds? | Confirmed: use exact comparison (no rounding). Calculate `incomePerPerson = income / members` and compare directly: `<= 8000` = eligible, `> 8000 and <= 12000` = review, `> 12000` = not eligible. |
| Monthly report month selector? | Use a `YYYY-MM` picker defaulting to the current month; a future month with no records shows 0 / empty states. |
| Eligible-not-served list details? | Show head-of-family name, masked CNIC (`42101-*******-1`), area, and members/package size; never show the full CNIC. |
| Eligible-family timing for R25? | Include any family currently marked Eligible in stored family data that has no distribution record in the selected month. |
| CSV format? | Export one CSV file (`ration-report-YYYY-MM.csv`) containing labeled sections/rows for Summary, By Area, Item Usage, and Eligible Not Served. |
| â€œUsed in monthâ€ definition? | Total quantity distributed in that month (sum of distributed package quantities across all 5 items with units), not remaining stock. |
| UI layout and printing? | Use stacked cards on mobile and clear sections/tables on desktop; keep printing out of scope per the client brief. |

## 8. Change log
- v1 (2026-12-15): first draft for Feature 4 Monthly Report (R22â€“R26), including confirmed month-selection, CSV, R25 eligibility timing, and UI/UX responsive requirements.

