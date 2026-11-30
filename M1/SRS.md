# Software Requirements Specification (SRS)
## for
# MakerLoan System 
### version 1.0 approved
### Authors: 
- Jana Elmenshawi
- Ziad Islam
- Ahmed Atef
- Habiba Khaled
- Amina Samer
- Fady Maher
- Valen George
### Customer: Mr. Jonas Richter
### November 28, 2026


## Revision History

| Name | Date | Reason for Changes | Version |
|---|---|---|---|
|Jana Elmenshawi, Ziad Islam, Ahmed Atef, Habiba Khaled, Amina Samer, Fady Maher, Valen George |28-Nov-2026 |Initial approved release of the SRS document | 1.0 |
## Table of Content:
## 1. Introduction

### 1.1 Purpose

### 1.2 Document Conventions

### 1.3 Intended Audience and Reading Suggestions

### 1.4 Product Scope

### 1.5 References

## 2. Overall Description

### 2.1 Product Perspective

### 2.2 Product Functions

### 2.3 User Classes and Characteristics

### 2.4 Operating Environment

### 2.5 Design and Implementation Constraints

### 2.6 User Documentation

### 2.7 Assumptions and Dependencies

## 3. External Interface Requirements

### 3.1 User Interfaces

### 3.2 Hardware Interfaces

### 3.3 Software Interfaces

### 3.4 Communications Interfaces

## 4. System Features

### 4.1 F1 Equipment Catalog and Condition

### 4.2 F2 Availability and Reservations

### 4.3 F3 Sign-in and Desk Check-out/Check-in

### 4.4 F4 Safety Briefing Control

### 4.5 F5 Expiry, Overdue Reminders and Reports

## 5. Other Nonfunctional Requirements

### 5.1 Performance Requirements

### 5.2 Safety Requirements

### 5.3 Security Requirements

### 5.4 Software Quality Attributes

### 5.5 Business Rules

## 6. Other Requirements

## Appendix A: Glossary

## Appendix B: Analysis Models

## Appendix C: To Be Determined List

## 1. Introduction
### 1.1. Purpose 
This Software Requirements Specification (SRS) provides a detailed description of the MakerLoan system. It outlines the system's objectives, features, interfaces, requirements, and operational constraints. The document is intended to guide both stakeholders and developers by establishing a clear understanding of the system and its expected functionality.
### 1.2. Document Conventions

The following conventions are used throughout this Software Requirements Specification (SRS) to ensure consistency, traceability, and clarity.

- **ID Scheme**
  - Features are identified as **F1–F5**.
  - Requirements are identified as **R01–R15**.
  - Business rules are identified as **BR01–BR08**.
  - IDs are never renumbered. If a requirement is removed, the change is recorded in the revision history.

- **Requirement Types**
  - **FR (Functional Requirement):** Specifies a function or behavior that the system shall perform.
  - **NFR (Non-Functional Requirement):** Specifies a quality attribute or performance characteristic of the system.
  - **C (Constraint):** Specifies a restriction imposed on the system or its development.
  - Every requirement is assigned exactly one type.

- **Feature Organization**
  - Each requirement belongs to exactly one feature.
  - Each feature contains exactly three requirements.

- **Requirement Wording**
  - Requirements follow the PDRE principles 
  - Requirements are written using the standard format: *"The system shall..."*.

- **Business Rule References**
  - Requirements reference business rules using their IDs, for example **(BR01)**.
  - Business rule values are defined only in Section **5.5** and are not duplicated elsewhere in the document.

- **Cross-References**
  - References to other sections are written using the format **SRS x.x** (e.g., **SRS 3.3**).

- **Formatting**
  - Requirement, feature, and business rule identifiers are written in a consistent format (e.g., **R07**, **F3**, **BR04**).
  - Important terms are shown in **bold**.
  - Requirements are presented in structured tables.
### 1.3 Intended Audience and Reading Suggestions

This SRS is intended for stakeholders, developers, and academic evaluators involved in the MakerLoan system. Different readers may focus on different sections depending on their responsibilities and interests.

| Audience | Purpose | Recommended Sections |
|-----------|---------|---------------------|
| **Instructor and TA** | Evaluate and grade the project requirements and documentation quality. | Entire document, with particular attention to Section 4 (System Features) and the traceability tables. |
| **Mr. Richter (Client)** | Review and approve the project scope, assumptions, business rules, and overall system functionality. | Section 1.4 (Product Scope), Section 2.2 (Product Functions), Section 2.7 (Assumptions and Dependencies), Section 4 (System Features), Section 5.5 (Business Rules), and Appendix C (To-Be-Determined List). |
| **Desk Student Assistants** | Understand the check-in and check-out procedures performed at the Makerspace desk. | Section 4.3 (F3) and Section 4.4 (F4). |
| **Prof. Hoffmann** | Review lecturer reservation functionality and the rules governing course reservations. | Section 4.2 (F2) and Section 5.5 (Business Rules), particularly BR05. |
| **Ms. Okafor** | Review requirements related to recording borrower briefings and determining access to safety-flagged equipment. | Section 4.4 (F4) and the related business rules in Section 5.5. |
| **Mr. Becker** | Review the system's link to the finance register and the related requirements. | Section 3.3 (Software Interfaces) and Section 4.1 (F1), including Requirement R03. |
| **University IT Staff** | Assess hosting, authentication, notification services, and external system integrations. | Sections 2.4, 2.5, 3.3, and 3.4. |
| **Development Team and Future Maintainers** | Design, implement, test, and maintain the system. | Section 4 (System Features) and Section 5.5 (Business Rules). |

### Suggested Reading Order

Readers who are new to the project should begin with **Section 1.4 (Product Scope)** to understand the objectives of the system. They should then review **Section 2.2 (Product Functions)**, followed by **Section 4 (System Features)**. Finally, they should consult **Section 5.5 (Business Rules)** and **Sections 3.3–3.4 (Interfaces)** to understand the rules and integrations that govern the system.

### 1.4. Product Scope

MakerLoan is an equipment loan management system that addresses the problems of tracking borrowed equipment and maintaining accurate borrower records. 

The system supports four business goals.

- BG1: Know at any time where each item is.
- BG2: Allow borrowers to check availability and reserve equipment.
- BG3: Reduce overdue and lost equipment.
- BG4: Ensure safety-relevant equipment is used only by authorized borrowers.

The system supports BG1 by maintaining an Equipment Catalog that includes every item's Condition(F1) and report desk check-ins and check-outs (F3)

The system supports BG2 through an availability and reservation section (F2).

The system supports BG3 through  An Overdue List / Reminders screen. A Manager has a Report screen with a date range showing loans per category, the overdue count and the list of Damaged or Missing items. (F5). 

The system supports BG4 by providing a blocked state at check-out in case the user has no valid briefing for that category (F4).

**In scope:**

- Management of an equipment catalog, including equipment details and condition information.
- Display of equipment availability and support for equipment reservations.
- User authentication and desk-based equipment check-out and check-in processes.
- Verification of required safety briefing completion before equipment can be borrowed.
- Management of loan expiry dates and overdue items, including reminder notifications.
- Generation of reports for managers related to equipment inventory, loans, reservations, and overdue items.

**Out of scope:**

- Purchasing, procurement, or inventory acquisition of new equipment.
- Booking or scheduling of rooms, workspaces, or machines that remain within the Makerspace and are not loaned to users.
- Repair and maintenance management beyond recording and updating the condition of an item.
- Automatic synchronization with the finance register or external financial systems.
- Tracking, monitoring, or usage logging of Makerspace-only items that are not borrowed through the loan process.
---
This version focuses exclusively on the management of loanable equipment and the associated reservation, borrowing, return, overdue, and reporting processes.

### 1.5 References


| Ref | Document | Source |
|------|----------|---------|
| REF-01 | SRS Template IEEE| Course Material |
| REF-02 | MakerLoan Project Description | Course Material |
| REF-03 | INCS508 Project Requirements and Deliverables | Course Material |

## 2. Overall Description

### 2.1 Product Perspective

MakerLoan is a new equipment loan management system for the Makerspace. The current loan process is managed using paper loan slips and a shared spreadsheet maintained by student assistants at the loan desk. This process makes it very difficult to determine where an item is, who has borrowed it and when it's expected to be returned, it also allows for items to go missing. Students can't easily check equipment availability before visiting the Makerspace, overdue loans require manual follow-up, and verifying whether required safety briefings have been completed is difficult at the desk.
MakerLoan tackles all those problems rather than extending an existing software system. It provides a self-contained system for managing equipment records, reservations, loans, returns, overdue items, and reporting activities related to Makerspace equipment.
The system interacts with a small number of external systems. User authentication is performed through the university identity service, This enables users to access the system using their university accounts. Each equipment item stores a reference number from the finance department's asset register, which is entered manually. The system also uses the borrower's notification channel to send overdue reminders, as described in Section 3.4.
The primary user groups of MakerLoan are borrowers, desk assistants, Makerspace staff, safety officers, lecturers, and the Makerspace manager. The responsibilities and characteristics of these user groups are described in Section 2.3.

### 2.2 Product Functions

The system's overall function includes knowing where items are at all times, letting borrowers check and reserve items, controlling who can borrow safety equipment and handling overdue items and reports.
**The system features:**
- F1: Equipment Catalog and Condition - this feature aims to allow Makerspace staff to create equipment, manage them through a list containing all equipment including their condition (Good, Damaged, Missing) and a note, the system also stores on each item the reference number of the university's official asset register. This contributes to the first business goal, this feature also contains Requirements (R01-R03)
- F2: Availability and Reservations - this feature aims to show a signed-in borrower whether an item is available on a chosen date, allow a student/ staff member to reserve an available take-home item for pickup and allows lecturers to reserve a quantity of items of one category for a course date range. This feature satisfies business goal two and contains the Requirements (R04-R06)
- F3: Sign-in and Desk Check-out/Check-in - this feature allows the system to identify every user through their university's identity service, allows a desk assistant to check out and check in an item to/from a borrower by item id and borrower id.This feature contributes to business goal one and contains the Requirements (R07-R09)
- F4: Safety Briefing Control - this feature allows refusal of check-out of a safety-flagged item to a borrower without a valid briefing, allows a safety officer to record a briefing for a borrower and equipment category, the system also refuses access to briefing records and loan histories if the user's role isn't a desk assistant, safety officer or a manager. This feature achieves business goal 4 and includes requirements (R10-R12)
- F5: Expiry, Overdue Reminders and Reports - this feature allows the cancellation of a reservation if the item isn't collected by the deadline and makes the item available again, allows sending each borrower reminders through the notification channel, allows managers to generate a report of loans per category for a chosen date. This feature contributes to both business goals 3 and 1 and contains requirements (R13-R15)
**Why those features where chosen**
The five selected features were prioritized because they address the main problems identified in the current loan process and collectively satisfy business goals BG1-BG4. They support the needs of borrowers, desk assistants, Makerspace staff, safety officers, lecturers, managers, and University IT while covering the core activities of equipment management, reservations, lending, safety compliance, and reporting. Requirements related to finance register synchronization, Makerspace-only item tracking, equipment procurement, room booking, and repair management weren't included as features because they fall outside the defined scope of this version of MakerLoan. The selected features focus exclusively on managing loanable equipment and the associated lending process.

### 2.3 User Classes and Characteristics

This system includes several user classes with various rights and one person may belong to one or more of them.
| User Class | Role in the System | Main Features | Characteristics and Data Access |
|------------|-------------------|---------------|---------------------------------|
| Student Borrower | Searches for equipment, makes reservations, and borrows items. | F2, F3 | Uses the system to find available equipment and make reservations. |
| Staff Borrower | Uses the system to reserve and borrow equipment. Loan periods differ by borrower type (BR06). | F2, F3 | Similar usage to student borrowers. |
| Lecturer (e.g., Prof. Hoffmann) | Reserves equipment for teaching activities and borrows equipment. | F2 (R06), F3 | May reserve multiple items for a course. |
| Desk Assistant | Handles equipment check-out and check-in. | F3, F4 | Can view loan records, briefing records, and refusal reasons during the lending process. |
| Makerspace Staff | Maintains equipment information and records item condition. | F1 | Responsible for keeping catalog information up to date. |
| Safety Officer (e.g., Ms. Okafor) | Records safety briefing completion. | F4 (R11) | Maintains safety briefing records. |
| Manager (e.g., Mr. Richter) | Reviews system activity and generates reports. | F5 (R15) | Has access to reports, overdue information, loan histories, and briefing records. |

### Other Stakeholders

| Stakeholder | Interest in the System |
|------------|-----------------------|
| Mr. Richter (Client) | Defines the system requirements and uses management reports. |
| Mr. Becker (Finance Department) | Requires equipment to be linked to a finance register reference number (R03). |
| University IT | Provides the university identity service used for sign-in (R07). |
| Mr. Rossi (Student Representative) | Represents the interests of student borrowers. |

### 2.4 Operating Environment

Users can use this system through a web browser on university or personal devices. Desk assistants use it at the loan desk. Hosting is owned by the University IT and has not been decided yet and is listed in Appendix C, The system depends on the university identity service to sign users in and a notification channel for reminders. A prototype of this system is currently available it's a browser-based demonstration with mock data, it runs in a web browser with mock data and no backend. 

### 2.5 Design and Implementation Constraints

This section lists the fixed limits that shape how MakerLoan is designed and built.

- Borrowers are students and staff who already have university accounts .The sign-in uses the university identity service and are identified only through the identity service with no separate passwords (R07).
- The finance department already keeps a register of the university's assets. The register reference is entered by hand no automatic exchange of data is included (R03). Items carry only a reference number to them.
- The budget is small and fixed for this financial year, so the design can favor simple solutions over custom infrastructure.
- The University IT has not decided the hosting rules yet refer to Appendix C for more information.

### 2.6 User Documentation

This section lists the help material that comes with MakerLoan. The prototype comes with a README file and a short guide to running and demonstrating it for the instructors.

### 2.7 Assumptions and Dependencies

This section lists assumptions made by the team and external dependencies on which MakerLoan relies. All assumptions will be confirmed with the client Mr.Richter.

#### Assumptions

- **A1.** The business rule values defined in BR01-BR08 are team assumptions and may be adjusted following client feedback (Section 5.5).
- **A2.** Makerspace opening hours are fixed and known by staff, and are used when applying reservation collection rules (BR04).
- **A3.** The use of Makerspace-only items is not tracked by MakerLoan because these items are outside the project scope (Section 1.4).
- **A4.** Equipment availability is checked for a selected date only and does not consider the requested loan duration when determining availability (R04).
- **A5.** Borrowers may reserve equipment that requires a safety briefing; briefing status is checked only during check-out (R10).
- **A6.** Users access MakerLoan through a web browser on either university-provided or personal devices (Section 2.4).
- **A7.** Reminder notifications are delivered using the notification channel described in Section 3.4.
- **A8.** The finance register reference number entered for an item is assumed to match a valid entry in the finance department's asset register (R03).
- **A9.** The user receives the notifications through email.
- **A10.** Borrower identity, loan history and briefing records are assumed to be sensitive data.
#### Dependencies

- **D1.** The university identity service provided by University IT is required for user authentication (R07, Section 3.3).
- **D2.** The finance department's asset register is required as the source of reference numbers recorded for equipment items (R03, Section 3.3).
- **D3.** The selected notification channel is required for sending overdue reminders to borrowers (R14, Section 3.4).
- **D4.** MakerLoan depends on infrastructure provided or approved by University IT for system deployment and hosting. The final hosting arrangement remains undecided and is documented in Appendix C.

## 3. External Interface Requirements

### 3.1 User Interfaces
The user interacts with MakerLoan on screen through a web browser. The prototype is a browser-based demonstration with mock data. It includes a role switcher with the roles from 2.3, each role sees the screens for its own tasks. The prototype contains 5 main screens:

- F1: item form and item detail (R01-R03)
- F2: availability view, reservation form and lecturer course reservation (R04-R06)
- F3: login, check-out and check-in (R07-R09)
- F4: briefing records, the blocked check-out state and role-based views (R10-R12)
- F5: reservation list, overdue and reminders, and the manager report (R13-R15)

The prototype can be found in M1/prototype and the README file explains how to run it.

### 3.2 Hardware Interfaces

This version has no hardware interfaces. It runs in a web browser. It needs no special hardware of its own and uses only the standard devices users already have. R08 and R09 identify items and borrowers by ID so there are no barcode scanners, card readers or printers needed.

### 3.3 Software Interfaces

- The university identity service : run by the University IT and holds the accounts that borrowers already have. MakerLoan uses it to identify every user (R07) and stores no separate passwords. The university identity service provides the user ID, name, university email and user class (student, staff, lecturer, desk assistant, safety officer, manager).
- The finance department's asset register : It's kept by the finance department. MakerLoan holds only the register's reference number for each item, entered by hand by staff (R03). There is no automatic exchange of data in either direction.
- Notification channel (more information in SRS 3.4)

The protocol and the exact user data the service provides are to be confirmed with University IT

### 3.4 Communications Interfaces

**The notification channel:**
Reminders are sent by email to the borrower's university address. The prototype shows them in an on-screen log instead. They are sent on the days defined in BR08.
**Web access:**
Users reach MakerLoan over the web through a browser.
## 4. System Features

### 4.1 F1 Equipment Catalog and Condition


#### Description
The Equipment Catalog and Condition feature allows Makerspace staff to create and maintain equipment records, record equipment condition information, and associate equipment with the university asset register.
#### Priority
High

| ID | Type | Requirement |
|----|------|-------------|
| R01 | FR | The system shall allow Makerspace staff to create and edit an equipment item with a unique item ID, name, category, loan type (BR01) and a safety-briefing flag (yes/no). |
| R02 | FR | The system shall allow Makerspace staff to set an item's condition to Good, Damaged or Missing and attach a free-text note. |
| R03 | C | The system shall store on each item the reference number of the university's official asset register, entered manually by staff, and shall not exchange data with that register automatically. |
#### Functional Requirements Details

##### R01
**Requirement Type:** Functional Requirement (FR)

**Description:**
The system shall allow Makerspace staff to create and edit an equipment item with a unique item ID, name, category, loan type (BR01) and a safety-briefing flag (yes/no).

**Rationale:**
The Makerspace requires a single equipment catalogue that acts as the authoritative source of equipment information. Creation and editing are restricted to Makerspace staff responsible for maintaining the catalogue.

**Acceptance Criteria:**
Given a Makerspace staff user is signed in and item ID "DRILL-01" does not exist,
When the user submits the Item Form,
Then the item shall be stored and displayed in the catalogue.

Given an item with ID "DRILL-01" already exists,
When the user attempts to create another item with the same ID,
Then the system shall display a duplicate-ID error and shall not save the item.

---

##### R02
**Requirement Type:** Functional Requirement (FR)

**Description:**
The system shall allow Makerspace staff to set an item's condition to Good, Damaged or Missing and attach a free-text note.

**Rationale:**
The project scope limits repair functionality to recording equipment condition rather than managing repairs.

**Acceptance Criteria:**
Given an item with condition "Good",
When the user changes the condition to "Damaged" and enters a note,
Then the system shall store and display the updated condition and note.

---

##### R03
**Requirement Type:** Constraint (C)

**Description:**
The system shall store on each item the reference number of the university's official asset register, entered manually by staff, and shall not exchange data with that register automatically.

**Rationale:**
The university requires equipment items to be associated with their official finance asset register reference number while avoiding unnecessary external system dependencies.

**Acceptance Criteria:**
- Given a Makerspace staff user is editing an item, When the user enters the asset register reference number and saves the item,
Then the system shall store the reference number with the item.
- Given an item has an asset register reference number,
When the item is viewed, Then the stored reference number shall be displayed.


### 4.2 F2 Availability and Reservations

#### Description
The Availability and Reservations feature allows signed-in borrowers to check equipment availability for a chosen date, enables students and staff members to reserve available Take-home equipment within defined advance windows and limits, and allows lecturers to place bulk course reservations for instructional needs.

#### Priority
High

| ID | Type | Requirement |
|----|------|-------------|
| R04 | FR | The system shall show a signed-in borrower whether an item is available on a chosen date, where available means condition Good and no loan or reservation overlapping that date. |
| R05 | FR | The system shall allow a student or staff member to reserve an available Take-home item for a pickup date within the BR02 window, up to the BR03 limit. |
| R06 | FR | The system shall allow a lecturer to reserve a quantity of items of one category for a course date range within the BR05 limits. |

#### Functional Requirements Details

##### R04
**Requirement Type:** Functional Requirement (FR)

**Description:**
The system shall show a signed-in borrower whether an item is available on a chosen date, where available means condition Good and no loan or reservation overlapping that date.

**Rationale:**
Currently, borrowers frequently visit the loan desk only to find that required equipment is damaged or already on loan. Providing clear availability status on a selected date allows borrowers to plan ahead and eliminates unnecessary desk visits (BG2). A single consistent definition of availability ensures predictability across the system.

**Acceptance Criteria:**
Given an equipment item with condition "Good" and no active loan or reservation on the selected date,
When a signed-in borrower selects the date in the availability view,
Then the system shall display the item as "Available".

Given an equipment item whose condition is "Damaged" or "Missing", or that has an active loan or reservation on the selected date,
When a signed-in borrower selects the date in the availability view,
Then the system shall display the item as "Unavailable" along with the specific reason.

---

##### R05
**Requirement Type:** Functional Requirement (FR)

**Description:**
The system shall allow a student or staff member to reserve an available Take-home item for a pickup date within the BR02 window, up to the BR03 limit.

**Rationale:**
Allowing open-ended reservations causes equipment to be locked up indefinitely without being collected. Restricting individual reservations to Take-home items, enforcing a maximum 7-day advance booking window (BR02), and capping active reservations at 3 per borrower (BR03) prevents hoarding and ensures fair equipment distribution among borrowers (BG2).

**Acceptance Criteria:**
Given a signed-in student or staff borrower with fewer than 3 active reservations and an available Take-home item,
When the borrower submits a reservation with a pickup date at most 7 days after the reservation date (BR02),
Then the system shall create the reservation with status "Active" and record the reservation against the borrower's account.

Given a signed-in student or staff borrower,
When the borrower selects a pickup date more than 7 days ahead or already holds 3 active reservations (BR03),
Then the system shall reject the reservation and display an error message explaining the violated limit.

---

##### R06
**Requirement Type:** Functional Requirement (FR)

**Description:**
The system shall allow a lecturer to reserve a quantity of items of one category for a course date range within the BR05 limits.

**Rationale:**
Lecturers require guaranteed sets of equipment for scheduled courses and laboratory sessions. Defining structured course reservations with explicit boundaries—a single category, at most 10 units, maximum duration of 4 weeks, and placed at most 3 months in advance (BR05)—supports instructional planning without allowing unrestricted reservations to exhaust Makerspace inventory (BG2).

**Acceptance Criteria:**
Given a signed-in lecturer,
When the lecturer submits a course reservation for one equipment category, up to 10 units, for a duration of at most 4 weeks, and with a start date within 3 months of the reservation date (BR05),
Then the system shall record the course reservation with status "Active".

Given a signed-in lecturer,
When the lecturer attempts to reserve more than 10 units, a duration exceeding 4 weeks, or a date range starting more than 3 months ahead,
Then the system shall reject the reservation and display an error specifying which BR05 limit was exceeded.


### 4.3 F3 Sign-in and Desk Check-out/Check-in

### 4.4 F4 Safety Briefing Control

### 4.5 F5 Expiry, Overdue Reminders and Reports
#### Description
The Expiry, Overdue Reminders and Reports feature handles reservations that are not collected on time, sends reminders to borrowers about returning items, and allows the manager to generate reports showing loans, overdue returns, and items that are Damaged or Missing.

#### Priority
High

| ID | Type | Requirement |
|----|------|-------------|
| R13 | FR | The system shall cancel a reservation not collected by the BR04 deadline and make the item available again. |
| R14 | FR | The system shall send each borrower the BR08 reminders through the borrower's notification channel (SRS 3.4). |
| R15 | FR | The system shall allow the manager to generate, for a chosen date range, a report of loans per category, the number of overdue returns, and the items marked Damaged or Missing. |

#### Functional Requirements Details

##### R13
**Requirement Type:** Functional Requirement (FR)

**Description:**

The system shall automatically cancel a reservation if the borrower does not collect the item before the BR04 deadline and make the item available for other borrowers.

**Rationale:**

When a borrower does not collect a reserved item on time, the item remains unavailable to others. Since staff may not always notice these cases, automatically cancelling expired reservations helps keep the item's availability updated and avoids the need for staff to check manually (BG1, BG2).

**Acceptance Criteria:**

Given a reservation for a Take-home item that has not been collected,

When the BR04 deadline on the pickup day passes,

Then the reservation status changes to Expired and the item becomes available again.

Given a reservation that has already been collected,

When the BR04 deadline passes,

Then the reservation isn't expired and the item remains unavailable.

---

##### R14
**Requirement Type:** Functional Requirement (FR)

**Description:**

The system shall send borrowers the reminders defined in BR08 through email to their university email addresses (SRS 3.4).

**Rationale:**

Currently, staff have to follow up with borrowers manually when items are overdue. Sending automatic reminders before and after the due date helps borrowers remember to return items on time and reduces the number of overdue or lost items without requiring staff to contact each borrower manually (BG3).

**Acceptance Criteria:**

Given a loan that has not been returned,

When one of the reminder days defined in BR08 is reached,

Then the system sends a reminder to the borrower through the notification channel specified in SRS 3.4 and saves it in the reminder log.

Given a loan that has already been returned,

When another reminder day defined in BR08 is reached,

Then the system does not send any further reminders for that loan.

---

##### R15
**Requirement Type:** Functional Requirement (FR)

**Description:**

The system shall allow the manager to generate a report for a selected date range. The report shall show the number of loans per category, the number of overdue returns, and the items marked as Damaged or Missing.

**Rationale:**

The manager requires reporting information about equipment usage, overdue returns, and damaged or missing items to support oversight of the Makerspace.

**Acceptance Criteria:**

Given a manager who is signed in and loans recorded within a selected date range,

When the manager selects the date range and generates the report,

Then the system displays the number of loans per category, the number of overdue returns, and a list of items marked as Damaged or Missing.

Given a selected date range with no recorded loans,

When the manager generates the report,

Then the system displays that no loans were found for the selected period.

## 5. Other Nonfunctional Requirements

### 5.1 Performance Requirements

No performance requirements are specified in this version since the expected number of users, items and loans has not been defined by the client.

### 5.2 Safety Requirements

This version has no separate safety requirements. The software controls no equipment. Access to safety-flagged equipment is controlled by F4 in SRS 4.4.
Check out is refused without valid briefing (R10).
The staff mark items as safety-flagged, and the safety officer records who has been briefed.

### 5.3 Security Requirements

Authentication: Every user is identified through the university identity service, and MakerLoan stores no separate passwords (R07), described in SRS 3.3.
Access to sensitive data: Briefing records and loan histories are restricted to the desk assistant, the safety officer and the manager. This is R12 in SRS 4.4.
Sensitive data: Borrower identity, loan history and briefing records are sensitive data.

No further security measures are specified in this version, such as encryption, audit logging or data retention. Hosting is undecided, so these depend on University IT.

### 5.4 Software Quality Attributes

No separate quality attributes are specified in this version, as the client hasn't defined targets for things like availability, usability or response times.

R12 (a non-functional requirement) covers restricted access to briefing records and loan histories, verified by an access test per role.

Availability expectations, usability goals for desk assistants and borrowers, and maintainability are all unspecified and are listed in Appendix C to be confirmed with Mr. Richter.

### 5.5 Business Rules

| ID | Business Rule | Used By |
|----|---------------|---------|
| BR01 | Loan type is either **Take-home** or **Makerspace-only**. | R01 |
| BR02 | A pickup date may be at most 7 days after the reservation date. | R05 |
| BR03 | A borrower may hold at most 3 active reservations. | R05 |
| BR04 | An uncollected reservation expires 2 hours after the desk opens on the pickup day. | R13 |
| BR05 | A course reservation covers one category, at most 10 units, for at most 4 weeks, and may be made at most 3 months in advance. | R06 |
| BR06 | Due date determination follows the first matching rule: lecturer course loan → course end date; staff borrower → 14 days; student borrower → 7 days. | R08 |
| BR07 | A safety briefing remains valid for 12 months for each equipment category. | R10 |
| BR08 | Reminder notifications are sent 1 day before the due date and on each of the 3 days following the due date. | R14 |

The values in this table are team assumptions pending confirmation with Mr. Richter.

## 6. Other Requirements

No additional requirements have been identified for this version of MakerLoan.

## Appendix A: Glossary
| Term | Definition |
|---|---|
| Active Reservation | A reservation that is still waiting to be collected and has not been cancelled or expired and has not been converted into a loan. |
| Asset Register | An external system that stores official records of Makerspace equipment and inventory |
|Borrower |A person who's authorized to borrow items from the system including students, lecturers and staff members. |
|Briefing | Training provided for an equipment category to confirm safe and correct use.|
|Category | A group of items that share the same characteristics or borrowing rules. |
| Check-in | The process of returning a borrowed item to the Makerspace. |
|Check-out | The process of issuing an item to a borrower.|
|Condition | The recorded state of an item, can be good, missing or damaged. |
|Desk Assistant | one of Makerspace's staff members who's responsible for routine loaning and reservation activities.|
|Expired Reservation | A reservation that's no longer available because it was not collected within the allowed period of time. |
|Loan |The record of an item being issued to a borrower for a limited period. |
|MakerSpace Staff|	staff members who are responsible for operating, supporting, and administering Makerspace services.|
 |MakerSpace-only| An item that may only be used within the Makerspace but can't be checked out.|
|Notification Channel | A communication method used to send messages, reminders, or alerts to users|
| Overdue | the status of a loan whose due date has passed and has not yet been checked in. |
| Safety Officer |	A staff member responsible for approving, monitoring, and enforcing safety-related procedures. |
|Safety-flagged Item|	An item that requires additional safety controls, authorization, or training before use. |
| University Identity Service| The external authentication service used to verify user identities and access rights.

## Appendix B: Analysis Models

No analysis models are included in this SRS.

## Appendix C: To Be Determined List


| ID | Item | Reason |
|----|------|--------|
| TBD-01 | Final hosting environment approved by University IT | University IT has not yet decided the hosting arrangement for MakerLoan (Sections 2.4, 2.5, D4). |
| TBD-02 | Authentication protocol details provided by the University Identity Service | The exact details and data fields supplied by the service have not yet been confirmed (Section 3.3). |
| TBD-03 | Availability, usability, and maintainability targets | The client has not defined measurable quality attribute goals (Section 5.4). |
| TBD-04 | Confirmation of business rule values BR01-BR08 | Current values are team assumptions pending client approval (Assumption A1). |
| TBD-05 | Final notification service implementation | The prototype uses an on-screen log, while the production version is expected to use email (Sections 2.7, 3.4). |
