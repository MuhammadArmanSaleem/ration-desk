# Tasks: Monthly report

- Plan: specs/04-report/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R22 to R27): Write the tests for every report criterion, including the CSV | Files: tests/04-report.test.ts | Done when: every criterion has a test named with its ID, and every new test fails with "Not built yet".
- [ ] 2 (R22, R23, R24): Build the month check and the totals: families served, by area and stock used | Files: lib/ration-desk.ts | Done when: every R22, R23, R24 and R27 test passes.
- [ ] 3 (R25): Build the eligible not-served list in registration order | Files: lib/ration-desk.ts | Done when: every R25 test passes and the whole report rules are green.
- [ ] 4 (R26): Build the CSV text, its four parts and the masked CNICs | Files: app/report/csv.ts | Done when: every R26 test passes.
- [ ] 5 (R22 to R26): Build the Report page, the download button and the menu link | Files: app/report/page.tsx, app/layout.tsx, app/page.tsx, app/globals.css | Done when: the report shows the right numbers by hand, the CSV downloads with the right file name, and the data stays after refresh.
- [ ] Last: run `npm test` and `npm run build` and check both exit codes, set the spec status to Done | Done when: both exit with 0 and every older test is still green.
