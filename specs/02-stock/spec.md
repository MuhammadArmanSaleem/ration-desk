# Spec: Stock

- Feature: 02 Stock (R11 to R15)
- Status: Checked

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
The desk must know how much ration it has before distribution day. A volunteer adds stock when a delivery arrives, the desk shows the five items and their quantities, and a warning appears before an item runs out. Stock can never go below zero, so the app can never promise ration it does not have.

## 2. User stories
- As a volunteer, I want to add the flour, rice, sugar, oil and daal that arrived, so that the stock count is correct.
- As a volunteer, I want to see all five items and their quantities in one place, so that I know what we have.
- As a volunteer, I want a clear warning when an item is running low, so that I can ask for more before distribution day.
- As a supervisor, I want stock to never go below zero, so that the report and the slips always match the real store room.

## 3. Rules
- R11: The desk keeps exactly five items: flour (kg), rice (kg), sugar (kg), oil (litres) and daal (kg). Stock starts at 0 for every item.
- R12: A volunteer adds stock when it arrives. The item must be one of the five, and the quantity must be a whole number above 0. Anything else is refused and the stock does not change.
- R13: Each family gets a package based on its size:

  | Package | Family size | Flour | Rice | Sugar | Oil | Daal |
  |---|---|---|---|---|---|---|
  | Small | 1 to 4 members | 10 | 5 | 2 | 2 | 2 |
  | Large | 5 or more members | 20 | 10 | 4 | 4 | 4 |

- R14: An item is running low when its stock is below one Large package. So flour below 20, rice below 10, sugar below 4, oil below 4 and daal below 4. Exactly 20, 10, 4, 4 and 4 are not low.
- R15: Stock can never go below 0. Adding stock only increases it, and a refused add changes nothing.

## 4. Acceptance criteria
- R11-a: Given a new desk, when the stock is read, then it has exactly the five items and every quantity is 0.
- R11-b: Given a new desk, when the stock is read, then it contains no other items.
- R12-a: Given flour stock 0, when 50 kg of flour is added, then it is accepted and flour stock is 50.
- R12-b: Given flour stock 10, when another 25 is added, then flour stock is 35.
- R12-c: Given any item, when 1 is added, then it is accepted, because 1 is a whole number above 0.
- R12-d: Given rice stock 5, when 0 is added, then it is refused with a clear message and rice stays 5.
- R12-e: Given rice stock 5, when 2.5 is added, then it is refused and rice stays 5.
- R12-f: Given rice stock 5, when -3 is added, then it is refused and rice stays 5.
- R12-g: Given rice stock 5, when "wheat" is added, then it is refused with a clear message and rice stays 5.
- R12-h: Given rice stock 5, when 10 kg of an item that is not one of the five is added, then it is refused and every quantity is unchanged.
- R13-a: A Small package is for 1 to 4 members: flour 10, rice 5, sugar 2, oil 2, daal 2.
- R13-b: A Large package is for 5 or more members: flour 20, rice 10, sugar 4, oil 4, daal 4.
- R13-c: A family with exactly 4 members gets Small; a family with exactly 5 members gets Large.
- R14-a: Given every item at 0, when the low-stock list is read, then all five items are listed in the fixed item order.
- R14-b: Given flour 19, rice 9, sugar 3, oil 3 and daal 3, when the low-stock list is read, then all five are listed.
- R14-c: Given flour 20, rice 10, sugar 4, oil 4 and daal 4, when the low-stock list is read, then the list is empty.
- R14-d: Given flour 21, rice 10, sugar 4, oil 4 and daal 4, when the low-stock list is read, then the list is empty.
- R14-e: Given flour 19 and the other four items full, when the low-stock list is read, then only flour is listed.
- R15-a: Given a new desk, when stock is read, then no quantity is below 0.
- R15-b: Given a refused add of 0, -3 or 2.5, when stock is read, then the quantity is unchanged and never below 0.
- R15-c: Given saved data with a negative stock quantity, when the desk is made from that data, then the item starts at 0 instead of a negative number.

## 5. Edge cases
- Stock starts empty, so on a new desk every item is low. The page must show all five warnings until stock is added.
- Exactly 20 flour, 10 rice, 4 sugar, 4 oil and 4 daal are not low.
- One item can be low while the others are fine; the warning is per item.
- The low-stock list always follows the fixed order flour, rice, sugar, oil, daal.
- A decimal quantity such as 2.5 is refused; the desk does not round it.
- Adding stock for an item that is not one of the five is refused, and no other item changes.
- A family with exactly 4 members gets the Small package; exactly 5 members gets the Large package. This rule is used by Feature 3 and is checked there through the ration it gives.
- R13 is listed here because the client put it under Stock. The package is applied when ration is given, so Feature 2 has no public function that returns it; Feature 3 tests check R13-a, R13-b and R13-c through distribution.

## 6. Not included
- Editing or deleting stock
- Expiry dates, batches or suppliers
- A stock history or audit log
- Printing a stock sheet
- Giving ration or making slips (Feature 3)

## 7. Questions and client answers
The client meeting was removed from this run by the lead. These reference decisions are used instead.

| Question | Reference decision |
|---|---|
| R14: what exact stock level makes an item running low? | Below one Large package: flour < 20, rice < 10, sugar < 4, oil < 4, daal < 4. Exactly those numbers are not low. |
| R12: can a volunteer add a decimal quantity? | No. Only a whole number above 0. The desk does not round. |
| R13: where is the package rule checked? | It is listed here (the client put it under Stock) and applied by Feature 3, so its tests live with Feature 3. |

## 8. Change log
- v1 (2026-12-14): first version
