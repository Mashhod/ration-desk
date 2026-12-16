# AGENTS.md: rules for AI in this project

<!-- HOW TO FILL THIS FILE
Write short, clear rules. AI reads this file before every task.
Replace every "Write here" line. Look at the assignment, Part 6, for examples.
Write rules about HOW to work. Do not write features here: features go in specs. -->

## 1. About the project
<!-- 2 or 3 lines: what is this app, and who uses it? -->
- We need to build a web app for a welfare desk in Karachi.
- Currently, they use physical registers and WhatsApp, which is causing problems for them.
- In this app, volunteers register families and distribute rations.

## 2. Tech and folders
<!-- Which tools? Which folder holds what? -->
- Next.js (App Router) with TypeScript. Tests with Vitest.
- `app/page.tsx` = home page. One folder per page: `app/families/`, `app/stock/`,
  `app/distribution/`, `app/monthly-report/`, each with its own `page.tsx`.
- New routes under `app/` (such as `app/login/page.tsx`) are allowed because they sit inside `app/` rather than creating a new    top-level folder, even when earlier rules only listed the initial four pages.
- `lib/ration-desk.ts` = the rules only. No React, no storage, no UI code, and no database or auth code.
- `lib/` = shared logic (new modules such as `lib/db.ts` and `lib/auth.ts` are structurally allowed inside `lib/`, provided database and auth code stays out of `lib/ration-desk.ts`).
- `tests/` = all tests (`tests/01-families.test.ts` and one test file per feature).
- `specs/<NN>-<feature>/` = `spec.md`, `plan.md`, `tasks.md` (e.g. `specs/01-families/`; `specs/01-feature/` is a placeholder name, and one folder per feature keeps `spec.md`, `plan.md`, and `tasks.md` together per feature).
- Treat additions like Neon database and login as spec-driven features (for example `specs/05-database-login/`, or split into `specs/05-database/` and `specs/06-login-roles/`) with their own `spec.md`, `plan.md`, and `tasks.md` before writing code.
- Tech stack changes (such as adding Neon and login) require explicit approval before adding new packages or introducing environment variables like `DATABASE_URL`.
- Do not create new top-level folders. Ask first if you think one is needed (matching the rule not to change the folder structure). 


## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
<!-- The order AI must follow. Example: read the spec first, one task at a time, stop after each task. -->
- Read the feature’s spec, plan, and tasks first.
- Do not write any app code until these three files are complete.
- Do one task at a time, and stop after each task so I can check it.
- Do not change the folder structure or tech stack.
- Do not delete any files; if a file needs to be deleted, ask my permission first.
- If a rule is missing or unclear, ask me. Do not guess..

## 5. Code rules
<!-- Example: keep business rules in lib/ only. Small functions. Simple names. -->
- Small functions with clear names. No new libraries without asking.
- Write simple and clean code.
- Write optimized and reusable code.

## 6. Testing rules
<!-- Example: every rule in the spec has a test. Never delete or skip a test to make it pass. -->

- Write a test for every rule as well.
- Include each rule's name/ID with its test, for example, R1.
- Do not skip any test.
- Do not delete any test either.

## 7. Git rules
<!-- Example: one branch per feature. Never push straight to main. Commit message style. -->
- Never commit to main. Commit after every
  task.
- Create a separate branch for each feature.

## 8. Safety and data
<!-- Example: made-up data only. Never show a full CNIC. Ask before installing a package or deleting a file. -->
- Never show a full CNIC on screen.
- Use only made-up names, CNICs and phone numbers.

## 9. A task is done when
<!-- Your checklist. Example: tests pass, build passes, tasks.md ticked. -->
- npm test and npm run build pass, and the task
is ticked.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.
- Feature 02 additions (approved): `PACKAGES` (data: `small` and `large` requirement records), `getStockStatus(quantity: number)` returns the badge text `Out of stock` / `Low stock` / `In stock`, and `checkPackage(familySize: number, stock: Record<Item, number>)` returns `{ ok: true, package, required, available, enough, shortItems, message }` without changing stock.
- Feature 03 additions (approved): `DistributionRecord` type `{ slip: number; date: string; cnic: string /* masked */; headName: string; familySize: number; packageSize: PackageSize; items: Record<Item, number> }` (successful distributions only). `RationDesk` gets `getDistributionHistory(): DistributionRecord[]` returning successful distribution records for display (masked CNIC, never full; refused attempts never included). Existing `distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>` name/input/output stays unchanged.
- Feature 04 addition (needs your approval before code): `buildMonthlyReportCsv(report: MonthlyReport, month: string, notServedRows: { name: string; cnicMasked: string; area: string; members: number; packageSize: PackageSize }[]): string` returns CSV text for `ration-report-YYYY-MM.csv` with labeled sections/rows for Summary, By Area, Item Usage, and Eligible Not Served. Pure/read-only helper in `lib/ration-desk.ts` (no UI/storage/DB). Existing `getMonthlyReport(month: string): MonthlyReport` name/input/output stays unchanged.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
