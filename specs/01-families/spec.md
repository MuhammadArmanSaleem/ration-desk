# Spec: Families

- Feature: 01 Families (R1 to R10)
- Status: Done

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
The welfare desk needs one correct record for every family that asks for ration. A volunteer registers the family once, the desk decides whether the family is eligible, and the same CNIC can never be registered twice. This stops double collection and gives the report a clean list of families.

## 2. User stories
- As a volunteer, I want to register a family with its name, CNIC, phone, area, members and income, so that the desk knows who needs ration.
- As a volunteer, I want the desk to tell me the family's status straight away, so that I know whether to give ration or call the supervisor.
- As a supervisor, I want the same CNIC to be refused a second time, so that one family cannot be counted twice.
- As a volunteer, I want to see only a masked CNIC on the screen, so that a full CNIC is never shown in public.

## 3. Rules
- R1: Every family needs the name of the head of the family. A name that is empty, or only spaces, is refused.
- R2: The CNIC must be exactly 5 digits, a dash, 7 digits, a dash, 1 digit. Example: 42101-1234567-1. Spaces or a different shape are refused.
- R3: The phone must be exactly 11 digits and start with 03. Example: 03001234567. Dashes and spaces are refused.
- R4: The area must be one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir.
- R5: Family members must be a whole number from 1 to 20.
- R6: Monthly income of the whole family must be a whole number of rupees. Zero is allowed. Negative numbers and paisa are refused.
- R7: The same CNIC cannot be registered twice.
- R8: The desk decides by income per person (income divided by members), without rounding:
  - up to Rs 8,000 per person: eligible
  - more than Rs 8,000 and up to Rs 12,000: review
  - more than Rs 12,000: not eligible
  Exactly Rs 8,000 is eligible. Exactly Rs 12,000 is review.
- R9: Never show the full CNIC on the screen. Show the middle 7 digits masked, like 42101-*******-1.
- R10: If anything is wrong, save nothing and show a clear message in simple English.

## 4. Acceptance criteria
- R1-a: Given a family with name "Rashid Ali" and all other fields valid, when it is registered, then it is accepted.
- R1-b: Given a family with an empty name, when it is registered, then it is refused with a clear message and nothing is saved.
- R1-c: Given a family with a name of only spaces, when it is registered, then it is refused and nothing is saved.
- R2-a: Given CNIC "42101-1234567-1", when it is registered, then it is accepted.
- R2-b: Given CNIC "4210-1234567-1" (4 digits first), when it is registered, then it is refused and nothing is saved.
- R2-c: Given CNIC "42101-123456-1" (6 digits middle), when it is registered, then it is refused and nothing is saved.
- R2-d: Given CNIC "42101-1234567-12" (2 digits last), when it is registered, then it is refused and nothing is saved.
- R2-e: Given CNIC "42101 1234567 1" (spaces), when it is registered, then it is refused and nothing is saved.
- R2-f: Given CNIC "42101-1234567-A" (letter), when it is registered, then it is refused and nothing is saved.
- R3-a: Given phone "03001234567", when it is registered, then it is accepted.
- R3-b: Given phone "0300123456" (10 digits), when it is registered, then it is refused and nothing is saved.
- R3-c: Given phone "04001234567" (does not start with 03), when it is registered, then it is refused and nothing is saved.
- R3-d: Given phone "0300-1234567" (dash), when it is registered, then it is refused and nothing is saved.
- R3-e: Given phone "030012345678" (12 digits), when it is registered, then it is refused and nothing is saved.
- R4-a: Given each of the five areas, when a family is registered with that area, then it is accepted.
- R4-b: Given area "Saddar" (not in the list), when it is registered, then it is refused and nothing is saved.
- R5-a: Given 1 member, when it is registered, then it is accepted.
- R5-b: Given 20 members, when it is registered, then it is accepted.
- R5-c: Given 0 members, when it is registered, then it is refused and nothing is saved.
- R5-d: Given 21 members, when it is registered, then it is refused and nothing is saved.
- R5-e: Given 2.5 members, when it is registered, then it is refused and nothing is saved.
- R6-a: Given income 0, when it is registered, then it is accepted.
- R6-b: Given income 40000, when it is registered, then it is accepted.
- R6-c: Given income -1, when it is registered, then it is refused and nothing is saved.
- R6-d: Given income 40000.50, when it is registered, then it is refused and nothing is saved.
- R7-a: Given CNIC 42101-1111111-1 is already registered, when a second family uses the same CNIC, then it is refused, the first family is unchanged, and the second family is not saved.
- R8-a: Given 5 members and income 40000 (8000 per person), when it is registered, then the status is eligible.
- R8-b: Given 1 member and income 8000, when it is registered, then the status is eligible.
- R8-c: Given 1 member and income 8001, when it is registered, then the status is review.
- R8-d: Given 5 members and income 60000 (12000 per person), when it is registered, then the status is review.
- R8-e: Given 1 member and income 12001, when it is registered, then the status is not_eligible.
- R8-f: Given 3 members and income 40000 (13333.33 per person), when it is registered, then the status is not_eligible.
- R9-a: Given CNIC "42101-1234567-1", when it is masked, then the result is "42101-*******-1".
- R9-b: Given CNIC "12345-7654321-9", when it is masked, then the result is "12345-*******-9".
- R9-c: Given CNIC "42101-1234567-1", when it is masked, then the middle 7 digits are not visible in the result.
- R10-a: Given an invalid phone and an otherwise valid family, when it is registered, then the result is not ok, the error is a non-empty sentence, and getFamily returns undefined.
- R10-b: Given an invalid CNIC, when it is registered, then the result is not ok, the error is a non-empty sentence, and nothing is saved.
- R10-c: Given a failed registration, when the same CNIC is later used with all valid fields, then it is accepted, because the failed attempt saved nothing.

## 5. Edge cases
- A name with spaces at the start and end is accepted, and the saved name is trimmed.
- A CNIC with spaces is refused; it is not silently cleaned.
- Income 0 with 1 member is eligible (0 per person).
- Members 1 and 20 are accepted; 0, 21 and 2.5 are refused.
- Income per person is fractional (40000 / 3); it is compared exactly, not rounded.
- A failed registration must not reserve the CNIC for later.
- A duplicate CNIC is refused even if the second attempt uses a different name or phone.

## 6. Not included
- Editing or deleting a family
- A supervisor approving a review family in this feature
- SMS or WhatsApp messages
- Printing

## 7. Questions and client answers
The client meeting was removed from this run by the lead. These reference decisions are used instead.

| Question | Reference decision |
|---|---|
| R8: do we round income per person before deciding? | No. Compare the exact value: income <= 8000 × members is eligible; income <= 12000 × members is review; otherwise not eligible. |
| R2, R7: do we clean a CNIC typed with spaces? | No. Accept only the exact 5-7-1 shape with dashes. Refuse anything else and save nothing. The duplicate check uses the same exact string. |
| R6: can income be 0, negative, or have paisa? | 0 is allowed. Negative numbers and paisa are refused. There is no maximum. |
| R3: do we accept spaces or dashes in a phone number? | No. Exactly 11 digits starting with 03, with no other characters. |
| R8: what happens to a review family in this feature? | It stays review and gets no ration. Supervisor approval belongs to optional Level 3. |

## 8. Change log
- v1 (2026-12-14): first version
