# Plan: Distribution day

- Spec: specs/03-distribution/spec.md

## 1. Approach
Build `distribute` inside `lib/ration-desk.ts` on the desk state that Features 1 and 2 already save. Check the four refusals in the agreed order and return before touching anything. Build the package from an internal helper, check the whole package, take the stock, write the ration record and use the next slip number. Write all tests first and watch them fail with "Not built yet", then build the checks until every test is green, then add the page.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `specs/03-distribution/spec.md` | new | WHAT and WHY for R13 and R16 to R23 |
| `specs/03-distribution/plan.md` | new | HOW: files, data, functions, tests |
| `specs/03-distribution/tasks.md` | new | Small steps in order |
| `lib/ration-desk.ts` | changed | internal package sizes and date check; `distribute` |
| `tests/03-distribution.test.ts` | new | one test for every distribution criterion |
| `app/distribute/page.tsx` | new | the Distribution page with the slip after a success |
| `app/layout.tsx` | changed | add a Distribution link |
| `app/page.tsx` | changed | add a Distribution card |
| `app/globals.css` | changed | styles for the slip box |

## 3. Data
The ration record already exists in the saved data. This feature fills it.

```
{
  families: [ { name, cnic, phone, area, members, income, status } ],
  registrationOrder: [ "42101-1111111-1" ],
  stock: { flour: 40, rice: 20, sugar: 8, oil: 8, daal: 8 },
  rations: [
    {
      cnic: "42101-1111111-1",
      date: "2026-12-14",
      month: "2026-12",
      slip: "RD-0001",
      package: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
      area: "Orangi"
    }
  ],
  slipCounter: 1
}
```

- `month` is the first 7 characters of the date, for example `2026-12`. It makes the once-a-month check simple and does not depend on time zones.
- `area` is copied from the family when the ration is given, so Feature 4 does not depend on the family still being there.
- `slipCounter` is the last used number. A saved desk with rations but no counter takes the highest slip number it can read.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `distribute(cnic, date)` | CNIC string and a date `YYYY-MM-DD` | `{ ok: true, slip, package }` or `{ ok: false, error }` | R13, R16 to R22 |
| `packageFor(members)` (internal) | member count | the Small or Large package | R13 |
| `isRealDate(date)` (internal) | date string | true only for a real date in `YYYY-MM-DD` | R23-a |

- The checks run in this order and return at the first refusal: date shape, not registered, not eligible, already got this month, not enough stock.
- The stock check compares every item with the package before changing any item.
- The ration record is written after the stock has been checked. A refusal writes nothing.
- The slip is `RD-` plus the next count padded to four digits. The count starts at 1 for a new desk.
- The page calls `distribute`, shows the refusal or the package and slip, then saves.

## 5. Screens
- `/distribute`: a date box (filled with today as `YYYY-MM-DD`), a search box ("Name, area or CNIC digits"), and a table of registered families.
- The table shows name, masked CNIC, area, members and status. An eligible family has a Give ration button; a review or not-eligible family shows its status instead.
- A family already served in the chosen month shows "Got this month" and has no button.
- Choosing a family calls `distribute` with that family's full CNIC from the desk data, so the volunteer never types or sees it.
- After a success the page shows a slip box: slip number, family name, date, and the five package quantities. It stays on screen so the volunteer can read it out.
- After a refusal the page shows the message in the error style, and no slip box.
- The page also shows the last five rations from the saved records: slip, masked CNIC and date.
- The menu adds a Distribution link; the home page adds a Distribution card.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| Page check: find a family by name and give ration without typing the CNIC | R9-d, R9-e | headless browser check (manual) |
| Test name | Checks criterion | Test file |
|---|---|---|
| R16-a: an eligible family gets ration | R16-a | tests/03-distribution.test.ts |
| R16-b: a review family is refused and nothing changes | R16-b | tests/03-distribution.test.ts |
| R16-c: a not-eligible family is refused and nothing changes | R16-c | tests/03-distribution.test.ts |
| R17-a: an unregistered CNIC is refused | R17-a | tests/03-distribution.test.ts |
| R17-b: an unregistered CNIC is refused before the stock check | R17-b | tests/03-distribution.test.ts |
| R18-a: the first ration in a month is accepted | R18-a | tests/03-distribution.test.ts |
| R18-b: a second ration in the same month is refused | R18-b | tests/03-distribution.test.ts |
| R18-c: 31 December and 1 January are different months | R18-c | tests/03-distribution.test.ts |
| R18-d: the first day and the last day of a month are the same month | R18-d | tests/03-distribution.test.ts |
| R18-e: another family is not blocked | R18-e | tests/03-distribution.test.ts |
| R19-a: a 1-member family gets Small | R19-a | tests/03-distribution.test.ts |
| R19-b: a 5-member family gets Large | R19-b | tests/03-distribution.test.ts |
| R19-c: exactly 4 members gets Small | R19-c | tests/03-distribution.test.ts |
| R19-d: exactly 5 members gets Large | R19-d | tests/03-distribution.test.ts |
| R19-e: one short item refuses the whole ration | R19-e | tests/03-distribution.test.ts |
| R19-f: exactly one package is enough | R19-f | tests/03-distribution.test.ts |
| R20-a: stock goes down by the package | R20-a | tests/03-distribution.test.ts |
| R20-b: two rations take two packages | R20-b | tests/03-distribution.test.ts |
| R21-a: the first slip is RD-0001 | R21-a | tests/03-distribution.test.ts |
| R21-b: the next slip is RD-0002 | R21-b | tests/03-distribution.test.ts |
| R21-c: a refusal uses no slip number | R21-c | tests/03-distribution.test.ts |
| R21-d: the slip count survives save and load | R21-d | tests/03-distribution.test.ts |
| R21-e: the slip count does not reset in a new month | R21-e | tests/03-distribution.test.ts |
| R22-a: a success writes one ration record | R22-a | tests/03-distribution.test.ts |
| R22-b: refusals write no record | R22-b | tests/03-distribution.test.ts |
| R23-a: a broken date is refused | R23-a | tests/03-distribution.test.ts |

## 7. Risks
- Checking stock before eligibility would show "not enough stock" to a family that should be refused anyway. Follow the agreed order.
- Taking stock item by item could leave half a package when a later item is short. Check all five first, then take all five.
- A slip could be used by a refusal, or reset each month. Only a success may increase the counter, and the counter never resets.
- `date.slice(0, 7)` is safe only after the date shape is checked.
- Time zones must not change the month. Store the date string as typed and derive the month from the string, never from a `Date` in local time.
- A copied stock or package object could let the page change the desk. Return copies.
- Saving the desk in the page must happen after `distribute` returns, including after a refusal, because the refusal changes nothing and saving is harmless.
- The page must not show a slip after a refusal. Keep the last slip only on success.
- The family table could leak a full CNIC into the page source or a search hint. Render only `maskCnic(family.cnic)`, and never put the full CNIC in a title, placeholder or visible text.
- Search must match name, area, masked CNIC and plain CNIC digits, because a volunteer may type any of them.
- A family served in the chosen month must not show a button, or the volunteer will try again and get a refusal.
