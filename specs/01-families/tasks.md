# Tasks: Families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R1 to R10): Write the tests for every families criterion | Files: tests/01-families.test.ts | Done when: every criterion has a test named with its ID, and every new test fails with "Not built yet".
- [ ] 2 (R9, R10): Build `maskCnic`, the desk state, `getFamily` and `getData` | Files: lib/ration-desk.ts | Done when: the masking tests and the empty-desk tests pass, and the registration tests still fail with "Not built yet".
- [ ] 3 (R1 to R8, R10): Build `registerFamily`: the field checks, the duplicate check and the status rule | Files: lib/ration-desk.ts | Done when: every test in tests/01-families.test.ts passes.
- [ ] 4 (R1 to R10): Build the Families page, the menu and localStorage | Files: app/families/page.tsx, app/useDesk.ts, app/layout.tsx, app/page.tsx, app/globals.css | Done when: registering and listing work by hand with made-up data, the full CNIC is never shown, and the data stays after refresh.
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green and every older test is still green.
