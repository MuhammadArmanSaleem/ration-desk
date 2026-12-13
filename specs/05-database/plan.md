# Plan: A real database

- Spec: specs/05-database/spec.md

## 1. Approach
Keep `lib/ration-desk.ts` exactly as it is. Put the database in two new server-only pieces: `lib/db.ts` loads and saves the same `DeskData` shape that `getData()` already returns, and `app/api/desk/route.ts` exposes that shape to the pages. Change `app/useDesk.ts` so it loads from and saves to the API instead of `localStorage`. Every rule still runs in `lib/ration-desk.ts`; the database only stores the result.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `specs/05-database/spec.md` | new | WHAT and WHY for Level 2 |
| `specs/05-database/plan.md` | new | HOW: schema, data flow, API, tests |
| `specs/05-database/tasks.md` | new | Small steps in order |
| `db/schema.sql` | new | Tables, checks, indexes and starting rows |
| `lib/db.ts` | new | Server-only load and save for the desk |
| `app/api/desk/route.ts` | new | GET the desk, POST a clean desk |
| `app/useDesk.ts` | changed | Load from and save to the API |
| `app/families/page.tsx` | changed | Show a shared-desk error if loading fails |
| `app/stock/page.tsx` | changed | Show a shared-desk error if loading fails |
| `app/distribute/page.tsx` | changed | Show a shared-desk error if loading fails |
| `app/report/page.tsx` | changed | Show a shared-desk error if loading fails |
| `app/globals.css` | changed | A small style for the shared-desk notice |
| `.env.example` | changed | Explain that `DATABASE_URL` comes from Neon |
| `neon.ts` | new | Neon project policy created by `neon init` |
| `package.json`, `package-lock.json` | changed | `@neondatabase/serverless` and Neon tooling |

## 3. Database
Four tables, not one text field:

```sql
families(cnic, name, phone, area, members, income, status, sort_order)
stock(item, quantity)
rations(slip, cnic, date, month, area, flour, rice, sugar, oil, daal)
slip_counter(only_row, value)
```

- `families.sort_order` keeps the registration order, so the not-served list and the page order stay correct.
- `stock` always has exactly five rows, one per item, starting at 0.
- `rations` stores the package as five columns, so a report can add them in SQL or in the rules.
- `slip_counter` has one row. The rules still own the next number; the table only remembers the last one.
- Checks on members, income, status, area, item names and quantities keep bad rows out even if a future caller forgets a rule.
- `db/schema.sql` uses `CREATE TABLE IF NOT EXISTS` and `ON CONFLICT DO NOTHING`, so it is safe to run twice.

## 4. Data flow
1. The browser opens a page and `useDesk` calls `GET /api/desk`.
2. The route calls `loadDeskData()` in `lib/db.ts`.
3. `lib/db.ts` connects inside the function, reads the four tables and returns the same shape as `getData()`.
4. `useDesk` gives that shape to `createRationDesk(saved)`.
5. A page action calls a rule method on the desk, then calls `save()`.
6. `save()` sends the whole desk to `POST /api/desk`.
7. The route passes the body through `createRationDesk(body).getData()`, which cleans it with the existing loader.
8. `lib/db.ts` replaces all four tables in one transaction.
9. The page keeps working with the in-memory desk; the next load reads the saved rows.

## 5. Connection
- `DATABASE_URL` comes from `.env.local` on a laptop and from Vercel's Environment Variables in production. It is never committed.
- Use `@neondatabase/serverless` with its HTTP transport. The app's route handlers are short-lived requests, which is what this driver is built for, and the assignment names it.
- Read `process.env.DATABASE_URL` inside `loadDeskData()` and `saveDeskData()`, never at the top of the file. CI has no `DATABASE_URL`, so a top-level connection would break `npm run build`.
- Use the pooled `DATABASE_URL` for the app. The unpooled `DATABASE_URL_UNPOOLED` is only for running `db/schema.sql`.
- Do not import `lib/db.ts` from any file that starts with `"use client"`.

## 6. API
| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/api/desk` | none | `{ data }` in the `getData()` shape |
| POST | `/api/desk` | the whole desk | `{ data }` after cleaning and saving |

- Both handlers set `Cache-Control: no-store`, because the desk changes.
- `export const dynamic = "force-dynamic"` stops the build from trying to prerender a database read.
- A missing or bad body returns a 400 with "The desk data is missing." and saves nothing.
- A database failure returns a 503 with "The shared desk could not be reached. Try again in a moment." It never returns the driver's message, because that can contain the connection string.

## 7. Screens
- No new screens. The four existing screens keep their layout.
- `useDesk` returns an extra `error` value. If loading or saving fails, each page shows one short line: "The shared desk could not be reached. Your last change may not be saved."
- While loading, the pages keep their current "Loading…" line.
- The full CNIC is still never rendered; pages continue to use `maskCnic`.

## 8. Test plan
| Check | Covers | How |
|---|---|---|
| Existing suite | D3, D6 | `npm test` with no `DATABASE_URL` |
| Build without a database | D7 | `npm run build` with `DATABASE_URL` unset |
| Schema is repeatable | D2 | Run `db/schema.sql` twice against Neon |
| Save and load a full desk | D1, D4, D5 | Insert through the API, read the tables, call `GET` again |
| Second browser | D8 | Two separate Chrome profiles load the same desk |
| Browser data cleared | D8 | Clear storage in one profile and reload |
| Failure message | D9 | Call the API with an empty `DATABASE_URL`, check the short message |
| Masked CNIC | D10 | Read the page text and confirm the full CNIC is absent |

## 9. Risks
- A top-level `neon()` call breaks the build in CI. Keep the connection inside the two functions.
- Vercel's build must not run the schema. Run it once from the laptop against the production branch.
- A save that deletes first and inserts second must be one transaction, or a failure leaves an empty desk.
- The last save wins if two devices write at the same moment. That is acceptable for one desk; the spec says so.
- A quoted `DATABASE_URL` in `.env.local` is fine for Next.js, but a hand-written Node script must strip the quotes before passing it to the driver.
- The free database sleeps. A slow first request is normal; do not turn it into an error.
- Returning `data` from POST is useful for a later refresh, but the page must not replace its in-memory desk mid-action.
- Empty tables must load as a valid empty desk, not as an error.
