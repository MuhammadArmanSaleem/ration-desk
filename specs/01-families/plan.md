# Plan: Families

- Spec: specs/01-families/spec.md

## 1. Approach
Keep every rule in `lib/ration-desk.ts` and keep the page free of business rules. Build the spec's rules into `registerFamily`, `getFamily` and `maskCnic`, then save the whole desk in the browser from the page. Write all tests first and watch them fail with "Not built yet", then build the functions until every test is green.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `specs/01-families/spec.md` | new | WHAT and WHY for R1 to R10 |
| `specs/01-families/plan.md` | new | HOW: files, data, functions, tests |
| `specs/01-families/tasks.md` | new | Small steps in order |
| `lib/ration-desk.ts` | changed | `maskCnic`, `createRationDesk`, `registerFamily`, `getFamily`, `getData`; other methods stay "Not built yet" until their feature |
| `tests/01-families.test.ts` | new | one test for every acceptance criterion |
| `app/useDesk.ts` | new | load from and save to localStorage, one desk per browser |
| `app/families/page.tsx` | new | the Families screen |
| `app/layout.tsx` | changed | small menu for the pages |
| `app/page.tsx` | changed | home page with links |
| `app/globals.css` | changed | simple styles for forms, tables, errors and status badges |

## 3. Data
The desk keeps its own data in memory. `getData()` returns a copy that the page saves as JSON in localStorage under `ration-desk-data`.

```
{
  families: [
    {
      name: "Rashid Ali",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 5,
      income: 40000,
      status: "eligible"
    }
  ],
  registrationOrder: ["42101-1234567-1"],
  stock: { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 },
  rations: [],
  slipCounter: 0
}
```

- `families` is stored by CNIC, so a duplicate is easy to refuse.
- `registrationOrder` keeps the order families were registered; Feature 4 needs it.
- `stock`, `rations` and `slipCounter` are created now and filled by Features 2 and 3.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `maskCnic(cnic)` | CNIC string | masked CNIC string | R9 |
| `createRationDesk(saved?)` | saved data or nothing | a desk with its own data | R7, R10 |
| `registerFamily(input)` | name, cnic, phone, area, members, income | `{ ok: true, status }` or `{ ok: false, error }` | R1 to R8, R10 |
| `getFamily(cnic)` | CNIC string | the family, or `undefined` | R9 (the page masks the CNIC it shows) |
| `getData()` | none | a copy of all data, ready to save | R10 |

## 5. Screens
- `/families`: a form with name, CNIC, phone, area list, members and monthly income, plus a Register button. After registering, the page shows the status or a clear error. Below the form is a table of families: name, masked CNIC, area, members and status.
- `/`: a home page with a link to Families and a short line saying data stays in this browser.
- The menu appears on every page. Only Home and Families are linked in this feature; the other links are added when their pages exist.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a: a valid family is accepted | R1-a | tests/01-families.test.ts |
| R1-b: an empty name is refused | R1-b | tests/01-families.test.ts |
| R1-c: a name of spaces is refused | R1-c | tests/01-families.test.ts |
| R2-a: a valid CNIC is accepted | R2-a | tests/01-families.test.ts |
| R2-b: a 4-digit first part is refused | R2-b | tests/01-families.test.ts |
| R2-c: a 6-digit middle part is refused | R2-c | tests/01-families.test.ts |
| R2-d: a 2-digit last part is refused | R2-d | tests/01-families.test.ts |
| R2-e: a CNIC with spaces is refused | R2-e | tests/01-families.test.ts |
| R2-f: a CNIC with a letter is refused | R2-f | tests/01-families.test.ts |
| R3-a: a valid phone is accepted | R3-a | tests/01-families.test.ts |
| R3-b: a 10-digit phone is refused | R3-b | tests/01-families.test.ts |
| R3-c: a phone not starting with 03 is refused | R3-c | tests/01-families.test.ts |
| R3-d: a phone with a dash is refused | R3-d | tests/01-families.test.ts |
| R3-e: a 12-digit phone is refused | R3-e | tests/01-families.test.ts |
| R4-a: each of the five areas is accepted | R4-a | tests/01-families.test.ts |
| R4-b: an unknown area is refused | R4-b | tests/01-families.test.ts |
| R5-a: 1 member is accepted | R5-a | tests/01-families.test.ts |
| R5-b: 20 members is accepted | R5-b | tests/01-families.test.ts |
| R5-c: 0 members is refused | R5-c | tests/01-families.test.ts |
| R5-d: 21 members is refused | R5-d | tests/01-families.test.ts |
| R5-e: 2.5 members is refused | R5-e | tests/01-families.test.ts |
| R6-a: income 0 is accepted | R6-a | tests/01-families.test.ts |
| R6-b: income 40000 is accepted | R6-b | tests/01-families.test.ts |
| R6-c: income -1 is refused | R6-c | tests/01-families.test.ts |
| R6-d: income 40000.50 is refused | R6-d | tests/01-families.test.ts |
| R7-a: a duplicate CNIC is refused and the first family stays | R7-a | tests/01-families.test.ts |
| R8-a: exactly 8000 per person is eligible | R8-a | tests/01-families.test.ts |
| R8-b: exactly 8000 with 1 member is eligible | R8-b | tests/01-families.test.ts |
| R8-c: 8001 per person is review | R8-c | tests/01-families.test.ts |
| R8-d: exactly 12000 per person is review | R8-d | tests/01-families.test.ts |
| R8-e: 12001 per person is not eligible | R8-e | tests/01-families.test.ts |
| R8-f: 13333.33 per person is not eligible | R8-f | tests/01-families.test.ts |
| R9-a: a CNIC is masked | R9-a | tests/01-families.test.ts |
| R9-b: another CNIC is masked | R9-b | tests/01-families.test.ts |
| R9-c: a masked CNIC never contains the middle digits | R9-c | tests/01-families.test.ts |
| R10-a: an invalid phone returns a clear error and saves nothing | R10-a | tests/01-families.test.ts |
| R10-b: an invalid CNIC returns a clear error and saves nothing | R10-b | tests/01-families.test.ts |
| R10-c: a failed attempt does not reserve the CNIC | R10-c | tests/01-families.test.ts |

## 7. Risks
- Boundary mistakes at exactly 8000 and 12000. Compare with `income <= 8000 * members` and `income <= 12000 * members` instead of dividing with floating point.
- A duplicate could overwrite the first family. Check the CNIC in the map before saving anything.
- A failed registration could leave part of the family saved. Validate every field before touching the map.
- Strict CNIC and phone rules may surprise a volunteer. The error message must show the exact shape to type.
- localStorage can be empty, broken or unavailable. Read it inside `useEffect`, catch JSON errors, and start with an empty desk.
- The list must never show the full CNIC. Render only `maskCnic(family.cnic)`.
