# Plan: Monthly report

- Spec: specs/04-report/spec.md

## 1. Approach
Build `getMonthlyReport` inside `lib/ration-desk.ts` from the ration records that Feature 3 already saves. Put the CSV text in a small separate module because it is presentation, not a business rule. Write every test first and watch them fail with "Not built yet", then build the report and the CSV, then the page with a real download.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `specs/04-report/spec.md` | new | WHAT and WHY for R22 to R27 |
| `specs/04-report/plan.md` | new | HOW: files, data, functions, tests |
| `specs/04-report/tasks.md` | new | Small steps in order |
| `lib/ration-desk.ts` | changed | `getMonthlyReport`; monthly totals from the ration records |
| `app/report/csv.ts` | new | CSV text and file name for the download |
| `tests/04-report.test.ts` | new | one test for every report criterion, including the CSV |
| `app/report/page.tsx` | new | the Report screen and the Download CSV button |
| `app/layout.tsx` | changed | add a Report link |
| `app/page.tsx` | changed | add a Report card |
| `app/globals.css` | changed | styles for the report summary |

## 3. Data
No new saved keys. The report reads the ration records already saved:

```
rations: [
  { cnic, date: "2026-12-14", month: "2026-12", slip: "RD-0001",
    package: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
    area: "Orangi" }
]
```

- `month` is the key for every total. A record belongs to exactly one month.
- `byArea` is built from `AREAS`, so every area is present with 0 first.
- `stockUsed` is built from `ITEMS`, so every item is present with 0 first.
- `notServed` comes from `registrationOrder`, filtered to eligible families with no record in that month.
- If an older record has no `area`, the report uses the family's area when the family is still known. Otherwise that ration still counts in the total but not in an area count.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `getMonthlyReport(month)` | `YYYY-MM` | `{ familiesServed, byArea, stockUsed, notServed }` | R22 to R25, R27 |
| `buildCsv(report, month)` | a report and a month | the CSV text | R26 |
| `reportFileName(month)` | a month | `ration-report-YYYY-MM.csv` | R26-b |

- `getMonthlyReport` checks the month shape first and returns an empty report for a bad month; it never throws.
- It returns fresh objects, so a page cannot change the desk by editing the report.
- `buildCsv` writes four parts with a blank line between them: summary, by area, item used, not served. It masks each CNIC with `maskCnic`.
- The page builds a `Blob`, makes a temporary link, clicks it and revokes the URL.

## 5. Screens
- `/report`: a month box (defaults to the current month) and a Download CSV button.
- Below it: a summary card with "Families served", a table for the five areas, a table for the five items used, and the eligible not-served list with masked CNICs.
- A bad or empty month shows a clear message above the tables; the tables still show every area and item with 0.
- The menu adds a Report link; the home page adds a Report card.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R22-a: two rations in a month are counted | R22-a | tests/04-report.test.ts |
| R22-b: another month is not counted | R22-b | tests/04-report.test.ts |
| R22-c: an empty month is 0 | R22-c | tests/04-report.test.ts |
| R23-a: every area is present | R23-a | tests/04-report.test.ts |
| R23-b: rations are counted per area | R23-b | tests/04-report.test.ts |
| R24-a: Small plus Large adds up | R24-a | tests/04-report.test.ts |
| R24-b: only the chosen month's packages count | R24-b | tests/04-report.test.ts |
| R24-c: an empty month uses 0 of every item | R24-c | tests/04-report.test.ts |
| R25-a: eligible families not served are listed in order | R25-a | tests/04-report.test.ts |
| R25-b: a served family is not listed | R25-b | tests/04-report.test.ts |
| R25-c: review and not-eligible families are never listed | R25-c | tests/04-report.test.ts |
| R25-d: served last month still appears this month | R25-d | tests/04-report.test.ts |
| R25-e: an empty month lists every eligible family | R25-e | tests/04-report.test.ts |
| R26-a: the CSV has the four parts in order | R26-a | tests/04-report.test.ts |
| R26-b: the file name uses the month | R26-b | tests/04-report.test.ts |
| R26-c: the CSV masks the CNIC | R26-c | tests/04-report.test.ts |
| R27-a: a bad month returns an empty report | R27-a | tests/04-report.test.ts |

## 7. Risks
- Counting records instead of families could double-count if a bug ever allowed two rations. The once-a-month rule prevents it, but the count is still per ration record, which is what the slip register says.
- Building `byArea` from the records alone would hide an area with 0. Start from `AREAS`.
- Building `stockUsed` from the records alone would hide an unused item. Start from `ITEMS`.
- Using `Object.keys(rations)` or a date object could bring in time zones. Filter on the stored `month` string.
- A bad month must not throw; the page and hidden tests call it with odd strings.
- A CSV cell with a comma would break the columns. Area and item names have no commas; keep it that way and do not add free text.
- The not-served list must be masked in both the page and the CSV, because R9 forbids showing the full CNIC.
- A browser may block the download if the link is not added to the document. Add it, click it, remove it, and revoke the URL.
- The page must not depend on `new Date()` during the first render, or the server and browser HTML differ. Set the current month inside an effect.
