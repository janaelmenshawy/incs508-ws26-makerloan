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

Some equipment is only safe to use after a safety briefing, and today the desk has no easy way to check who has had one (case: Problem). F4 lets the occupational safety officer record briefings. At check-out, the system refuses a safety-flagged item to any borrower without a valid briefing. Briefing records cannot be changed, so they also serve as proof.

Priority: High. F4 supports BG4: "safety-relevant equipment is only used by people who are allowed to use it." Without F4, someone could get hurt and the university would be liable, so the penalty for leaving it out is high. The stakeholders are Ms. Grace Okafor (safety officer), the loan desk student assistants and the borrowers.

#### 4.4.2 Stimulus/Response Sequences

| # | Stimulus | Response |
|---|---|---|
| 1 | The safety officer picks a borrower, a safety-flagged category and a briefing date, then submits. | The system checks the input (R10), saves the briefing with the officer as the recorder, and shows it in the briefing register. |
| 2 | The safety officer enters a briefing date later than today. | The system shows an error and saves nothing (R10). |
| 3 | A desk assistant checks out a safety-flagged item to a borrower who has a valid briefing for that category (BR07). | The system allows the check-out (R11). |
| 4 | A desk assistant checks out a safety-flagged item to a borrower who has no briefing, or whose latest briefing has expired (BR07). | The system refuses the check-out and says why: the borrower has no briefing, or the briefing expired on a given date (R11). |
| 5 | A borrower opens the briefing register. | The system shows only that borrower's briefings and their status. There are no edit or delete buttons (R12). |
| 6 | A borrower's latest briefing reaches its expiry date (BR07). | The briefing shows as Expired, and from then on row 4 applies (R11). |

#### 4.4.3 Functional Requirements

| ID | Type | Requirement | Traces to case | Prototype |
|---|---|---|---|---|
| R10 | FR | The system shall let the safety officer record a safety briefing for a borrower (Student, Staff borrower or Lecturer) in a safety-flagged equipment category. It shall save the borrower, the category, the briefing date and the officer who recorded it. It shall reject a briefing date later than today. | BG4; Problem bullet 4; stakeholder Ms. Okafor; First Question 4 ("who decides") | F4 tab, *Record a briefing* (`RecordBriefingForm.jsx`) |
| R11 | FR | At check-out, the system shall refuse to lend a safety-flagged item unless the borrower has a valid briefing (BR07) for that item's category. The refusal shall say why: the borrower has no briefing, or the briefing expired on a given date. | BG4; Scope "Check-out and check-in at the desk" | F4 tab, *Check-out safety check* (`EligibilityCheck.jsx`); F3 check-out calls `canCheckout` (`registerF4.js`, `safetyRules.js`) |
| R12 | NFR | No role shall be able to edit or delete a recorded briefing. A renewal shall be saved as a new briefing. Each borrower shall see only their own briefings. | BG4; First Question 4 ("how is that proven") | F4 tab, *Briefing register* (`BriefingRegister.jsx`) |

Each row of 4.4.2 is one acceptance test. The same steps appear in the "F4 demo" table in `M1/prototype/README.md`.

### 4.5 F5 Expiry, Overdue Reminders and Reports

## 5. Other Nonfunctional Requirements

### 5.1 Performance Requirements

### 5.2 Safety Requirements

### 5.3 Security Requirements

### 5.4 Software Quality Attributes

### 5.5 Business Rules

| ID | Business rule | Applied by |
|---|---|---|
| BR07 | Safety briefing validity. A briefing is valid from its briefing date until the day before the same date 12 months later. If that month has no such date (for example 29 February), the last day of the month is used instead. If a borrower has several briefings for one category, only the latest one counts. | R11 (F4) |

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
