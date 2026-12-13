# Spec: A real database

- Feature: 05 A real database (Level 2)
- Status: In progress

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
The desk's data lives in one shared Postgres database instead of one browser. A family registered on the office laptop is there on the volunteer's phone, and the stock and slip numbers are the same on both. Clearing the browser or opening a different device changes nothing, because the browser is no longer the place where the desk is kept.

The business rules do not move. The same checks still decide who gets ration, how stock goes down and what the month's report says. The database only remembers the result of those rules.

## 2. User stories
- As a volunteer, I want the families and stock to be the same on every device, so that two people can work at the desk without copying a file.
- As a volunteer, I want my work saved on the server, so that clearing the browser or losing a laptop does not lose the register.
- As a supervisor, I want the next slip number to survive a refresh, so that two families never get the same slip.
- As the lead, I want the rules to stay testable without a database, so that the automated tests still run on every pull request.
- As a volunteer, I want a plain message when the shared desk cannot be reached, so that I know my work is not saved yet.

## 3. Rules
- D1: Families, stock, rations and the last slip number are saved in separate database tables. The desk is never stored as one large text field.
- D2: The SQL that creates the tables is kept in the repository and can be run again safely.
- D3: Every business rule stays in `lib/ration-desk.ts`. Database code lives in its own file and runs only on the server. A page never imports it.
- D4: Loading the saved desk gives the same shape that `getData()` already gives, so `createRationDesk(saved)` continues from it unchanged.
- D5: A save replaces the saved desk in one transaction. A failed save leaves the previous desk whole; a half-saved desk is impossible.
- D6: The existing tests and the hidden tests pass without a database. CI has no database connection.
- D7: `npm run build` passes without a database connection. Connecting happens only when a request needs data, never while the app is being built.
- D8: After the browser's data is cleared, or on a second device, the same families, stock, rations and next slip number appear.
- D9: When the database cannot be reached, the screen shows a short plain message. It never shows a connection string, password or stack trace.
- D10: The full CNIC still never appears on screen. Only the app's own server may receive it, so that the rules can check and save it.

## 4. Acceptance criteria
- D1-a: Given a registered family, when the database is read, then the family is a row in the families table with its own columns, not part of one text value.
- D1-b: Given stock and a successful ration, when the database is read, then stock is in the stock table and the ration is in the rations table with its package columns.
- D1-c: Given a successful ration, when the database is read, then the last slip number is stored in the database and is not lost on refresh.
- D2-a: Given an empty database, when the schema SQL is run, then every table, check and starting row is created.
- D2-b: Given the schema SQL has already been run, when it is run again, then it finishes without an error and without erasing data.
- D3-a: Given the rules file, when it is read, then it contains no database import, connection or query.
- D3-b: Given the database file, when it is read, then it is imported only by server code, never by a page that starts with `"use client"`.
- D4-a: Given a saved desk, when it is loaded and given to `createRationDesk`, then the families, registration order, stock, rations and slip counter are the same as before the save.
- D5-a: Given a save with several families, stock and rations, when the save succeeds, then every part is stored.
- D5-b: Given a save that fails partway, when the desk is loaded again, then it is either the old desk or the new desk, never a mixture.
- D6-a: Given no database connection, when `npm test` runs, then every test passes.
- D7-a: Given no database connection, when `npm run build` runs, then it exits 0.
- D8-a: Given a family registered in one browser, when a second browser opens the families page, then the family is listed.
- D8-b: Given data saved on the server, when the first browser's data is cleared and the page is reloaded, then the data is still there.
- D8-c: Given a ration was given, when another device opens the distribution page, then the family is marked as already served this month.
- D9-a: Given the database cannot be reached, when a page asks for data, then the page shows a short plain message and no secret.
- D10-a: Given the families and distribution pages, when they are viewed, then every CNIC is masked and no full CNIC appears on screen.

## 5. Edge cases
- An empty database loads as an empty desk with zero stock, no rations and the next slip RD-0001.
- A request body that is not the desk shape is cleaned by the existing rules loader and never saves a malformed row.
- The free database sleeps after a few minutes. The first request after that is slower; this is not an error and needs no special screen.
- Two people saving at the same moment: the last complete save wins. The desk is one shared register, so there is no merge screen in this level.
- If a family is registered but the page is refreshed before the save finishes, the screen waits for the save and then reloads the saved desk.
- The schema is run against the production branch, not a temporary branch, because the live app reads the production branch.

## 6. Not included
- Login and roles (Level 3).
- Live updates when another device saves while a page is open.
- Merging two different edits to the same family.
- Moving old browser data into the database automatically.
- Any paid database plan.

## 7. Change log
- v1 (2026-12-14): first version.
