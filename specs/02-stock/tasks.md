# Tasks: Stock

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R11 to R15): Write the tests for every stock criterion | Files: tests/02-stock.test.ts | Done when: every stock criterion has a test named with its ID, and every new test fails with "Not built yet".
- [x] 2 (R11, R15): Build `getStock` and the stock part of the desk state | Files: lib/ration-desk.ts | Done when: the R11 and R15 tests pass, and the add and low-stock tests still fail with "Not built yet".
- [x] 3 (R12, R15): Build `addStock`: the item check, the quantity check and the refused-add rule | Files: lib/ration-desk.ts | Done when: every R12 and R15 test passes.
- [x] 4 (R14): Build `getLowStockItems` from the Large package levels | Files: lib/ration-desk.ts | Done when: every R14 test passes and the whole stock test file is green.
- [x] 5 (R11 to R15): Build the Stock page and add it to the menu and home page | Files: app/stock/page.tsx, app/layout.tsx, app/page.tsx, app/globals.css | Done when: adding stock and seeing the low warning work by hand with made-up data, and the data stays after refresh.
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green and every older test is still green.
