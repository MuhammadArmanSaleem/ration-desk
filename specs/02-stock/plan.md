# Plan: Stock

- Spec: specs/02-stock/spec.md

## 1. Approach
Keep the stock rules inside `lib/ration-desk.ts` so the hidden tests and the page share one source of truth. Build `addStock`, `getStock` and `getLowStockItems` on the desk state that Feature 1 already saves. Add the package sizes as an internal helper so Feature 3 can use them without a new public name. Write every test first, watch them fail with "Not built yet", then build the three functions until the file is green.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `specs/02-stock/spec.md` | new | WHAT and WHY for R11 to R15 |
| `specs/02-stock/plan.md` | new | HOW: files, data, functions, tests |
| `specs/02-stock/tasks.md` | new | Small steps in order |
| `lib/ration-desk.ts` | changed | `addStock`, `getStock`, `getLowStockItems`; internal package sizes and low-stock levels |
| `tests/02-stock.test.ts` | new | one test for every stock criterion |
| `app/stock/page.tsx` | new | the Stock screen |
| `app/layout.tsx` | changed | add a Stock link |
| `app/page.tsx` | changed | add a Stock card |
| `app/globals.css` | changed | styles for the low-stock warning |

## 3. Data
No new saved keys. Stock already lives in the desk data created by Feature 1.

```
{
  stock: { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 },
  families: [ ... ],
  registrationOrder: [ ... ],
  rations: [ ... ],
  slipCounter: 0
}
```

- The five items come from `ITEMS`, in the fixed order flour, rice, sugar, oil, daal.
- Low-stock levels are a constant: flour 20, rice 10, sugar 4, oil 4, daal 4. An item is low when its quantity is strictly below its level.
- Package sizes are a constant used by Feature 3: Small (10, 5, 2, 2, 2) for 1 to 4 members, Large (20, 10, 4, 4, 4) for 5 or more.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `addStock(item, quantity)` | item name and a quantity | `{ ok: true }` or `{ ok: false, error }` | R12, R15 |
| `getStock()` | none | a copy of all five quantities | R11, R15 |
| `getLowStockItems()` | none | item names below one Large package, in fixed order | R14 |

- `getStock` returns a copy, so changing the returned object cannot change the desk.
- `addStock` checks the item and the quantity before changing anything, so a refused add changes nothing.
- `getLowStockItems` uses the same `ITEMS` order as `getStock`.
- An internal `packageFor(members)` returns the Small or Large package; Feature 3 uses it in `distribute`.

## 5. Screens
- `/stock`: a small form with an item list (the five items) and a quantity box, plus an Add stock button. Below it a table shows every item, its quantity, and a "Low" badge when it is running low.
- A warning line above the table lists the items that are running low. On a new desk that is all five.
- `/`: a Stock card linking to the page.
- The menu adds a Stock link.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R11-a: a new desk has five items at 0 | R11-a | tests/02-stock.test.ts |
| R11-b: the stock has no other items | R11-b | tests/02-stock.test.ts |
| R12-a: adding 50 flour is accepted | R12-a | tests/02-stock.test.ts |
| R12-b: adding to existing stock adds up | R12-b | tests/02-stock.test.ts |
| R12-c: adding 1 is accepted | R12-c | tests/02-stock.test.ts |
| R12-d: adding 0 is refused | R12-d | tests/02-stock.test.ts |
| R12-e: adding 2.5 is refused | R12-e | tests/02-stock.test.ts |
| R12-f: adding -3 is refused | R12-f | tests/02-stock.test.ts |
| R12-g: an unknown item name is refused | R12-g | tests/02-stock.test.ts |
| R12-h: an unknown item changes no quantity | R12-h | tests/02-stock.test.ts |
| R14-a: an empty desk lists all five as low | R14-a | tests/02-stock.test.ts |
| R14-b: one below every level lists all five | R14-b | tests/02-stock.test.ts |
| R14-c: exactly one Large package is not low | R14-c | tests/02-stock.test.ts |
| R14-d: above the levels is not low | R14-d | tests/02-stock.test.ts |
| R14-e: only the low item is listed | R14-e | tests/02-stock.test.ts |
| R15-a: a new desk has no negative stock | R15-a | tests/02-stock.test.ts |
| R15-b: a refused add leaves stock unchanged | R15-b | tests/02-stock.test.ts |
| R15-c: negative saved stock starts at 0 | R15-c | tests/02-stock.test.ts |

R13-a, R13-b and R13-c are checked in `tests/03-distribution.test.ts` through the package that `distribute` gives.

## 7. Risks
- Comparing with `<=` instead of `<` would mark a full Large package as low. Use `quantity < LOW_LEVEL[item]`.
- Accepting a decimal would let the desk hold 2.5 kg of rice and break the "whole numbers" rule. Check `Number.isInteger` and `> 0`.
- A refused add could still change one item if the checks are mixed with the change. Validate first, change last.
- `getStock` could leak the live object, so a page could edit stock without `addStock`. Return a copy.
- Saved data may contain a negative or broken quantity. Keep the existing loader check that only accepts whole numbers 0 or more.
- The page must show all five items even when the stock is 0, and must not hide low items behind a filter.
