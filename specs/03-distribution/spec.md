# Spec: Distribution day

- Feature: 03 Distribution day (R13, R16 to R21)
- Status: Done

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
On distribution day a volunteer finds the family in the desk's list by name and masked CNIC, because the full CNIC is never shown on the screen. The desk checks that the family is registered, eligible and has not already collected this month, checks that the store room has the whole package, then gives the package and a slip. The stock goes down at the same moment. A refused family changes nothing, so the register and the store room always agree.

## 2. User stories
- As a volunteer, I want the desk to refuse anyone who should not get ration, so that ration goes only to eligible families.
- As a volunteer, I want to find the family by name and masked CNIC, so that I never need to read a full CNIC that the screen must hide.
- As a volunteer, I want a clear message for each refusal, so that I can explain it to the family without arguing.
- As a volunteer, I want the whole package checked before anything is taken, so that a family never gets half a package.
- As a volunteer, I want a slip number for every ration, so that the desk has a record of what was given.
- As a supervisor, I want stock to go down only when ration is really given, so that the store room and the report match.

## 3. Rules
- R13: The package depends on family size:

  | Package | Family size | Flour | Rice | Sugar | Oil | Daal |
  |---|---|---|---|---|---|---|
  | Small | 1 to 4 members | 10 | 5 | 2 | 2 | 2 |
  | Large | 5 or more members | 20 | 10 | 4 | 4 | 4 |

- R16: Only eligible families get ration. A review family and a not-eligible family are refused with a clear message.
- R17: A CNIC that is not registered is refused with a clear message.
- R18: A family gets ration only once in a calendar month. A ration on 31 December does not stop a ration on 1 January, because that is a new month.
- R19: The family gets the package for its size. If any item in that package is not enough, the whole ration is refused and nothing changes.
- R20: A successful ration reduces the stock by every item in the package.
- R21: Every successful ration gets the next slip number: RD-0001, RD-0002, RD-0003, and so on. The count never resets between months. A refused attempt does not use a number.

## 4. Acceptance criteria
- R16-a: Given a registered eligible family and enough stock, when ration is given, then it is accepted.
- R16-b: Given a registered review family and enough stock, when ration is given, then it is refused with a clear message, the stock is unchanged and no slip is used.
- R16-c: Given a registered not-eligible family and enough stock, when ration is given, then it is refused with a clear message, the stock is unchanged and no slip is used.
- R17-a: Given a CNIC that is not registered, when ration is given, then it is refused with "This family is not registered." and nothing changes.
- R17-b: Given an unregistered CNIC and empty stock, when ration is given, then the message is about registration, not stock, and nothing changes.
- R18-a: Given an eligible family with enough stock, when ration is given on 2026-12-14, then it is accepted.
- R18-b: Given the same family got ration on 2026-12-14, when ration is given again on 2026-12-20, then it is refused with "This family already got ration this month." and the stock does not change again.
- R18-c: Given ration on 2026-12-31, when ration is given again on 2027-01-01, then it is accepted.
- R18-d: Given ration on 2026-12-01, when ration is given again on 2026-12-31, then it is refused, because both dates are in the same month.
- R18-e: Given one family got ration this month, when a second eligible family comes, then the second family is still accepted.
- R19-a: Given a family with 1 member and exactly one Small package in stock, when ration is given, then the package is flour 10, rice 5, sugar 2, oil 2, daal 2.
- R19-b: Given a family with 5 members and exactly one Large package in stock, when ration is given, then the package is flour 20, rice 10, sugar 4, oil 4, daal 4.
- R19-c: Given a family with exactly 4 members, when ration is given, then it gets the Small package.
- R19-d: Given a family with exactly 5 members, when ration is given, then it gets the Large package.
- R19-e: Given a Large family and stock with flour 19 (one short) and every other item full, when ration is given, then it is refused with a clear message, every quantity is unchanged and no slip is used.
- R19-f: Given a Large family and exactly one Large package in stock, when ration is given, then it is accepted and every item becomes 0.
- R20-a: Given a Small family and three Small packages in stock, when ration is given, then flour, rice, sugar, oil and daal each go down by the Small package amount.
- R20-b: Given two Small families get ration, when the stock is read, then each item went down by two Small packages.
- R21-a: Given no ration has been given, when the first ration is given, then the slip is RD-0001.
- R21-b: Given one ration was given, when the next ration is given, then the slip is RD-0002.
- R21-c: Given a review family is refused and then an eligible family gets ration, when the second ration is given, then its slip is RD-0001, because the refusal used no number.
- R21-d: Given one ration was given and the data was saved and loaded again, when the next ration is given, then the slip is RD-0002, not RD-0001.
- R21-e: Given a ration in December and a ration in January, when they are given, then the December slip is RD-0001 and the January slip is RD-0002.
- R22-a: Given a successful ration on 2026-12-14, when the desk data is read, then it holds one ration record for CNIC, date 2026-12-14, month 2026-12, the slip and the package.
- R22-b: Given only refused attempts, when the desk data is read, then there are no ration records and no slip was used.
- R23-a: Given the date is not a real date in the shape YYYY-MM-DD, when ration is given, then it is refused with a clear message and nothing changes.
- R9-d: Given a registered eligible family, when the volunteer uses the Distribution page, then they can find the family by name or masked CNIC and give ration without typing the full CNIC.
- R9-e: Given the Distribution page is open, when the family table is shown, then it never contains a full CNIC.

## 5. Edge cases
- The month is the calendar month of the date. 2026-12-31 and 2026-12-01 are the same month; 2027-01-01 is a new month.
- Only successful rations use a slip number. The slip count is global and never resets.
- A refusal at any step must leave stock, rations and the slip count exactly as they were.
- The stock check is for the whole package at once. Rice being enough does not matter if flour is short.
- Exactly one package in stock is enough; the stock may reach 0 but not go below 0.
- The four refusal messages are checked in this order: not registered, not eligible, already got this month, not enough stock. The volunteer sees the first one that applies.
- The date must be a real date in the shape YYYY-MM-DD, for example 2026-02-30 is refused.
- A family with exactly 4 members gets Small; exactly 5 gets Large.
- Data saved before this feature has no rations and a slip count of 0, so the first new ration is RD-0001.
- The Distribution page lists registered families with name, masked CNIC, area, members and status, and the volunteer gives ration by choosing a family.
- A family already served this month is marked "Got this month" and its button is disabled.
- A review or not-eligible family is in the list but has no Give ration button.
- A search with no match says that no family was found and to register the family first.

## 6. Not included
- Cancelling or returning a ration
- Printing or downloading a slip
- Choosing a different package by hand
- Partial packages
- A supervisor override at distribution time (optional Level 3 may add review approval)
- The monthly report (Feature 4)

## 7. Questions and client answers
The client meeting was removed from this run by the lead. These reference decisions are used instead.

| Question | Reference decision |
|---|---|
| R18: what does "once a month" mean? | One calendar month, from the 1st to the month end. A new month starts a new allowance. |
| R21: what is the slip format? | `RD-0001`, `RD-0002`, … global, never reset. Only successful rations use a number. |
| R16 to R19: which refusal message comes first when more than one applies? | 1) not registered, 2) not eligible, 3) already got this month, 4) not enough stock. |
| What date shape is accepted? | A real date in the shape `YYYY-MM-DD`. Anything else is refused and changes nothing. |

## 8. Change log
- v1 (2026-12-14): first version
- v2 (2026-12-14): the Distribution page picks the family from a searchable list instead of asking the volunteer to type a CNIC. R9 hides the full CNIC, so typing it was the wrong flow. Rules R16 to R21 are unchanged.
