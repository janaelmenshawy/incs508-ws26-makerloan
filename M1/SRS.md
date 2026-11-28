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

Some equipment can be used safely only after a safety briefing, and today the desk cannot easily check this (case: Problem). F4 lets the occupational safety officer record briefings. At check-out, it refuses loans of safety-flagged items to borrowers without a valid briefing. It also keeps a briefing record that cannot be changed and that serves as proof.

**Priority: High.** F4 directly serves **BG4** ("safety-relevant equipment is only used by people who are allowed to use it"). Missing it has a high penalty, because a person could be injured and the university is liable. Stakeholders: Ms. Grace Okafor (safety officer), loan desk student assistants, and borrowers.

#### 4.4.2 Stimulus/Response Sequences

| # | Stimulus | Response |
|---|---|---|
| 1 | The safety officer selects a borrower, a safety-flagged category and a briefing date, then submits. | The system validates the input (R10). It stores the briefing with the officer as recorder and shows it in the briefing register. |
| 2 | The safety officer submits a briefing date later than today. | The system rejects it with an error and stores nothing (R10). |
| 3 | A desk assistant checks out a safety-flagged item for a borrower who holds a valid briefing for that category (BR07). | The system allows the check-out (R11). |
| 4 | A desk assistant checks out a safety-flagged item for a borrower with no briefing, or whose latest briefing has expired (BR07). | The system refuses the check-out and states the reason: no briefing, or the date it expired (R11). |
| 5 | A borrower opens the briefing register. | The system shows only that borrower's briefings and their status, with no edit or delete controls (R12). |
| 6 | The date reaches the expiry date of a borrower's latest briefing (BR07). | The briefing shows as Expired, and sequence 4 applies from then on (R11). |

#### 4.4.3 Functional Requirements

| ID | Type | Requirement | Traces to case | Prototype |
|---|---|---|---|---|
| R10 | FR | The system shall let the safety officer record a safety briefing for a borrower (Student, Staff borrower or Lecturer) and a safety-flagged equipment category, storing borrower, category, briefing date and recording officer. It shall reject a briefing date later than the current date. | BG4; Problem bullet 4; stakeholder Ms. Okafor; First Question 4 ("who decides") | F4 tab → *Record a briefing* (`RecordBriefingForm.jsx`) |
| R11 | FR | At check-out, the system shall refuse a loan of a safety-flagged item unless the borrower holds a briefing for that item's category that is valid under BR07. The refusal shall state the reason: no briefing, or the date it expired. | BG4; Scope "Check-out and check-in at the desk" | F4 tab → *Check-out safety check* (`EligibilityCheck.jsx`); F3 check-out via `canCheckout` (`registerF4.js`, `safetyRules.js`) |
| R12 | NFR | Recorded briefings shall be append-only. No role can edit or delete one, and a renewal is recorded as a new briefing. Each borrower can view only their own briefings. | BG4; First Question 4 ("how is that proven") | F4 tab → *Briefing register* (`BriefingRegister.jsx`) |

**Verification:** each row of 4.4.2 is one acceptance test. They are listed as demo steps in `M1/prototype/README.md` ("F4 demo").

### 4.5 F5 Expiry, Overdue Reminders and Reports

## 5. Other Nonfunctional Requirements

### 5.1 Performance Requirements

### 5.2 Safety Requirements

### 5.3 Security Requirements

### 5.4 Software Quality Attributes

### 5.5 Business Rules

| ID | Business rule | Applied by |
|---|---|---|
| BR07 | **Safety briefing validity.** A safety briefing is valid from its briefing date until the day before the same date 12 months later. If that date does not exist, the last day of that month is used. When a borrower has several briefings for one category, only the latest counts. | R11 (F4) |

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
