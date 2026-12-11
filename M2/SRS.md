# Software Requirements Specification for MakerLoan

Equipment loans for the GIU makerspace

Version 2.0 (Iteration 2)

Prepared by: Ahmed Atef, Jana El Menshawy, Ziad Islam, Valen George, Amina Samer, Habiba Khaled, Fady Maher

GIU


## Table of contents

- [Revision history](#revision-history)
- [1. Introduction](#1-introduction)
- [2. Overall description](#2-overall-description)
- [3. External interface requirements](#3-external-interface-requirements)
- [4. System features](#4-system-features)
- [5. Other nonfunctional requirements](#5-other-nonfunctional-requirements)
- [6. Other requirements](#6-other-requirements)
- [Appendix A: Glossary](#appendix-a-glossary)
- [Appendix B: Analysis models](#appendix-b-analysis-models)
- [Appendix C: To be determined list](#appendix-c-to-be-determined-list)

## Revision history

Version 1.0, 30 November 2026, by the whole team: the first version for milestone 1, with 5 features, 15 requirements and the business rules.

Version 2.0, 9 December 2026, by the whole team: the second iteration for milestone 2. We removed F5 Safety clearance, added F6 Semester reports, and fixed the inconsistencies we found in version 1.0. Every changed requirement is tagged in section 4, and each change is listed here with its reason.

| # | Change | Requirements | Why | PDRE |
|---|---|---|---|---|
| 1 | Removed F5 Safety clearance | R14, R15 deleted | At the Itr1 review, Okafor and Richter decided that power tools stay in the workshop. People only use them in supervised sessions. So MakerLoan no longer lends them or checks briefings (1.4, AS-6), and the two requirements are no longer needed. | YAGNI + RM (Dead Business) |
| 2 | Added F6 Semester reports | R16 to R22 new | The case puts reports for the manager in scope. It also asks what Richter wants to see at the end of a semester. Version 1.0 had put this on hold (old Appendix C item 4). | YAGNI (a need the case states) |
| 3 | Dropped the safety-relevant flag from the item record | R01 modified | The flag only existed for R15, which is deleted. | YAGNI + RM |
| 4 | Split the release of uncollected reservations out of R04 | R04 modified, R23 new | R04 held two actions: one by the borrower and one the system runs on a timer. Also, "available item" could mean the status or a free date, so we use a date rule now. | S + KISS |
| 5 | Moved the CSV export out of R09 | R09 modified, R21 new | R09 held two needs: the desk's list and the manager's export. The export now covers the reports too. One requirement now owns all exports. | S + DRY |
| 6 | Closed the reservation when it's collected | R07 modified | Version 1.0 never said what happens to a reservation at check-out. So it stayed open and counted twice against BR-02. It could even be released later while the item was on loan. | KISS |
| 7 | Added check-out refusals for the BR-02 limit and for items reserved by someone else | R24 new | 4.3.2 said check-out checks BR-02, but no requirement did. And Appendix B let an assistant give a reserved item to anyone. | Fixes a contradiction |
| 8 | Removed the e-mail channel from BR-04 | (business rule only) | BR-04 said "reminder e-mail", but the channel belongs in 3.4. | D |
| 9 | Removed "when it's for a course" from the lecturer period in BR-01 | (business rule only) | The system has no way to check that condition. Lecturers are identified by their role from sign-in (3.3). | KISS |
| 10 | Replaced the "R04.1" numbering convention | (convention, 1.2) | It contradicted the milestone 2 rule that new IDs continue from the highest one used. | O |
| 11 | Removed every reference to F5, R14, R15, BR-05, the safety officer's user role and the briefing screen | (text in 1.2, 1.3, 1.4, 2.1 to 2.3, 2.7, 3.1, 4.2.2, 4.3.2, 5.2, 5.3, Appendices A and C) | They referred to the removed feature. | Consistency |
| 12 | Rewrote requirement lines as "ID (type, feature): text" | all | Now each requirement shows its type and feature, and the tag can go in front of the ID. Untagged requirements keep their exact words. | Traceability |

## 1. Introduction

### 1.1 Purpose

This is the spec for MakerLoan 2.0, the system the makerspace will use to keep track of its equipment, reservations and loans. It covers the whole release.

### 1.2 Document conventions

- Active features are F1, F2, F3, F4 and F6. F5 was removed in version 2.0, and its ID is not reused. Requirements run from R01 to R24, and R14 and R15 are deleted. Every requirement belongs to exactly one feature.
- Every requirement has one type: FR (functional), NFR (non-functional) or C (constraint).
- Each requirement starts with its ID, then its type and feature in brackets, then its text, like this: `R16 (FR, F6): ...`.
- Requirements use "shall". You won't find "should" or "may" in a requirement.
- Numbers like loan days, limits and reminder times live in one place: the business rules BR-01 to BR-04 in 5.5. Requirements point to those rules and never repeat the numbers. Change a rule, and you edit one line.
- Requirements never name outside systems (SSO, e-mail, the finance register). They point to section 3, where those details live.
- A requirement has the same priority as its feature unless it says otherwise.
- Under each requirement you'll find its test, where it comes from in the case, and the prototype screen that shows it.
- Change tags. A requirement that changed since the last iteration has a tag in front of its ID. `[new]` means it didn't exist before. `[modified]` means its wording, meaning, type or feature changed. `[deleted]` means we removed it. Deleted requirements stay here with their original text. A requirement with no tag is unchanged. When a requirement is split, the original keeps its ID and is `[modified]`, and each new part gets a new ID and is `[new]`.
- Numbering. New requirements continue from the highest ID used (R16, R17 and so on). IDs are never reused or renumbered.
- The client hadn't signed off version 1.0 yet (AS-4). So in version 2.0 we fixed it in place and tagged every change. Once a version is signed off, we won't rewrite it. New needs will come as new requirements that add to it.

### 1.3 Intended audience and reading suggestions

Richter, the manager and our client, should start with 1.4 and 2.2, then read section 4 (especially 4.6, his reports) and the rules in 5.5. Whoever builds the prototype should read sections 2 and 3 first, then 4 and 5. Testers, the instructor and the TA can go from 1.2 and the revision history straight to section 4. Okafor, the safety officer, should read the scope decision in 1.4 and AS-6. Becker in finance should look at 3.3 and R20. The IT team should look at 2.4, 2.5 and 2.7.

Section 2 is the big picture. Section 3 covers the outside systems MakerLoan talks to. All requirements are in section 4, grouped by feature: 22 active and 2 deleted. The rules and quality targets are in section 5.

### 1.4 Product scope

Right now loans live on paper slips and in a shared spreadsheet. Staff often can't say where an item is or who has it. Students walk over to the desk to see if something's free, and sometimes it isn't. Late items get chased by hand. And nobody at the desk can easily tell whether a borrower has done the safety briefing a power tool needs.

MakerLoan swaps the slips and the spreadsheet for one web app. Borrowers look things up and reserve them online. Assistants check items in and out at the desk, which means the manager can always see where everything is. At the end of a semester, the manager gets reports. They show how the equipment was used, and what came back late, got lost or broke.

Safety-relevant equipment is handled outside MakerLoan. At the Itr1 review, Okafor and Richter decided to stop lending power tools. Power tools are the only category that needs a briefing. They now stay in the workshop. People use them only in sessions the safety officer runs, after she has briefed them in person. Booking those sessions means booking machines that never leave the makerspace, and the case puts that out of scope. So the desk never has to check a briefing, and MakerLoan keeps no briefing records (AS-6).

The case lists four business goals. BG1 is knowing at any time where each item is and who's responsible for it. F1 and F3 handle it, and F6 reports on it. BG2 is letting borrowers check availability and reserve without going to the desk. That's F1 and F2. BG3 is cutting down on overdue and lost equipment. F4 handles it, and F6 shows whether it's working. BG4 is making sure only people who are allowed can use safety-relevant equipment. Since version 2.0 the supervised-session decision above meets it, because MakerLoan no longer lends that equipment.

This release covers the catalog, availability, reservations, check-out and check-in, overdue handling, an item overview, and semester reports for the manager.

It doesn't cover buying new equipment or booking rooms and machines that stay in the makerspace. Repairs are out too, apart from noting what state an item came back in. MakerLoan doesn't lend power tools or any other category that needs a safety briefing, and it keeps no briefing records. There are no fines, and there's no live link to the finance register (see Appendix C).

### 1.5 References

1. The MakerLoan case.
2. Milestone 1 brief.
3. Milestone 2 brief.
4. Lecture 8 (PDRE).
5. The week 7 SRS template.

## 2. Overall description

### 2.1 Product perspective

MakerLoan is new and stands on its own. All it replaces are the paper slips and the loan spreadsheet. Borrowers, desk assistants and the manager all use it through a web browser. It uses two university services that already exist. It signs people in through the university SSO, and it sends notices through university e-mail. It also stores each item's finance asset number, but it doesn't connect to the finance register itself. MakerLoan doesn't change any of these systems.

### 2.2 Product functions

- F1 Equipment catalog and availability: the manager keeps the item list up to date. Anyone who's signed in can search it and see if an item is free, or when it will be.
- F2 Online reservations: borrowers book a take-home item for a pickup date from their phone or laptop. If nobody collects a reservation, MakerLoan releases it.
- F3 Desk check-out and check-in: assistants hand items out and take them back. MakerLoan notes who has it, when it's due, and what shape it came back in.
- F4 Overdue handling: borrowers get a reminder before the due date and notices after it. If you've got something overdue, you can't borrow more until it's back.
- F5 Safety clearance: removed in version 2.0 (see 1.4).
- F6 Semester reports: the manager picks a period. MakerLoan shows how each category was used and which items people wanted most. It also shows how many loans came back late, and which items were lost or damaged. The manager can export every report and the item overview.

### 2.3 User classes and characteristics

Borrowers are students, staff and lecturers. They're the biggest group and use MakerLoan now and then, mostly on phones and laptops, to search, reserve and get reminders.

Lecturers, like Hoffmann, do the same things as other borrowers. They borrow for their courses, so they get the longer period and higher limit in BR-01 and BR-02. MakerLoan knows someone is a lecturer from the role sign-in gives it (3.3).

Desk assistants are students who work the loan desk. They use MakerLoan every day to check items in and out and look things up. They get little training and change every semester, so the desk screens have to be easy to pick up.

The manager is Richter, our client and the budget owner. The manager keeps the catalog, sees every item, sets the rule values and reads the semester reports.

Borrowers, desk assistants and the manager are the main user classes.

Four more people never log in but still shape the system. Becker in finance wants each item tied to its asset number. He uses the R20 report to update the asset register. IT hosts MakerLoan and runs sign-in. Rossi, the student rep, speaks up for borrowers whenever loan periods, limits and the use of borrower data come up. Okafor, the safety officer, decided that safety-relevant equipment stays out of lending (1.4).

We expect some pushback. Students want longer loans and bigger limits, and the manager wants things back fast. A lecturer who books every electronics kit for a course can leave nothing for anyone else. BR-01 and BR-02 keep all these numbers in one place, so there's one thing to argue about. R13 lets the manager change them without a new release, and the F6 reports give the manager usage figures to bring to that discussion.

### 2.4 Operating environment

MakerLoan runs on a virtual machine that IT sets up and runs on the university network. People use it in recent Chrome, Firefox, Edge or Safari, on desktop or phone. The desk uses the PCs it already has. The volumes we sized for are in 2.7.

### 2.5 Design and implementation constraints

Two constraints shape the design: R05 (sign in with the university account) and R10 (university hosting, no paid licences, no new hardware). Both come straight from the case. Borrowers already have university accounts, and this year's budget is small and fixed. The prototype can fake sign-in and e-mail, as long as the screens act the way the requirements say.

### 2.6 User documentation

- A one-page cheat sheet for desk assistants on check-out, check-in and the refusal messages. New assistants should be able to start without a long training session.
- A line of help text on the reservation screen that explains the borrower's loan period and limit.
- A README in the prototype folder on how to run it and demo each requirement.

### 2.7 Assumptions and dependencies

- AS-1: There are about 600 items in about 10 categories, and about 3,000 borrowers. The first three weeks of each semester are the busiest. R03 is sized above these numbers. If they turn out higher, we re-run the R03 test.
- AS-2: IT can give MakerLoan SSO and an e-mail relay for free. If not, R05 or R11 needs a new interface and the budget is at risk.
- AS-3: Every item has, or can get, a printed ID label. Without one, check-out by ID (R07) gets slower.
- AS-4: The values in BR-01 to BR-04 are our proposal. Richter still needs to approve them, after hearing Rossi (Appendix C). If they change, they change through R13 and no requirement has to be rewritten.
- AS-5: Finance is fine with an asset number stored on each item, with no live data link. If not, we'd add a new interface requirement in a later version.
- AS-6: Power tools stay in the workshop and are used only in supervised sessions. The same goes for any category Okafor later says needs a briefing. So none of them go into the MakerLoan catalog. If Okafor later wants MakerLoan to lend such equipment, briefing checks come back as a new feature.

## 3. External interface requirements

### 3.1 User interfaces

- One web interface that works on screens from 360 px wide (phones) up to desktops.
- Every refusal, at reservation or at the desk, names the rule behind it in plain words. For example: "Not allowed: you still have an overdue item (BR-04)."
- On the desk screens, the item ID and borrower ID fields come first. They take typing or a scanner that types like a keyboard.
- Planned prototype screens: Sign-in, Catalog, Reserve, My reservations, Desk check-out, Desk check-in, Item overview, Notice log, Rule settings, Reports.

### 3.2 Hardware interfaces

Nothing special. The desk can use a USB barcode scanner that acts like a keyboard, but it doesn't have to.

### 3.3 Software interfaces

Sign-in goes through the university SSO, which IT runs. When someone signs in, MakerLoan gets their university ID, name and role (student, staff or lecturer). R05 depends on this.

There's no live connection to the finance register. The manager types each item's asset number into its record (R01), so finance can match the two lists by hand. The R20 report gives finance the asset numbers of items that were lost or damaged in a period.

### 3.4 Communications interfaces

Reminder, overdue and lost notices (R11) go by e-mail to the borrower's university address, through IT's mail relay. All browser traffic uses HTTPS.

To add a channel later, like push messages, you'd describe it here and add an extension requirement. The overdue rules in BR-04 stay the same.

## 4. System features

### 4.1 F1 Equipment catalog and availability

#### 4.1.1 Description and priority

Priority: High (BG1, BG2). Every other feature works off this list. For borrowers it answers the first thing they want to know: is it there, and if not, when will it be?

#### 4.1.2 Stimulus/response sequences

1. The manager opens Catalog, hits "Add item", fills in the fields and saves. The item shows up in search as Available.
2. A borrower types "camera" or picks the "Cameras" category. MakerLoan lists what matches, with each item's status and the next day it's free.

#### 4.1.3 Functional requirements

[modified] R01 (FR, F1): The system shall let the manager create and edit an item record with: item ID, name, category, loan type (take-home or makerspace-only), condition, and finance asset number (3.3).
*Test:* create an item with all six fields, change its condition, reload. Every value is saved and shown.
*From the case:* the catalog is in scope, and Becker keeps the asset register (BG1). *Prototype:* Catalog, add/edit item.
*Change (v2.0):* the safety-relevant flag is gone, because the only requirement that used it (R15) is deleted with F5.

R02 (FR, F1): The system shall let any signed-in user search items by name or filter by category, and shall show each result's status (Available, Reserved, On loan, Out of service or Lost). If an item isn't Available, it shall also show the next date it's expected to be free.
*Test:* put an item on loan with a known due date and search for it. The result says "On loan" and shows that date.
*From the case:* students can't check availability ahead of time (BG2). *Prototype:* Catalog search results.

R03 (NFR, F1): The system shall return catalog search results within 2 seconds for 95% of searches, with 2,000 items stored and 100 people searching at once.
*Test:* load test with 2,000 seeded items and 100 simulated users. The 95th percentile response time is 2 seconds or less.
*From the case:* BG2, plus the rush at the start of each semester. *Prototype:* Catalog with seeded items, timing shown in the demo.

### 4.2 F2 Online reservations

#### 4.2.1 Description and priority

Priority: High (BG2). Today a student can walk across campus to the desk just to hear the camera went out yesterday. A reservation holds a take-home item for them on one pickup date.

#### 4.2.2 Stimulus/response sequences

1. A borrower signs in with their university account, opens a take-home item and picks a pickup date. MakerLoan checks that the item is free for the loan that would start that day. It also checks BR-02, BR-03 and BR-04 (through R12). Then it confirms and marks the item Reserved for that day.
2. If a check fails, MakerLoan says no and names the rule.
3. If the borrower doesn't pick it up within the BR-03 hold time, MakerLoan drops the reservation and the item goes back to Available (R23).

#### 4.2.3 Functional requirements

[modified] R04 (FR, F2): The system shall let a borrower reserve a take-home item for a pickup date. It shall refuse, and name the reason, if the request breaks BR-02 or BR-03. It shall also refuse if the loan period that would start on that date (BR-01) overlaps another reservation or loan of that item.
*Test:* (a) reserve a free item: confirmed. (b) reserve the same item for a pickup date inside that reservation's loan period: refused, with the reason. (c) a student already at the BR-02 maximum tries again: refused, naming BR-02. (d) reserve an item that's on loan, for a pickup date after its due date: confirmed.
*From the case:* reservations are in scope (BG2). *Prototype:* Reserve, My reservations.
*Change (v2.0):* split. Releasing uncollected reservations is now R23. Also, "an available item" could mean the Available status or a free date. We replaced it with the date rule, and test (d) checks it.

R05 (C, F2): Users shall sign in to MakerLoan only with their university account (3.3). MakerLoan shall not create or store passwords of its own.
*Test:* the sign-in page only offers university sign-in, and the user database has no password field.
*From the case:* borrowers already have university accounts, and IT runs identity. *Prototype:* Sign-in (fake university sign-in).

R06 (NFR, F2): MakerLoan shall be up 99% of each calendar month, not counting maintenance that's announced at least 24 hours ahead and done between 22:00 and 06:00.
*Test:* check one month of uptime monitor logs. Unplanned downtime is no more than 1% of the month's minutes.
*From the case:* BG2 means people reserve whenever they like, and IT does the hosting. *Prototype:* uptime target in the README, shown with a health-check page.

[new] R23 (FR, F2): The system shall release a reservation that nobody has collected by the end of the BR-03 hold time. It shall then set the item back to Available.
*Test:* reserve an item and let the BR-03 hold time run out without a check-out. The reservation shows as released and the item is Available again. A reservation that was collected in time (R07) is not released.
*From the case:* reservations are in scope (BG2). A reservation nobody collects shouldn't block other borrowers. *Prototype:* My reservations with a fake clock.
*Change (v2.0):* new part split out of R04.

### 4.3 F3 Desk check-out and check-in

#### 4.3.1 Description and priority

Priority: High (BG1). Items change hands at the desk, so that's where MakerLoan finds out who has what, and the paper slips go away.

#### 4.3.2 Stimulus/response sequences

1. The assistant enters the item ID and the borrower's university ID. MakerLoan checks the rules (R12, R24) and saves the loan. If the borrower reserved that item, MakerLoan closes the reservation. It shows the due date so the assistant can tell the borrower.
2. When the item comes back, the assistant enters its ID and picks its condition. MakerLoan closes the loan. A Good item goes back to Available. A Damaged or Incomplete one goes to Out of service.
3. The manager or an assistant opens Item overview and filters on "overdue" to see who's late.

#### 4.3.3 Functional requirements

[modified] R07 (FR, F3): The system shall let a desk assistant check out an item by entering the item ID and the borrower's university ID. It shall record the borrower, the assistant, the check-out time and a due date set by BR-01. If the borrower has a reservation for that item, the reservation shall be closed as collected.
*Test:* check an item out to a student. The loan record shows all four values, and the due date matches BR-01 for students. Then check out a reserved item to the borrower who reserved it. The reservation shows as collected, and the borrower's BR-02 count goes up by one, not two.
*From the case:* staff don't know who has an item (BG1). *Prototype:* Desk check-out.
*Change (v2.0):* added the last sentence. Version 1.0 never closed a collected reservation. So it counted twice against BR-02, and it could be released later while the item was on loan.

R08 (FR, F3): The system shall let a desk assistant check in an item, recording the return time, a condition of Good, Damaged or Incomplete, and an optional note. A Good item shall become Available. A Damaged or Incomplete item shall become Out of service.
*Test:* check one item in as Good and another as Damaged with a note. The first is Available. The second is Out of service, and the note is saved.
*From the case:* check-in is in scope, and repairs beyond noting condition are not. *Prototype:* Desk check-in.

[modified] R09 (FR, F3): The system shall show desk assistants and the manager a list of every item with its status, current holder and due date. The list shall filter by status, category and overdue.
*Test:* filter on overdue. Only loans past their due date show up. A borrower account can't open this list.
*From the case:* BG1. *Prototype:* Item overview with filters.
*Change (v2.0):* split. The manager's CSV export is now R21 in F6. One requirement now owns every export.

R10 (C, F3): MakerLoan shall run as a web app in the browser, hosted by IT (2.4), on the desk PCs that are already there. It shall use only software with no licence fees and need no new hardware.
*Test:* the list of deployed components shows no paid licence, and the R07 and R08 desk flow works in a normal browser on one of the current desk PCs.
*From the case:* the budget is small and fixed, and IT does the hosting. *Prototype:* runs in a browser on free components (README).

[new] R24 (FR, F3): The system shall refuse a check-out, and name the reason, if it would take the borrower over the BR-02 limit. It shall also refuse if another borrower has reserved the item for a pickup date on or before this loan's due date (BR-01).
*Test:* (a) a student at the BR-02 maximum with no reservation for the item: refused, naming BR-02. (b) an item reserved by student A for today, checked out to student B: refused, saying it's reserved. (c) student A reserved an item for pickup in 3 days. Student B's BR-01 period is longer than 3 days, and B tries to check it out today: refused. (d) the item from (b) checked out to student A: works (R07).
*From the case:* check-out is in scope, and a reservation has to hold the item for the borrower who made it (BG1, BG2). *Prototype:* refusal message on Desk check-out.
*Change (v2.0):* new. 4.3.2 already said check-out checks BR-02, but no requirement did. And Appendix B let a reserved item go to anyone.

### 4.4 F4 Overdue handling

#### 4.4.1 Description and priority

Priority: High (BG3). We think most late returns happen because people forget. A reminder before the due date and regular notices after it should bring most items back, and no assistant has to type a single e-mail. Once a loan is overdue under BR-04, the borrower can't borrow again until the item is returned.

#### 4.4.2 Stimulus/response sequences

1. Every day MakerLoan checks due dates against BR-04 and sends whatever notices are due.
2. Once an item passes the BR-04 lost threshold, MakerLoan marks it Lost and tells the manager.
3. A borrower with a late item tries to reserve or borrow. MakerLoan says no and names BR-04.
4. The manager changes the student loan period in Rule settings. Loans from then on use the new value.

#### 4.4.3 Functional requirements

R11 (FR, F4): The system shall carry out each step of the BR-04 schedule for every open loan. That means sending the reminder and overdue notices to the borrower through the channel in 3.4, and, at the lost threshold, marking the item Lost and telling the manager. Each notice shall be logged with its loan, type and time.
*Test:* move the system clock across a loan's timeline. The notice log shows each BR-04 step on the right day, and the item turns Lost on the threshold day.
*From the case:* late items are chased by hand today (BG3). *Prototype:* Notice log with a fake clock.

R12 (FR, F4): The system shall refuse any new reservation or check-out for a borrower who has an overdue item, as BR-04 says, until that item is checked in.
*Test:* a borrower with one late item tries to reserve and to check out. Both are refused, naming BR-04. Once the late item is checked in, both work.
*From the case:* overdue handling is in scope (BG3). *Prototype:* refusal message on Reserve and Desk check-out.

R13 (NFR, F4): The values in BR-01 to BR-04 shall be stored as settings the manager can change on a settings screen. A change shall apply to loans and reservations made after it's saved, with no code change and no new deployment.
*Test:* change the student loan period on the settings screen. The next check-out uses the new value, an existing loan keeps its old due date, and no developer had to do anything.
*From the case:* loan periods, limits and overdue rules are left open, and Richter and Rossi may not agree on them. *Prototype:* Rule settings.

### 4.5 F5 Safety clearance (removed in version 2.0)

#### 4.5.1 Description and priority

Removed in version 2.0. Power tools were the only category that needed a briefing, and MakerLoan no longer lends them. People use them only in sessions the safety officer runs. So MakerLoan no longer records briefings or checks them at the desk (1.4, AS-6). The two requirements stay here with their original text, as the change rules ask.

#### 4.5.2 Stimulus/response sequences

None. The feature has been removed.

#### 4.5.3 Functional requirements

[deleted] R14 (FR, F5): The system shall let the safety officer record a safety briefing for a borrower, with the equipment category and the briefing date, and shall treat it as valid for the period in BR-05.
*Test:* record a briefing dated today. The borrower shows as cleared for that category. Record one dated before the BR-05 period: it shows as expired.
*From the case:* briefings are hard to check at the desk, and Okafor owns them (BG4). *Prototype:* Safety briefings.

[deleted] R15 (FR, F5): The system shall refuse a reservation or check-out of an item flagged safety-relevant (R01) when the borrower has no valid briefing for its category, and shall show the reason to the borrower or desk assistant.
*Test:* for a borrower who isn't cleared, reservation and check-out are both refused with the BR-05 message. After R14 records a briefing, both work.
*From the case:* BG4. *Prototype:* refusal message on Reserve and Desk check-out.

### 4.6 F6 Semester reports

#### 4.6.1 Description and priority

Priority: Medium (BG1, BG3). The case puts reports for the manager in scope. It asks what Richter would want to see at the end of a semester. It also asks which equipment is in highest demand, and when. Right now he'd have to count paper slips. F6 gives him four reports for any period he picks. The usage and demand reports tell him what to keep or buy more of. The overdue report shows whether F4 brings items back. The lost-and-damaged report gives Becker the asset numbers he needs for the finance register. The reports never name a borrower, so the manager can pass them on to finance and the user board.

#### 4.6.2 Stimulus/response sequences

1. The manager opens Reports and picks a start and end date, for example the first and last day of the winter semester. MakerLoan shows the usage, demand, overdue and lost-and-damaged reports for that period.
2. The manager clicks "Export CSV" on a report or on the item overview. MakerLoan downloads a file with the same rows as the screen.
3. A desk assistant or borrower tries to open Reports. MakerLoan says no.

#### 4.6.3 Functional requirements

[new] R16 (FR, F6): The system shall give the manager a Reports screen to pick a report period, with a start date and an end date. Every F6 report shall count only check-outs, reservations, due dates and status changes that fall inside that period. Only the manager shall be able to open the Reports screen.
*Test:* pick a period that leaves out a known loan. That loan isn't counted in any report. Widen the period and it is. Signed in as a desk assistant, and then as a borrower, Reports can't be opened.
*From the case:* reports for the manager are in scope, and the case asks about the end of a semester. *Prototype:* Reports, period picker.
*Change (v2.0):* new, part of F6.

[new] R17 (FR, F6): The system shall show a usage report. For each category, it shall give the number of check-outs in each calendar week of the report period, and in the whole period.
*Test:* seed 3 camera check-outs in week 2 and 1 in week 5, then pick a period that covers both. Cameras shows 3 in week 2, 1 in week 5 and 4 in total. A period that ends before week 5 shows 3 in total.
*From the case:* the case asks which equipment is in highest demand, and when (BG1). *Prototype:* Reports, Usage.
*Change (v2.0):* new, part of F6.

[new] R18 (FR, F6): The system shall show a demand report. It shall rank items by how many times each was reserved or checked out in the report period, highest first, and show each item's category. A check-out that collects a reservation shall count once.
*Test:* item A is reserved and then collected (1), and item B is checked out twice without a reservation (2). B ranks above A, and A's count is 1, not 2.
*From the case:* the case asks which equipment is in highest demand, and what Richter wants to see at the end of a semester. *Prototype:* Reports, Demand.
*Change (v2.0):* new, part of F6.

[new] R19 (FR, F6): The system shall show an overdue report. For each category, it shall give the number of loans due in the report period. It shall also give how many of those came back after their due date, and how many are still out.
*Test:* seed 4 laptop loans due in the period. One comes back on time, two come back late, and one is still out. Laptops shows 4 due, 2 late and 1 not returned.
*From the case:* BG3 is to reduce overdue and lost equipment, and this report shows whether F4 is working. *Prototype:* Reports, Overdue.
*Change (v2.0):* new, part of F6.

[new] R20 (FR, F6): The system shall show a lost-and-damaged report. It shall list every item that became Lost (R11) or Out of service (R08) in the report period. Each row shall show the item ID, name, category, finance asset number (3.3), new status, the date it changed and any check-in note.
*Test:* in the period, mark one item Lost through the BR-04 schedule and check another in as Damaged with a note. Both are listed with their asset numbers, and the Damaged one shows the note. An item that went Out of service before the period isn't listed.
*From the case:* Becker keeps the asset register. The case asks how MakerLoan relates to it, and what happens when items come back damaged (BG1, BG3). *Prototype:* Reports, Lost and damaged.
*Change (v2.0):* new, part of F6.

[new] R21 (FR, F6): The system shall let the manager export the item overview (R09), with its current filters, as a CSV file. It shall do the same for each of the R17 to R20 reports. Each file shall have the same rows and columns as the screen.
*Test:* filter the item overview on overdue and export it, then export each report. Each file opens in a spreadsheet and has exactly the rows shown on screen. A desk assistant sees no export button.
*From the case:* reports for the manager are in scope, and finance works in its own register. *Prototype:* "Export CSV" on Item overview and on each report.
*Change (v2.0):* new part split out of R09, now covering the reports too.

[new] R22 (NFR, F6): The R17 to R20 reports and their CSV files shall not contain any borrower's name or university ID.
*Test:* create loans for three named borrowers so that each report has data. Search every report screen and CSV file for their names and university IDs. None is found.
*From the case:* the reports go to the manager, finance and the user board. Rossi speaks for the borrowers whose data this is. A report about equipment doesn't need names, and the item overview (R09) already shows who has what. *Prototype:* Reports and their CSV files.
*Change (v2.0):* new, part of F6.

## 5. Other nonfunctional requirements

### 5.1 Performance requirements

See R03. Borrowers use search more than anything else, and it gets hammered in the first weeks of semester, so that's where we put a hard number. Reports are run a few times a semester by one person, so we haven't set a target for them.

### 5.2 Safety requirements

None in MakerLoan since version 2.0. Equipment that needs a safety briefing isn't lent through MakerLoan. It's only used in sessions the safety officer supervises (1.4, AS-6).

### 5.3 Security requirements

With R05 there are no local passwords. Who can do what follows the roles in 2.3. Only the manager edits items and settings (R01, R13) and opens and exports reports (R16, R21). Borrowers can't see anyone else's loans (see the R09 test). Reports don't name borrowers (R22).

### 5.4 Software quality attributes

Performance is covered by R03 and availability by R06. For maintainability, R13 lets the rule values change without touching code. New needs and notice channels get added as extensions, not edits (1.2, 3.4). R10 sets the architecture and keeps costs down: one browser-based web app on university hosting. Privacy is covered by R22.

### 5.5 Business rules

All the loan, limit, reservation and reminder values live here and nowhere else. They're our proposal and still need the client's OK (AS-4, Appendix C). After that, R13 lets the manager change them.

BR-01 Loan period. Students can take a take-home item for 7 days, staff for 14 days, and lecturers for 28 days. Makerspace-only items never leave the makerspace and have to be back the same day, by the time the desk closes, whoever borrows them.

BR-02 Items held at once. Loans and reservations together can't go over 3 for a student, 5 for staff, or 15 for a lecturer.

BR-03 Reservations. The pickup date can be up to 14 days ahead. The item is held until 12:00 on the day after the pickup date. After that the reservation is dropped.

BR-04 Overdue schedule. The borrower gets a reminder 1 day before the due date. If the item still isn't back 1 day after the due date, they get an overdue notice. From then on they can't reserve or check out anything new until it's returned. The overdue notice goes out again every 3 days after that. At 21 days past the due date, the item is marked Lost and the manager is told, and the manager lets finance know.

BR-05 Safety clearance. Removed in version 2.0 with F5. Its number is not reused.

## 6. Other requirements

None for this release.

## Appendix A: Glossary

- Borrower: a student, staff member or lecturer who reserves or borrows equipment.
- BR: business rule (5.5).
- Check-out / check-in: handing an item over at the desk / taking it back.
- CSV: a plain file of comma-separated values that opens in any spreadsheet.
- Lost: an item whose loan passed the lost threshold in BR-04 (R11).
- Makerspace-only item: an item you can only use inside the makerspace.
- Out of service: an item that came back Damaged or Incomplete. It isn't lent out until the manager changes its condition.
- Overdue: a loan that is past its due date. BR-04 says what happens and when.
- PDRE: the requirements method from lecture 8.
- Report period: the start and end date the manager picks on the Reports screen (R16). Every F6 report counts only what happened inside it.
- SSO: single sign-on with your university account.
- Supervised session: a workshop session run by the safety officer, where briefed participants use power tools. It's outside MakerLoan (1.4).
- Take-home item: an item that can leave the makerspace on loan.

## Appendix B: Analysis models

An item starts out Available when the manager adds it (R01). A reservation makes it Reserved (R04), and if nobody picks it up in time it goes back to Available (R23, BR-03). An item can't be checked out to anyone else if the loan would reach the pickup date of someone's reservation (R24). Checking it out, whether it was reserved or not, puts it On loan and closes any reservation it collects (R07). When it comes back, it's Available again if it's in Good condition, or Out of service if it's Damaged or Incomplete (R08). An Out of service item only becomes Available again once the manager sets its condition back to Good (R01). If a loan passes the lost threshold in BR-04, the item becomes Lost (R11). Should a Lost item turn up and come back in Good condition, checking it in makes it Available again (R08). Every change to Lost or Out of service shows up in the lost-and-damaged report for its period (R20).

## Appendix C: To be determined list

1. Richter still needs to approve the values in BR-01 to BR-04, after hearing Rossi (AS-4).
2. Finance needs to say whether they want a live link to the asset register in a later version (AS-5).

Closed in version 2.0: the old item on which categories besides power tools need a briefing no longer applies, because F5 was removed (AS-6). The old item on end-of-semester stats is now F6.
