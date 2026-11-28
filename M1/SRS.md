# Software Requirements Specification (SRS)
## for
# MakerLoan System 
### version 1.0 approved
### Authors: 
- jana elmenshawi
- ziad islam
- ahmed atef
- Habiba Khaled
- Amina Samer
- Fady Maher
- Valen George
### Customer: Mr. Jonas Richter
### November 28, 2026


## Revision History

| Name | Date | Reason for Changes | Version |
|---|---|---|---|
| | | | |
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

#### 4.4.1 Description and Priority

Some equipment, such as power tools and the soldering station, may only be used by people who have had a safety briefing. Right now the desk has no reliable way to check that. F4 lets Ms. Okafor record each briefing, makes the system refuse a check-out when the borrower's briefing is missing or out of date, and limits who can read the briefing records.

Priority: **High**. F4 is the only feature that serves BG4, and it is the one rule that cannot be left to the judgment of whoever is on desk duty.

Which items need a briefing is set per item with the "needs briefing" flag in the catalog (F1, R01). A briefing covers one equipment category, so a borrower who is briefed on power tools may borrow any power tool. How long a briefing stays valid is defined in BR07 (SRS 5.5).

#### 4.4.2 Stimulus/Response Sequences

| Stimulus | Response |
|---|---|
| The safety officer records that a borrower attended the briefing for a category on a date. | The system checks the inputs and stores the record with the officer's name. The record then appears in the briefing register. |
| A desk assistant starts a check-out of a flagged item for a borrower. | The system checks the borrower's latest briefing for that category against BR07 and either allows the check-out or refuses it with the reason. |
| A borrower opens their briefing page. | The system shows only that borrower's own briefings and the last day each one is valid. |

#### 4.4.3 Functional Requirements

| ID | Type | Requirement | Case source | Prototype |
|---|---|---|---|---|
| **R10** | FR | The system shall let the safety officer record that a borrower completed the safety briefing for one equipment category on a given date. The system shall reject the record if the recorder is not the safety officer, the person is not a borrower, the category has no flagged items, or the date is after today. | BG4; Left open: "which items need a safety briefing and how this is recorded"; Stakeholder Ms. Okafor | F4 tab → *Record a briefing* (`src/features/F4/RecordBriefingForm.jsx`) |
| **R11** | FR | The system shall refuse the check-out of an item flagged as needing a briefing unless the borrower's latest briefing for that item's category is valid under BR07, and shall show the reason for the refusal. | BG4; Problem: "difficult to check at the desk" | F4 tab → *Check-out safety check*; the same check is exposed to F3 as `canCheckout(item, user)` (`src/features/F4/registerF4.js`) |
| **R12** | NFR | The system shall show the full briefing register only to the safety officer and the makerspace manager. A borrower shall see only their own briefings. Other roles shall see no briefing records. | BG4; Stakeholders Ms. Okafor and borrowers | F4 tab → *Briefing register* / *My briefings* (`src/features/F4/BriefingRegister.jsx`) |

Notes for testing:
- R11 depends only on BR07 and on the item's flag. It does not apply loan limits or availability; those belong to F3.
- An item that is not flagged is never refused by R11.
- If an item's flag is removed in F1, its category drops out of the R10 category list. Existing records stay in the register.

### 4.5 F5 Expiry, Overdue Reminders and Reports

## 5. Other Nonfunctional Requirements

### 5.1 Performance Requirements

### 5.2 Safety Requirements

### 5.3 Security Requirements

### 5.4 Software Quality Attributes

### 5.5 Business Rules

| ID | Business rule | Used by |
|---|---|---|
| BR07 | **Briefing validity.** A safety briefing is valid from its briefing date up to and including the day before the same date 12 months later. If that date does not exist (for example 29 February), the last day of that month is used instead. If a borrower has more than one briefing for the same category, only the most recent one counts. | R11, R12 |

## 6. Other Requirements

## Appendix A: Glossary

## Appendix B: Analysis Models

## Appendix C: To Be Determined List

## 1.0. Introduction
### 1.1. Purpose 
This Software Requirements Specification (SRS) provides a detailed description of the MarkLoan system. It outlines the system's objectives, features, interfaces, requirements, and operational constraints. The document is intended to guide both stakeholders and developers by establishing a clear understanding of the system and its expected functionality.
### 1.2. Document Convensions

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
| **Desk Student Assistants** | Understand the check-in and check-out procedures performed at the makerspace desk. | Section 4.3 (F3) and Section 4.4 (F4). |
| **Prof. Hoffmann** | Review lecturer reservation functionality and the rules governing course reservations. | Section 4.2 (F2) and Section 5.5 (Business Rules), particularly BR05. |
| **Ms. Okafor** | Review requirements related to recording borrower briefings and determining access to safety-flagged equipment. | Section 4.4 (F4) and the related business rules in Section 5.5. |
| **Mr. Becker** | Review the system's link to the finance register and the related requirements. | Section 3.3 (Software Interfaces) and Section 4.1 (F1), including Requirement R03. |
| **University IT Staff** | Assess hosting, authentication, notification services, and external system integrations. | Sections 2.4, 2.5, 3.3, and 3.4. |
| **Development Team and Future Maintainers** | Design, implement, test, and maintain the system. | Section 4 (System Features) and Section 5.5 (Business Rules). |

### Suggested Reading Order

Readers who are new to the project should begin with **Section 1.4 (Product Scope)** to understand the objectives of the system. They should then review **Section 2.2 (Product Functions)**, followed by **Section 4 (System Features)**. Finally, they should consult **Section 5.5 (Business Rules)** and **Sections 3.3–3.4 (Interfaces)** to understand the rules and integrations that govern the system.

### 1.4. The Scope
