# AGENTS.md: rules for AI in this project

## 1. About the project
- A web app for a welfare desk in Karachi. Volunteers register families, add stock and give monthly ration; a supervisor checks difficult cases.
- It replaces a paper register and WhatsApp: no family gets ration twice, stock warns before it runs out, and the month's report is one click away.
- The users are volunteers with little computer training, so every screen must be simple and every message must be plain English.

## 2. Tech and folders
- Next.js (App Router) with TypeScript. Tests with Vitest. Use the existing setup; no new UI library or tooling without asking.
- `app/`: pages and screens only. A page never holds a business rule.
- `lib/ration-desk.ts`: all business rules, checks and calculations only. No React, no localStorage, no database, no page code.
- `tests/`: one test file per feature, e.g. `tests/01-families.test.ts`. Keep `tests/setup.test.ts` untouched.
- `specs/`: one folder per feature with `spec.md`, `plan.md` and `tasks.md`. Never edit `specs/_templates/`, `specs/_example-library-loans/` or `.github/`.
- Saving and loading data (localStorage) happens in the pages, using `getData()` and `createRationDesk(saved)`. The rules file knows nothing about storage.

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
- Read the feature's `spec.md`, `plan.md` and `tasks.md` before doing anything.
- Do not write tests, app code or rule code before the spec, plan and tasks for that feature are committed.
- Do one task at a time, then stop and tell me exactly how to check it.
- Before starting, say which files you will change. After finishing, list what changed and how I can check it.
- If a rule is missing or unclear, ask me. Never guess, invent a rule, or "fill the gap" on your own.
- When a rule changes, update `spec.md`, `plan.md` and `tasks.md` first, then the tests, then the code.
- If a command is unfamiliar, destructive, or you are unsure what it will do, stop and ask before running it.

## 5. Code rules
- All business rules live in `lib/ration-desk.ts`. Page code lives only in `app/`.
- Keep every exported name, input and output in `lib/ration-desk.ts` exactly as listed in section 10. Build the insides only.
- Small functions with clear names. No clever one-liners and no hidden side effects.
- Every action returns `{ ok: true, ... }` or `{ ok: false, error }`. Never throw for a normal refusal, and never render anything from `lib/`.
- Error messages are plain English sentences a volunteer can act on, e.g. "Amount must be more than 0".
- Keep user-facing text short and in the page that shows it. Do not scatter the same message across many files.
- Show a CNIC only through `maskCnic`. Never build or display a full CNIC string on screen.
- Change only the files the task needs. Do not rename, reformat or refactor code I did not ask about.
- Do not add a new library, file or tool without asking me first.

## 6. Testing rules
- Write the tests before the code. A new test must fail with "Not built yet" on its first run.
- Every acceptance criterion has its own test, named with its ID, e.g. `"R8-a: ..."`.
- Test the limits: exactly at, just below and just above each number.
- Test refusals too: check the error message and that nothing was saved or changed.
- Never delete a test, never add `.skip` or `.only`, and never change an expected value just to make a test pass.
- If a test is wrong, fix the spec first and explain it in the pull request.
- Run `npm test` after every task. Every old test must stay green.

## 7. Git rules
- Never commit or push to `main`. Every change reaches `main` through a pull request.
- One branch per feature (`feature/01-families`, `feature/02-stock`, ...) and one per change card (`change/1-...`, `change/2-...`).
- Start every branch from an up-to-date `main`: `git switch main`, `git pull`, then `git switch -c <branch>`.
- Commit after every finished task with a clear message, e.g. "Task 2: register checks for name, CNIC and phone".
- Keep the order visible in history: spec → plan and tasks → failing tests → code.
- Fill every part of the pull request template: rules covered, number of tests, what I checked by hand, what AI got wrong, a screenshot.

## 8. Safety and data
- Made-up names, CNICs, phone numbers and amounts only. This repository is public.
- No real person's data, ever. Never show a full CNIC on screen; show it masked, like `42101-*******-1`.
- No secrets on GitHub. Database and login settings live only in `.env.local` and in Vercel's environment variables.
- Free plans only. Never enter a credit card anywhere.
- Do not delete files or run destructive commands without asking me.
- After AI changes anything, check `git status` and `git diff`. Undo unasked changes with `git restore FILE`.

## 9. A task is done when
- `npm test` passes and no older test went red.
- `npm run build` passes.
- The task is ticked in `tasks.md` (`[ ]` changed to `[x]`).
- Where the task has a screen, I tried it by hand in the browser with made-up data.
- The work is committed and `spec.md`, `plan.md`, `tasks.md` and the code still agree.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a later change adds a new input, add it to `lib/ration-desk.ts` and to this list.

### Exported values
- `AREAS` — `"Naya Nazimabad" | "Orangi" | "Korangi" | "Lyari" | "Malir"`
- `ITEMS` — `"flour" | "rice" | "sugar" | "oil" | "daal"`
- `maskCnic(cnic: string): string`
- `createRationDesk(saved?: DeskData): RationDesk`

### Types
- `Area`, `Item`, `Status`
- `FamilyInput`, `Family`
- `Fail`, `Result<T>`
- `MonthlyReport`, `DeskData`, `RationDesk`

### `RationDesk` methods
- `registerFamily(input: FamilyInput): Result<{ status: Status }>`
- `getFamily(cnic: string): Family | undefined`
- `addStock(item: string, quantity: number): Result`
- `getStock(): Record<Item, number>`
- `getLowStockItems(): Item[]`
- `distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>`
- `getMonthlyReport(month: string): MonthlyReport`
- `getData(): DeskData`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
