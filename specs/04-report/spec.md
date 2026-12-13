# Spec: Monthly report

- Feature: 04 Monthly report (R22 to R26)
- Status: Checked

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
At the end of the month the supervisor needs one honest picture of the month: how many families got ration, where they live, how much stock was used, and who was eligible but did not come. The desk builds this from the ration records it already keeps, and the supervisor can download it as a CSV file to open in Excel.

## 2. User stories
- As a supervisor, I want the number of families served in a month, so that I can report it.
- As a supervisor, I want the count for every area, including areas with 0, so that no area looks missing.
- As a supervisor, I want to know how much of each item was used, so that I can plan next month's buying.
- As a supervisor, I want the eligible families who did not get ration, so that a volunteer can follow up.
- As a supervisor, I want to download the report as a CSV file, so that I can keep it with the month's papers.

## 3. Rules
- R22: The report shows how many families got ration in the chosen month.
- R23: The report shows how many families got ration in each of the five areas. Every area is shown, even when its count is 0.
- R24: The report shows how much of each of the five items was used in that month, added up from the packages given.
- R25: The report lists every eligible family that did not get ration in that month, in the order the families were registered. A family served in a different month still appears in a month where it was not served.
- R26: The report can be downloaded as one CSV file named `ration-report-YYYY-MM.csv`. It has four parts in this order: summary, by area, stock used, and eligible families not served. It opens in Excel.

## 4. Acceptance criteria
- R22-a: Given two successful rations in 2026-12, when the report for 2026-12 is read, then families served is 2.
- R22-b: Given rations in 2026-12 and 2027-01, when the report for 2026-12 is read, then families served is 1 and only December is counted.
- R22-c: Given no rations in a month, when the report is read, then families served is 0.
- R23-a: Given any month, when the report is read, then it has a count for all five areas, including areas with 0.
- R23-b: Given one ration in Orangi and two in Lyari, when the report is read, then Orangi is 1, Lyari is 2 and the other three areas are 0.
- R24-a: Given one Small and one Large ration in 2026-12, when the report is read, then every item used is the Small plus the Large quantity: flour 30, rice 15, sugar 6, oil 6, daal 6.
- R24-b: Given rations in two months, when the report for one month is read, then only that month's packages are added.
- R24-c: Given no rations in a month, when the report is read, then every item used is 0.
- R25-a: Given three eligible families and one ration, when the report is read, then the other two CNICs are listed in registration order.
- R25-b: Given an eligible family got ration in the month, when the report is read, then that CNIC is not in the not-served list.
- R25-c: Given a review family and a not-eligible family with no ration, when the report is read, then neither appears in the not-served list.
- R25-d: Given an eligible family got ration in 2026-12 but not in 2027-01, when the January report is read, then the family appears in January's not-served list.
- R25-e: Given no rations in a month, when the report is read, then every eligible family is in the not-served list in registration order.
- R26-a: Given a report for 2026-12, when the CSV is built, then it starts with the summary, then all five areas, then all five items, then the not-served list.
- R26-b: Given a report for 2026-12, when the file name is built, then it is `ration-report-2026-12.csv`.
- R26-c: Given a not-served CNIC, when the CSV is built, then the middle 7 digits are masked, so a full CNIC is never written into the file.
- R27-a: Given a month that is not in the shape YYYY-MM, when the report is read, then it is empty: 0 families, all areas 0, all items 0, and no not-served CNICs, and nothing throws.

## 5. Edge cases
- The report month is the month stored on each ration record, so the result does not depend on today's date or the time zone.
- An area with no rations still appears with 0.
- An item not used still appears with 0.
- The not-served list follows registration order, not alphabetical order.
- A family with status review or not_eligible is never in the not-served list, because it was never allowed ration.
- A family served in another month is still not served in this month.
- A month with no rations still shows every eligible family in the not-served list.
- A wrong month shape (for example `2026-13`, `12-2026` or an empty string) returns an empty report instead of throwing.
- The CSV uses simple commas and one row per value, with a blank line between the four parts. No area name or item name contains a comma.
- The CSV masks the middle digits of each not-served CNIC.

## 6. Not included
- Charts or graphs
- Choosing a date range instead of one month
- A report of review or not-eligible families
- Sending the report by email or WhatsApp
- Editing a past month
- Printing the report (the CSV is the download)

## 7. Questions and client answers
The client meeting was removed from this run by the lead. These reference decisions are used instead.

| Question | Reference decision |
|---|---|
| R25: which families count as not served? | Every eligible family with no ration in that month, in registration order. Registration date does not matter. |
| R26: what exactly is in the CSV? | Summary, then all five areas, then all five items used, then the eligible not-served list. File name `ration-report-YYYY-MM.csv`. |
| Should the CSV show full CNICs? | No. R9 says the full CNIC is never shown, so the CSV masks the middle 7 digits too. |
| What happens with a bad month? | The report is empty and nothing throws. The page shows a clear message. |

## 8. Change log
- v1 (2026-12-14): first version
