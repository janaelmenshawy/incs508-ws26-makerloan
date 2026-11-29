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
#### Description
The Equipment Catalog and Condition feature allows makerspace staff to create and maintain equipment records, record equipment condition information, and associate equipment with the university asset register.
#### Priority
High

| ID | Type | Requirement |
|----|------|-------------|
| R01 | FR | The system shall allow makerspace staff to create and edit an equipment item with a unique item ID, name, category, loan type (BR01) and a safety-briefing flag (yes/no). |
| R02 | FR | The system shall allow makerspace staff to set an item's condition to Good, Damaged or Missing and attach a free-text note. |
| R03 | C | The system shall store on each item the reference number of the university's official asset register, entered manually by staff, and shall not exchange data with that register automatically. |
#### Functional Requirements Details

##### R01
**Requirement Type:** Functional Requirement (FR)

**Description:**
The system shall allow makerspace staff to create and edit an equipment item with a unique item ID, name, category, loan type (BR01) and a safety-briefing flag (yes/no).

**Rationale:**
The makerspace requires a single equipment catalogue that acts as the authoritative source of equipment information. Creation and editing are restricted to makerspace staff responsible for maintaining the catalogue.

**Acceptance Criteria:**
Given a makerspace staff user is signed in and item ID "DRILL-01" does not exist,
When the user submits the Item Form,
Then the item shall be stored and displayed in the catalogue.

Given an item with ID "DRILL-01" already exists,
When the user attempts to create another item with the same ID,
Then the system shall display a duplicate-ID error and shall not save the item.

---

##### R02
**Requirement Type:** Functional Requirement (FR)

**Description:**
The system shall allow makerspace staff to set an item's condition to Good, Damaged or Missing and attach a free-text note.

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
Given a makerspace staff user is editing an item,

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

| ID | Business Rule |
|----|---------------|
| BR01 | Loan type shall be either "Take-home" or "Makerspace-only". |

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
