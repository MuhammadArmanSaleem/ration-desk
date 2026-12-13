# Tasks: Distribution day

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R16 to R23): Write the tests for every distribution criterion | Files: tests/03-distribution.test.ts | Done when: every criterion has a test named with its ID, and every new test fails with "Not built yet".
- [x] 2 (R13, R23): Build the internal package helper and the date check | Files: lib/ration-desk.ts | Done when: the package and broken-date tests pass, and the other distribution tests still fail with "Not built yet".
- [x] 3 (R16, R17, R18): Build the registration, eligibility and once-a-month checks in the agreed order | Files: lib/ration-desk.ts | Done when: every R16, R17 and R18 test passes.
- [x] 4 (R19, R20): Build the whole-package stock check, the stock reduction and the ration record | Files: lib/ration-desk.ts | Done when: every R19, R20 and R22 test passes.
- [x] 5 (R21): Build the slip number and make sure a refusal uses none | Files: lib/ration-desk.ts | Done when: every R21 test passes and the whole distribution test file is green.
- [x] 6 (R13, R16 to R23): Build the Distribution page, the slip box and the menu link | Files: app/distribute/page.tsx, app/layout.tsx, app/page.tsx, app/globals.css | Done when: giving ration and seeing the slip work by hand with made-up data, a refusal shows no slip, and the data stays after refresh.
- [x] 7 (R9, R16 to R21): Replace the CNIC box with a searchable family list and a Give ration button per eligible family | Files: app/distribute/page.tsx, app/globals.css | Done when: a family is found by name or masked CNIC, ration is given in one click, the full CNIC never appears, and a served family shows "Got this month".
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green and every older test is still green.
