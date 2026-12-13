# Tasks: A real database

- Plan: specs/05-database/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (D1, D2): Write the database schema with four tables, checks and starting rows | Files: db/schema.sql | Done when: the SQL runs twice on the Neon production branch without an error and the tables exist.
- [ ] 2 (D3, D4, D5): Build the server-only load and save, connecting inside the functions | Files: lib/db.ts | Done when: a full desk saves and loads again with the same families, order, stock, rations and slip counter.
- [ ] 3 (D3, D9, D10): Build the desk API with clean input, no caching and plain errors | Files: app/api/desk/route.ts | Done when: GET returns the desk, POST saves it, a bad body gets a 400 and a missing database gets a short 503.
- [ ] 4 (D8): Load and save the desk from the API instead of the browser | Files: app/useDesk.ts, app/families/page.tsx, app/stock/page.tsx, app/distribute/page.tsx, app/report/page.tsx, app/globals.css | Done when: a family registered in one browser appears in a second browser, and clearing browser data does not remove it.
- [ ] 5 (D6, D7): Check the whole suite and the build with no database connection | Files: none | Done when: `npm test` and `npm run build` both exit 0 with `DATABASE_URL` unset.
- [ ] Last: run the schema, start the app and prove the database end to end; set the spec status to Done | Done when: the API and two browsers show the same saved desk and the tables hold separate rows.
