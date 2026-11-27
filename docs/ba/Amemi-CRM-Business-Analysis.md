# Amemi CRM: Business Analysis Document

**End-to-End Salesforce CRM Transformation for Music Label Operations and Studio Management**

| | |
|---|---|
| Author | Cindy Amelia Putri |
| Role | Salesforce Business Analyst and builder |
| Platform | Salesforce Platform, Developer Edition (Lightning Experience) |
| Version | 1.0, November 2026 |
| Source code | `amemi-records-crm` (Salesforce DX project) |

> **About this document.** Amemi Records is a fictional independent music label. All people, artists, songs and
> figures are fictional, and the discovery interviews in Milestone 2 are simulated, in the same way as the capstone
> projects of the LastMile Salesforce Business Analyst program. I built and tested everything in Milestones 4 to 8 in
> a Salesforce org, and each item names the metadata file that implements it.

---

## Document Overview

### Purpose

This document records the business analysis behind Amemi CRM, from the label's first problems to the tested
solution. You can follow each business need as it turns into a requirement, a user story, a Salesforce component
and a passed test.

### Structure

The document follows the eight-milestone Work Breakdown Structure (WBS) of the LastMile Salesforce Business Analyst
capstone. Milestone 8 adds testing, traceability and lessons learned from the WBS of the program's project-delivery
capstone, because I built and tested the Amemi solution in addition to designing it.

| WBS milestone | Tasks |
|---|---|
| M1. Project Initiation and Stakeholder Analysis | 1.1 Project Charter, 1.2 Stakeholder Identification, 1.3 Stakeholder Analysis Matrix, 1.4 Business Objectives |
| M2. Current State Assessment and Requirements Gathering | 2.1 Process Mapping, 2.2 Stakeholder Interviews, 2.3 Requirements Documentation, 2.4 User Stories |
| M3. Future State Process Design | 3.1 Salesforce Process Design, 3.2 Process Flow Diagrams, 3.3 Gap Analysis |
| M4. Data Model Design | 4.1 Objects, 4.2 Fields, 4.3 Relationships, 4.4 Implementation |
| M5. Security Model and Access Control | 5.1 Role Hierarchy, 5.2 Profiles and Permission Sets, 5.3 Sharing, 5.4 Implementation |
| M6. Automation Design | 6.1 Automation Design, 6.2 Workflow Documentation, 6.3 Error Handling, 6.4 Implementation |
| M7. Reporting and Analytics Design | 7.1 Reports, 7.2 Dashboard, 7.3 Visualization Strategy |
| M8. Governance, Testing and Implementation Strategy | 8.1 Governance, 8.2 Testing and UAT, 8.3 Traceability Matrix, 8.4 User Adoption, 8.5 Implementation Plan, 8.6 Lessons Learned |

The analysis uses the techniques taught in the program. Milestone 1 sets the scope with a project charter and maps
stakeholders on a Power Interest Matrix. Milestone 2 gathers needs through simulated interviews, draws the current
process as a swimlane, and writes business, functional and non-functional requirements, followed by user stories
checked against INVEST with Given/When/Then acceptance criteria. Milestone 3 draws the future process and compares
it with the current one in a gap analysis. Milestones 4 to 7 design the data model, security, automation and
reports. Milestone 8 closes the loop with user acceptance testing and a requirements traceability matrix.

---

## M1. Project Initiation and Stakeholder Analysis

### 1.1 Project Charter

#### 1.1.1 Project Overview

Amemi Records is a small independent music label. It manages a roster of solo artists and bands, produces their
songs and albums, and runs its own recording studio with three rooms: a Vocal Booth, a Live Room and Control
Room A. The studio is also the label's main source of operating income, because artists pay for recording, mixing
and mastering time.

As the roster grew, the team kept working through chat groups and shared spreadsheets. Artists send studio requests
by chat, the Sales Manager keeps the schedule in one spreadsheet and artist details in another, and song progress
stays in the heads of the people involved. The label owner decided to move these operations to one Salesforce CRM,
called **Amemi CRM**.

#### 1.1.2 Problem Statement

The label cannot see or control its studio schedule, artist data and production progress in one place. Staff
confirm studio requests by hand, so two artists can end up in the same room at overlapping times. Approvals leave no
record. Staff copy artist data between files, and the copies drift apart. The CEO sees studio revenue only after
someone builds a summary by hand at the end of the month.

#### 1.1.3 Project Scope

The scope covers the label's daily work from signing an artist to finishing a recording session. It leaves out
money handling and outside systems, so the first release stays small enough to build and test in one cycle.
Streaming figures come in by manual entry or import, which removes the need for a live integration.

| In scope | Out of scope |
|---|---|
| Central artist records with genre, contract and contact data | Royalty calculation and payouts to artists |
| Album and song catalogue, including streaming figures entered by staff | Live integration with streaming platforms |
| Studio booking requests with conflict checking and manager approval | Online payment collection and invoicing |
| Recording session tracking linked to songs and bookings | A self-service portal for artists |
| Music deal (production deal) tracking | Custom mobile app development |
| Role-based security for the label's managers | Marketing campaign management |
| Reports and an executive dashboard | Integration with accounting software |
| Migration of existing artists, albums and songs | |

#### 1.1.4 Assumptions and Constraints

The build runs in a Salesforce Developer Edition org; a production rollout would go through a sandbox first (see
8.5). All users work in the Indonesian locale, which means dd/mm/yyyy dates, 24-hour time, Rupiah (IDR) and the
Asia/Jakarta time zone. The design prefers configuration and uses Apex only where configuration falls short or a
reusable component needs it.

### 1.2 Stakeholder Identification

Five internal groups and one external group take part in or feel the effect of the project.

The **CEO / Label Owner** owns the business and sponsors the project. The CEO needs a view of revenue, studio use and
the roster without asking anyone for a summary. The **Studio Manager** runs the studio, approves or rejects booking
requests and manages recording sessions, so the double-booking problem lands on this role first.

The **Sales Manager** takes studio requests from artists, enters bookings with their payment amounts and manages
music deals. The **A&R Manager** (Artists and Repertoire) finds and signs artists and looks after artist profiles,
albums and songs. The **System Administrator** configures and maintains Amemi CRM.

Outside the company, **artists and bands** request studio time and receive the label's communication, starting with
the welcome email.

### 1.3 Stakeholder Analysis Matrix

I placed each group by its **power**, meaning its influence over decisions about the system, and its **interest**,
meaning how much the system changes its daily work.

| Stakeholder | Power | Interest | Strategy | Key needs and concerns |
|---|---|---|---|---|
| CEO / Label Owner | High | High | Manage closely | Real-time view of studio revenue and the roster; no lost bookings |
| Studio Manager | High | High | Manage closely | No double bookings; one clear approval step; session progress |
| Sales Manager | Medium | High | Keep informed | Fast booking entry; an instant answer when a slot is taken |
| A&R Manager | Medium | High | Keep informed | Clean artist data with no duplicates; sight of artists' bookings |
| System Administrator | High | Medium | Keep satisfied | Maintainable design, tested automation, clear security model |
| Artists and bands | Low | High | Keep informed | Confirmed studio slots; a professional first contact |

![Power Interest Matrix](diagrams/power-interest-matrix.svg)

*Figure 1. Power Interest Matrix of Amemi CRM stakeholders.*

The two stakeholders in the top-right quadrant shape the design most. The Studio Manager's need for a conflict-free
schedule drives the automation in Milestone 6, and the CEO's need for a live view drives the reports in Milestone 7.
The role hierarchy in Milestone 5 follows the same order of power.

### 1.4 Business Objectives Definition

#### 1.4.1 Business Objectives

The project has six objectives. The first two target the studio: **control the schedule**, so no room is booked twice
for overlapping times, and **standardise approvals**, so each booking passes one approval path with a recorded
history. The next two target the catalogue: keep **one source of truth** for artists, albums and songs, with checks
that stop incomplete or duplicate records, and **track production progress**, so a finished session updates the song
and the booking with no manual follow-up. The last two serve management: give a **live view** of revenue, room use,
genres and the roster, and **protect commercial data** so each role sees and edits only what its work needs.

#### 1.4.2 Success Indicators

The label is fictional, so the indicators are targets the system must make possible. A UAT case (8.2) or an
automated test checks each one.

| # | Indicator | Target | Verified by |
|---|---|---|---|
| S1 | Overlapping bookings accepted for the same room | 0 | UAT-08, `BookingAutomationTest` |
| S2 | Bookings that change status without the approval process or a recorded history | 0 | UAT-07, UAT-11 |
| S3 | New artists saved without a valid email (when Active) or with a wrong phone format | 0 | UAT-02, UAT-03, `ValidationRulesTest` |
| S4 | Possible duplicate artists flagged before saving | All exact email and phone matches | UAT-04 |
| S5 | Manual steps to update song and booking after a completed session | 0 | UAT-13 |
| S6 | Time to see this month's and next month's booked revenue | On the dashboard, no manual summary | M7 dashboard |

---

## M2. Current State Assessment and Requirements Gathering

### 2.1 Process Mapping

#### 2.1.1 As-Is Studio Booking Process

Today a booking starts with a chat message. An artist or their manager writes to the Sales Manager with a preferred
date, time, room and type of session. The Sales Manager opens the shared schedule spreadsheet to see whether the room
is free. The sheet falls out of date whenever someone agrees a change in chat and forgets to copy it back, so the
answer can be wrong *(bottleneck B1)*.

The Sales Manager then forwards the request to the Studio Manager by chat, and the Studio Manager approves by
replying in the same chat. Nothing records who approved what and when *(bottleneck B2)*. After the approval, the
Sales Manager confirms the slot to the artist and types the booking and its price into the spreadsheet.

On the day, the session takes place and the engineer keeps notes in a notebook or a personal file. After the
session, someone has to remember to update the song's progress and mark the booking as done, and at the end of the
month someone adds up the revenue by hand *(bottleneck B3)*.

![As-Is studio booking process](diagrams/as-is-booking-swimlane.svg)

*Figure 2. As-Is studio booking process (swimlane).*

#### 2.1.2 Process Challenges (Bottleneck Analysis)

**B1. Manual availability check.** The Sales Manager checks rooms by eye in a spreadsheet that falls behind the chat.
Two artists can receive the same room at overlapping times, and the label then has to cancel one of them and
apologise.

**B2. Untracked approval.** Approvals happen in chat, so the label has no audit trail, and a booking can reach the
artist before the Studio Manager agrees to it.

**B3. Manual follow-up and reporting.** Song status and booking completion depend on memory, and revenue depends on a
month-end spreadsheet. Song status becomes unreliable and the CEO sees revenue weeks late.

**B4. Scattered artist data.** Staff keep artist details in several files and chats. The roster collects duplicates,
missing emails and badly formatted phone numbers, which also spoils any report built on it.

### 2.2 Stakeholder Interviews

#### 2.2.1 Interview Questions

I prepared the questions per stakeholder group, with open questions and a "why" after each complaint to reach its
cause.

**A. CEO / Label Owner (strategic focus)**

- "Which numbers tell you whether the studio is doing well, and how do you get them today?"
- "What would you want to see in the first minute of your day?"

**B. Studio Manager (process focus)**

- "Walk me through the last time two artists got the same room. Where did the process break?"
- "How do you decide whether to approve a request, and where do you record the decision?"
- "What happens after a session ends? Who updates what?"

**C. Sales Manager (usability focus)**

- "How many places do you check before you tell an artist that a slot is free?"
- "Which details do you need from the artist each time, and which ones go missing?"

**D. A&R Manager (data focus)**

- "When you add a new artist, what information do you need, and what tends to be wrong?"
- "How do you find an artist's upcoming studio bookings today?"

#### 2.2.2 Elicited Stakeholder Input (simulated)

The Studio Manager named double booking as the worst problem: "I only find out when two artists arrive at the same
time." This stakeholder wants the system to refuse a conflicting booking and wants one place to approve requests.

The Sales Manager checks the spreadsheet and two chat groups before confirming a slot, and wants to enter a booking
once and learn at once whether the room is taken. The A&R Manager reported artist files that appear twice under
near-identical names, some with no email, and asked for a quick way to see an artist's bookings during a
conversation.

The CEO wants this month's booked revenue and the busiest rooms without waiting for a manual summary, and pointed out
that payment amounts on cancelled bookings make the numbers confusing.

### 2.3 Requirements Documentation

#### 2.3.1 Business Requirements (BR)

| ID | Business requirement | Objective |
|---|---|---|
| BR1 | Prevent studio scheduling conflicts for the same room. | Control the schedule |
| BR2 | Route each studio booking through one approval process with a recorded history. | Standardise approvals |
| BR3 | Keep artist, album and song data in one place, complete and free of duplicates. | One source of truth |
| BR4 | Track recording progress from session to song readiness without manual follow-up. | Track production |
| BR5 | Give management a live view of studio revenue, room use, genres and the roster. | Live view |
| BR6 | Restrict commercial and booking data to the roles that need it. | Protect data |
| BR7 | Send each new artist the same welcome message. | One source of truth |

#### 2.3.2 Functional Requirements (FR)

| ID | Functional requirement | Priority | BR |
|---|---|---|---|
| FR1 | The system blocks a booking when the same room already has a booking on the same date at an overlapping time (cancelled bookings excluded), and names the conflicting booking. | High | BR1 |
| FR2 | A new booking starts as Pending, its studio date cannot be in the past, and its end time must come after its start time. | High | BR1, BR2 |
| FR3 | Users submit bookings for approval to the Studio Managers queue; approval sets the status to Approved, rejection sets it to Cancelled, and each step sends an email. | High | BR2 |
| FR4 | An artist needs a 12-digit phone number, an email when Active, a contract start date that is not in the future, and an end date on or after the start date. | High | BR3 |
| FR5 | The system warns the user when a new artist has the same email and phone as an existing one. | Medium | BR3 |
| FR6 | Sub-genre options depend on the genre, and the required room depends on the session type. | Medium | BR3 |
| FR7 | When a recording session is completed, the song becomes Ready (from Draft or Recording) and the booking becomes Completed. | High | BR4 |
| FR8 | Session duration must be greater than zero. | Medium | BR4 |
| FR9 | Users can search an artist by name on the Home page and see that artist's studio bookings. | Medium | BR3, BR5 |
| FR10 | Reports and a dashboard show booked revenue for this month and next month, bookings per room, songs per genre and artists per status. | High | BR5 |
| FR11 | The booking page hides Payment Amount when the booking is Cancelled. | Medium | BR5, BR6 |
| FR12 | Bookings are private to their owner and the role hierarchy, with read access shared to the A&R Manager. | High | BR6 |
| FR13 | Each manager profile has only the object access its work needs; a permission set grants extra rights. | High | BR6 |
| FR14 | The system sends a welcome email when a user creates an artist with a real email address. | Low | BR7 |
| FR15 | Field history tracks booking status, payment amount, studio date, artist status and genre. | Medium | BR2, BR6 |

#### 2.3.3 Non-Functional Requirements (NFR)

Seven quality requirements shape how the solution behaves, apart from what it does.

| ID | Category | Requirement |
|---|---|---|
| NFR1 | Security | Least-privilege access: Private OWD for bookings, profiles cloned from Standard Platform User, extra rights only by permission set. |
| NFR2 | Localisation | Indonesian locale, Rupiah currency and Asia/Jakarta time zone for the org and all users. |
| NFR3 | Usability | Lightning record pages with grouped sections; custom components show loading, empty and error states. |
| NFR4 | Quality | Automated tests cover the Apex code (Salesforce minimum 75%; target 85% or more). |
| NFR5 | Scalability | Triggers handle 200 records per transaction with no queries or DML inside loops. |
| NFR6 | Maintainability | Git holds all configuration as metadata, so the app can be redeployed to a new org. |
| NFR7 | Data privacy | Demo and test data are fictional; addresses ending in `@example.com` receive no emails. |

### 2.4 User Stories

I checked each story against **INVEST** (Independent, Negotiable, Valuable, Estimable, Small, Testable) and wrote its
acceptance criteria in **Given / When / Then** form, so each criterion tests as pass or fail.

#### US-01 Request a studio booking

As a **Sales Manager**, I want to enter an artist's studio request as a booking, so that the request sits in one
place and reaches the Studio Manager.

- **Given** a new booking with a future date and an end time after the start time, **when** I save it, **then** it saves with status Pending and a number BK-####.
- **Given** a studio date in the past, **when** I save, **then** the system blocks the save with "Studio booking date cannot be in the past."
- **Given** a status other than Pending on a new booking, **when** I save, **then** the system blocks the save.
- **Given** an end time earlier than the start time, **when** I save, **then** the system blocks the save.

#### US-02 Prevent double booking

As a **Studio Manager**, I want the system to refuse a booking that overlaps another booking in the same room, so
that two artists never share a room at the same time.

- **Given** BK-0013 holds the Live Room on 24/11/2026 from 10.00 to 13.00, **when** a user saves a Live Room booking on that date from 11.00 to 12.00, **then** the system blocks it and names BK-0013.
- **Given** the earlier booking is Cancelled, **when** the user saves the same booking, **then** the system accepts it.

#### US-03 Approve or reject a booking

As a **Studio Manager**, I want booking requests to reach me through one approval step, so that each decision has a
record.

- **Given** a Pending booking, **when** its owner submits it for approval, **then** it goes to the Studio Managers queue and the members receive an email.
- **Given** a submitted booking, **when** a queue member approves it, **then** its status becomes Approved and the approval history shows both steps.
- **Given** a submitted booking, **when** a queue member rejects it, **then** its status becomes Cancelled.

#### US-04 Register an artist with clean data

As an **A&R Manager**, I want the system to check new artist data, so that the roster has no incomplete or duplicate
records.

- **Given** a phone number with more or fewer than 12 digits, **when** I save, **then** the system blocks the save.
- **Given** an Active artist without an email, **when** I save, **then** the system blocks the save.
- **Given** an email and phone that match an existing artist, **when** I save, **then** a duplicate warning appears.
- **Given** Genre = Metal, **when** I open Sub-Genre, **then** only Alternative Metal and Metalcore appear.

#### US-05 Complete a recording session

As a **Studio Manager**, I want completing a session to update the song and the booking, so that nobody has to
remember to do it.

- **Given** a session linked to a song in Draft or Recording and to a booking, **when** I set the session to Completed, **then** the song becomes Ready and the booking becomes Completed.
- **Given** a session duration of 0, **when** I save, **then** the system blocks the save.

#### US-06 Find an artist's bookings from Home

As an **A&R Manager**, I want to search an artist on the Home page and see their bookings, so that I can answer the
artist without opening several records.

- **Given** I type at least two letters of an artist's name and press Enter, **when** I click the artist, **then** their bookings appear as cards with status badges.
- **Given** no artist matches, **when** I search, **then** a "No artist found" message appears.

#### US-07 Hide payment on cancelled bookings

As the **CEO / Label Owner**, I want the payment amount hidden on cancelled bookings, so that I do not mistake
cancelled money for income.

- **Given** a Cancelled booking, **when** I open it, **then** Payment Amount does not appear; on an Approved booking it does.

#### US-08 See studio performance at a glance

As the **CEO / Label Owner**, I want a dashboard of booked revenue, room use, genres and artists, so that I can decide
without a manual summary.

- **Given** bookings for this month and next month, **when** I open the CRM Main Dashboard, **then** I see total booked revenue (cancelled excluded), revenue by session type, bookings per room, songs per genre and artists per status.

#### US-09 Welcome a new artist

As an **A&R Manager**, I want the system to send a welcome email when I add an artist, so that each artist gets the
same first contact.

- **Given** a new artist with a real email address, **when** I save the record, **then** the system sends a welcome email in the background.
- **Given** an `@example.com` address, **when** I save the record, **then** no email goes out.

#### US-10 Share bookings by role

As a **Sales Manager**, I want my bookings private but readable by the A&R Manager and visible to my managers, so that
commercial data stays protected while the team coordinates.

- **Given** a booking I own, **when** the A&R Manager opens it, **then** they can read but not edit it; **when** the Studio Manager or CEO opens it, **then** the role hierarchy lets them see it.

---

## M3. Future State Process Design

### 3.1 Salesforce Process Design

#### 3.1.1 Design Principles

The design keeps **one source of truth**: artists, albums, songs, bookings, sessions and deals live as related
records in Salesforce, in place of separate files. It follows **clicks before code**. Validation rules, a before-save
flow, an after-save flow and an approval process carry most of the logic, and Apex covers three needs that
configuration handles poorly: a trigger that updates songs in bulk, a background welcome email, and the controller of
the Artist Booking Finder component.

The rules **stop errors at entry**. They run on save, so wrong data stays out of reports. Finally, the design applies
**least privilege**, and Milestone 5 gives each manager role the access its job needs and nothing more.

#### 3.1.2 Booking Status Lifecycle

A booking starts as **Pending**, and a validation rule enforces this status on each new booking. The approval process
moves it to **Approved** when a Studio Manager agrees, or to **Cancelled** when the request is rejected; a user can
also cancel a booking that the artist withdraws, and the booking page then hides its payment amount. A user sets
**Confirmed** after agreeing the slot with the artist. When the linked recording session ends, a flow sets the
booking to **Completed**.

### 3.2 Process Flow Diagrams

#### 3.2.1 To-Be Studio Booking Process

In Amemi CRM the Sales Manager creates the booking directly in Salesforce, with the artist, studio date, start and
end time, session type, room and payment amount. Picklist dependencies offer only the rooms that fit the session
type.

When the Sales Manager saves, validation rules check the date, times and status, and the **Prevent Double Booking**
flow looks for an overlapping booking in the same room. A conflict blocks the save and names the booking in the way,
which removes bottleneck B1. Without a conflict, the booking saves as Pending and the Sales Manager submits it for
approval.

The request goes to the **Studio Managers** queue, and its members receive an email. A Studio Manager approves or
rejects; the approval process sets the status to Approved or Cancelled, emails the result to the owner, and keeps the
approval history on the record. This removes bottleneck B2.

On the day, the Studio Manager creates a recording session for the song, links it to the booking and keeps the
engineer's notes on it. When the Studio Manager sets the session to Completed, an Apex trigger sets the song to Ready
and the **Complete Booking After Session** flow sets the booking to Completed. The dashboard shows the change on its
next refresh, which removes bottleneck B3.

![To-Be studio booking process](diagrams/to-be-booking-swimlane.svg)

*Figure 3. To-Be studio booking process in Amemi CRM (swimlane).*

#### 3.2.2 To-Be Artist Onboarding

The A&R Manager creates the artist record. Validation rules check the phone, email and contract dates, and the
duplicate rule warns about a matching email and phone, which removes bottleneck B4. On save, the account trigger
queues a welcome email in the background, so the save itself does not wait for the email. The A&R Manager then adds
albums and songs under the artist, and existing catalogue data can come in through the Data Import Wizard.

### 3.3 Gap Analysis

| As-Is gap | To-Be solution in Salesforce | Business value |
|---|---|---|
| Availability checked by eye in a spreadsheet (B1) | Before-save flow blocks overlapping bookings for the same room and names the conflict | No double bookings; the Sales Manager gets an answer on save |
| Approvals in chat, no record (B2) | Approval process with a queue, email templates and approval history | Each decision has a date, an approver and a comment on the record |
| Song and booking updated only if someone remembers (B3) | Apex trigger (song to Ready) and after-save flow (booking to Completed) | Song and booking status follow the session without manual work |
| Revenue summed by hand at month end (B3) | Summary report with revenue buckets and a dashboard | Live revenue view with cancelled bookings excluded |
| Duplicated and incomplete artist data (B4) | Validation rules, matching and duplicate rules, dependent picklists | Cleaner roster and reliable reports |
| Booking prices visible to everyone | Private booking OWD, role hierarchy, sharing rule, Dynamic Forms | Only the right roles see commercial data |
| No consistent first contact with new artists | Background welcome email from an Apex trigger | Same welcome message for each new artist |

---

## M4. Data Model Design

### 4.1 Object Definition

The data model uses one standard object and five custom objects. The standard **Account** object holds artists. I
reused it in place of a custom object, so duplicate management, the Data Import Wizard and related lists work with no
extra setup, and I renamed its tab and labels to *Artist* and *Artists*.

**Album** (`Album__c`) holds a planned or released album, and **Song** (`Song__c`) holds a song with its production
status and streaming figures. **Booking** (`Booking__c`, numbered BK-{0000}) reserves a studio room, and **Recording
Session** (`Recording_Session__c`, numbered RS-{0000}) records the studio work on one song and links back to its
booking. **Music Deal** (`Music_Deal__c`) tracks a production deal for an album, single, collaboration or EP.

### 4.2 Field Definition

The tables below form the data dictionary. They list each custom field with its type, its values and the rule that
guards it.

#### 4.2.1 Account (Artist)

| Field label | API name | Type | Values and rules |
|---|---|---|---|
| Artist Type | `Artist_Type__c` | Picklist | Solo, Band |
| Genre | `Genre__c` | Picklist (global value set *Genre*) | Indie, Pop, Rock, Metal |
| Sub-Genre | `Sub_Genre__c` | Dependent picklist | Bedroom Pop, Shoegaze, Indie Pop, Dream Pop, Alt Pop, Alternative Rock, Alternative Metal, Metalcore |
| Status | `Status__c` | Picklist | Active, Inactive |
| Contract Start Date | `Contract_Start_Date__c` | Date | Cannot be in the future |
| Contract End Date | `Contract_End_Date__c` | Date | On or after the start date |
| Email | `Email__c` | Email | Required when Status is Active |
| Phone | `Phone` (standard) | Phone | Exactly 12 digits |

#### 4.2.2 Album

| Field label | API name | Type | Values and rules |
|---|---|---|---|
| Artist | `Artist__c` | Lookup (Account), required | |
| Release Date | `Release_Date__c` | Date | |
| Status | `Status__c` | Picklist | Planned, Recording, Released |
| Total Tracks | `Total_Tracks__c` | Roll-up summary | COUNT of Songs |

#### 4.2.3 Song

| Field label | API name | Type | Values and rules |
|---|---|---|---|
| Album | `Album__c` | Master-detail (Album) | |
| Artist | `Artist__c` | Lookup (Account), required | |
| Producer | `Producer__c` | Lookup (User) | |
| Genre / Sub-Genre | `Genre__c`, `Sub_Genre__c` | Picklist / dependent picklist | Same values as Artist |
| Release Date | `Release_Date__c` | Date | |
| Duration (Minutes) | `Duration__c` | Number | |
| Streams Count | `Streams_Count__c` | Number | |
| Listening Minutes | `Listening_Minutes__c` | Number | |
| Recording Status | `Recording_Status__c` | Picklist | Draft, Recording, Ready, Recorded, Released |

#### 4.2.4 Booking

| Field label | API name | Type | Values and rules |
|---|---|---|---|
| Booking Number | `Name` | Auto-number | BK-{0000} |
| Artist | `Artist__c` | Lookup (Account), required | |
| Studio Date | `Studio_Date__c` | Date, required | Cannot be in the past |
| Start Time / End Time | `Start_Time__c`, `End_Time__c` | Time, required | End after start |
| Duration (Hours) | `Duration_Hours__c` | Formula (number) | `(End_Time__c - Start_Time__c) / 3600000` |
| Booking Status | `Booking_Status__c` | Picklist | Pending, Approved, Confirmed, Cancelled, Completed; Pending on create |
| Session Type | `Session_Type__c` | Picklist (controlling) | Recording, Mixing, Mastering |
| Required Room | `Required_Room__c` | Dependent picklist | Vocal Booth, Live Room, Control Room A |
| Payment Amount | `Payment_Amount__c` | Currency (IDR) | Hidden when Cancelled |

#### 4.2.5 Recording Session

| Field label | API name | Type | Values and rules |
|---|---|---|---|
| Session Number | `Name` | Auto-number | RS-{0000} |
| Song | `Song__c` | Lookup (Song), required | |
| Booking | `Booking__c` | Lookup (Booking) | Lets the flow complete the booking |
| Producer | `Producer__c` | Lookup (User) | |
| Session Date | `Session_Date__c` | Date, required | |
| Session Duration (Hours) | `Session_Duration__c` | Number | Greater than 0 |
| Session Status | `Session_Status__c` | Picklist | Scheduled, In Progress, Completed, Cancelled |
| Engineer Notes | `Engineer_Notes__c` | Long text area | |

#### 4.2.6 Music Deal

| Field label | API name | Type | Values and rules |
|---|---|---|---|
| Album | `Album__c` | Lookup (Album), required | |
| Artist | `Artist__c` | Lookup (Account) | |
| Budget | `Budget__c` | Currency (IDR) | |
| Stage | `Stage__c` | Picklist | Concept, Recording, Production, Ready for Release, Released |
| Type | `Type__c` | Picklist | Album Production, Single Release, Collaboration, EP Project |
| Notes | `Notes__c` | Long text area | |

### 4.3 Relationship Mapping

The only master-detail relationship runs from **Album to Song**. A song cannot exist without its album, and the
master-detail link makes the Total Tracks roll-up and the album-with-songs report type possible. All other
relationships are lookups, because each child object needs its own owner or its own sharing.

Booking shows why. A booking holds prices, so it needs Private sharing, and a master-detail child would inherit its
artist's sharing instead. The **Artist to Booking** link is therefore a required lookup. The same reasoning keeps
**Artist to Album** a required lookup, and **Album to Music Deal** a required lookup so a deal always names the album it
funds.

Two links connect production work to the studio. **Song to Recording Session** is a required lookup, which the Apex
trigger uses to update the song's status. **Booking to Recording Session** is an optional lookup that ties the studio
slot to the work done in it, so the flow can complete the booking. Song and Recording Session also look up a **User**
as the producer, and Song and Music Deal each carry a second lookup to the performing **Artist**, which can differ
from the album's artist in a collaboration.

![Entity relationship diagram](diagrams/erd.svg)

*Figure 4. Entity relationship diagram of Amemi CRM.*

### 4.4 Salesforce Implementation and Configuration

I built the data model as metadata in the Salesforce DX project and deployed it with the Salesforce CLI. The objects
and fields sit in `force-app/main/default/objects/`, the Genre values in the global value set
`globalValueSets/Genre`, and the page layouts in `layouts/`. The *Artist* rename lives in `objectTranslations/` and
the Rename Tabs and Labels setting. The Lightning app **Amemi CRM** (`applications/Amemi_CRM`) sets the tabs, brand
colour and logo, and the Booking record page (`flexipages/Booking_Record_Page`) uses Dynamic Forms.

Eight validation rules enforce the data requirements. Their error messages appear below word for word, because users
see them on screen.

| Object | Rule | Error message |
|---|---|---|
| Account | `Phone_Number_Must_Be_12_Digits` | Phone Number must be exactly 12 digits (numbers only). |
| Account | `Active_Artist_Requires_Email` | Active artists must have an email address so the label can contact them. |
| Account | `Prevent_Future_Contract_Start` | Contract Start Date cannot be in the future. |
| Account | `Contract_End_After_Start` | Contract End Date must be on or after the Contract Start Date. |
| Booking | `Prevent_Past_Studio_Date` | Studio booking date cannot be in the past. |
| Booking | `Enforce_Pending_Status_On_Create` | Booking Status must be 'Pending' when a new request is created. |
| Booking | `End_Time_After_Start_Time` | End Time must be later than Start Time. |
| Recording Session | `Duration_Must_Be_Greater_Than_Zero` | Session duration must be greater than 0 hours. |

---

## M5. Security Model and Access Control

### 5.1 Role Hierarchy Design

The role hierarchy follows the stakeholder analysis in 1.3. The stakeholders with the most power sit at the top and
inherit sight of the records owned below them.

```
CEO / Label Owner
└── Studio Manager
    ├── Sales Manager
    └── A&R Manager
```

The label owner, who is also the system administrator user, holds the **CEO / Label Owner** role and sees all bookings
through the hierarchy for the dashboard. Hana Moriyama holds the **Studio Manager** role and sees the bookings that
the Sales Manager enters. Dion Pratama, the **Sales Manager**, owns the bookings entered under that role. Lea Kirana,
the **A&R Manager**, sits beside the Sales Manager in the hierarchy, so a sharing rule, not the hierarchy, gives the
A&R Manager access to bookings. All user names are fictional.

### 5.2 Profiles and Permission Sets

I cloned three custom profiles from **Standard Platform User** (Salesforce Platform license). This license gives users
the app's objects and leaves out standard CRM objects they do not need. The matrix shows each profile's object
access.

| Object | Studio Manager | Sales Manager | A&R Manager |
|---|---|---|---|
| Artist (Account) | Read | Read | Read, Create, Edit |
| Album | Read, Create, Edit | Read | Read, Create, Edit |
| Song | Read, Create, Edit | Read | Read, Create, Edit |
| Booking | Read, Create, Edit | Read, Create, Edit | Read |
| Recording Session | Read, Create, Edit | Read | Read |
| Music Deal | Read | Read, Create, Edit | Read, Create, Edit |

Permission sets add rights on top of a profile, so the design needs no extra profiles. **Extra Permission For Sales
Manager** gives the Sales Manager full access (Read, Create, Edit, Delete) to Recording Sessions, on top of the
read-only access in the profile. **Amemi CRM Admin** gives the administrator access to the app, its Apex classes and
the Lightning app. **Data Migration Bypass** holds a custom permission that switches off two booking validation rules;
the administrator assigns it only while loading historical bookings and removes it afterwards. The Studio Manager
profile also sets a password policy of at least eight characters and a session timeout of two hours.

### 5.3 Sharing Rules Configuration

#### 5.3.1 Organization-Wide Defaults (OWD)

| Object | OWD (internal) | Reason |
|---|---|---|
| Account (Artist) | Public Read/Write | The roster is shared label knowledge; profiles still limit editing. |
| Album | Public Read/Write | The team shares catalogue data; profiles limit editing. |
| Song | Controlled by Parent | Follows its album (master-detail). |
| Booking | **Private** | Holds prices and payment amounts; only the owner and the role hierarchy see it by default. |
| Recording Session | Public Read/Write | The team shares the studio work log; profiles limit editing. |
| Music Deal | Public Read/Write | Profiles limit editing. |

#### 5.3.2 Owner-Based Sharing Rule

The Private OWD hides a Sales Manager's bookings from the A&R Manager, who still needs to see an artist's studio
schedule (US-06, US-10). The owner-based rule **Bookings auto-shared with A&R Manager** opens bookings owned by the
Sales Manager role to the A&R Manager role with **Read Only** access, so the A&R Manager can see the schedule but
cannot change prices or statuses.

#### 5.3.3 Data Quality and Audit Controls

The matching rule **Unique Email and Phone Combination** compares new artists with existing ones on an exact match of
Email and Phone. The duplicate rule **Unique Artist Email and Phone** uses it on create and edit; it lets the user
save but shows an alert and logs the duplicate for review. Field history tracks Booking Status, Payment Amount and
Studio Date on bookings, and Status and Genre on artists. On the Booking record page, a Dynamic Forms visibility rule
shows Payment Amount only when the booking is not Cancelled.

### 5.4 Salesforce Implementation and Configuration

The security metadata sits in the project next to the data model: roles in `roles/`, the three profiles in
`profiles/` with their password policy and session settings in `profilePasswordPolicies/` and
`profileSessionSettings/`, the permission sets and custom permission in `permissionsets/` and `customPermissions/`,
the booking sharing rule in `sharingRules/Booking__c`, the matching and duplicate rules in `matchingRules/` and
`duplicateRules/`, and the Studio Managers queue in `queues/`. Users are not metadata, so I created them in Setup.
The Apex test class `SecurityModelTest` checks the whole security model on each deployment.

---

## M6. Automation Design

### 6.1 Automation Design

Seven automations carry the process. The table lists them; the sections after it describe the four that matter most
to the booking process.

| # | Automation | Tool | Runs when | What it does | FR |
|---|---|---|---|---|---|
| A1 | Validation rules (8) | Validation rule | Before save | Block invalid dates, times, status, phone and email | FR2, FR4, FR8 |
| A2 | Prevent Double Booking | Record-triggered flow, before save | A booking is created, or its date, times or room change, or it reopens from Cancelled | Finds an overlapping active booking for the same room and blocks the save | FR1 |
| A3 | Studio Booking Approval | Approval process | The owner submits a Pending booking | Queue approval; Approved or Cancelled; emails at each step | FR3 |
| A4 | Recording session trigger | Apex trigger and handler class | After a Recording Session update | Completed session sets the song to Ready (from Draft or Recording) | FR7 |
| A5 | Complete Booking After Session | Record-triggered flow, after save | Session Status becomes Completed | Sets the linked booking to Completed unless it is Cancelled | FR7 |
| A6 | Welcome email | Apex trigger and `@future` method | After an Account insert | Sends a welcome email in the background; skips `@example.com` | FR14 |
| A7 | Artist Booking Finder | Lightning Web Component and Apex controller | A user searches on Home | Searches artists and lists their bookings | FR9 |

### 6.2 Workflow Documentation

#### 6.2.1 Prevent Double Booking (A2)

This record-triggered flow runs on Booking **before save** (Fast Field Updates), so Salesforce never writes a
conflicting booking to the database. To save work, the entry condition starts the flow only when the schedule could
change: the booking is not Cancelled, it has a room, and it is new, or its date, start time, end time or room has
changed, or it has just reopened from Cancelled.

| Element | Setting |
|---|---|
| Get Records | Booking with the same Studio Date and Required Room, status not Cancelled, start before this booking's end, end after this booking's start, and a different Id |
| Decision | Is there a conflict? |
| Custom Error | "Double booking: this room is already booked at an overlapping time ({BK number}). Please choose another time or room." |

The Get Records filter is the standard overlap test for two time ranges: two bookings collide when each one starts
before the other ends. The error message names the booking in the way, so the Sales Manager knows which slot to
avoid.

#### 6.2.2 Studio Booking Approval (A3)

The approval process accepts a booking only while its status is Pending. The record owner submits it and can recall
it. The single step sends the request to the **Studio Managers** queue, whose members are the Studio Manager and CEO
roles, and emails them with the *Booking Approval Request* template. The approval page shows the booking number,
artist, studio date, start and end time, session type, room, payment amount and owner, so the approver can decide
without opening the record. Final approval sets Booking Status to Approved and emails *Booking Approved* to the
owner; final rejection sets it to Cancelled and emails *Booking Rejected*.

#### 6.2.3 Session Completion (A4 and A5)

When a Studio Manager sets a session to Completed, two automations run in the same save. `RecordingSessionTrigger`
calls `RecordingSessionHandler`, which collects all completed sessions in the batch and updates their songs in one
DML statement, so the handler stays within limits for 200 records. The after-save flow then completes the linked
booking, unless someone has cancelled it.

#### 6.2.4 Welcome Email (A6)

`AccountTrigger` passes the Ids of new artists to `AccountEmailer`, which sends the emails in a `@future` method.
Running in the background means a failed or slow email cannot block saving the artist, and the `allOrNone = false`
setting lets one bad address fail without stopping the others.

### 6.3 Error Handling Strategy

Each validation rule and the double-booking flow return a message that names the problem and the fix, so users can
correct the record without help. Saving comes before notifying: the welcome email runs in the background and catches
its own errors, so an email problem cannot stop an artist record from saving. The emailer also refuses to start
another `@future` call from a future or batch context, which prevents recursion.

Historical data needs its own path. Two booking rules reject past dates and non-Pending statuses, which suits daily
work but blocks a migration of old bookings. The *Bypass Validation Data Migration* custom permission switches those
two rules off for the user who holds the *Data Migration Bypass* permission set, and only for the duration of the
load. Behind all of this, 39 Apex tests (about 95% coverage) cover positive, negative and bulk cases of each
automation.

### 6.4 Salesforce Implementation and Configuration

The two flows sit in `flows/`, the approval process in
`approvalProcesses/Booking__c.Studio_Booking_Approval`, and its email alerts and field updates in
`workflows/Booking__c`. The three email templates live in `email/Amemi_Email_Templates/`, the Apex triggers and
classes in `triggers/` and `classes/`, and the Lightning Web Component in `lwc/artistFinder/`. The Home page that
hosts the component is `flexipages/Amemi_Home_Page`.

---

## M7. Reporting and Analytics Design

### 7.1 Report Definition

All reports live in the folder **Revenue & Studio Reports**, which the four manager roles can view.

| Report | Type and format | Grouping | Business purpose |
|---|---|---|---|
| Monthly Booking Revenue Report | Bookings, summary | Session Type, then the bucket field *Revenue Category* (Low under Rp 500.000, Medium Rp 500.000 to Rp 2.000.000, High over Rp 2.000.000) | Booked studio revenue for this month and next month, cancelled bookings excluded |
| Studio Bookings by Room | Bookings, matrix | Required Room by Booking Status | Which rooms are busiest and how many bookings are still pending |
| Top Genres | Albums with Songs, summary | Song genre, highest first | Which genres the label produces most |
| Artist Status Breakdown | Accounts, matrix | Status by Genre | How the roster spreads across status and genre |

### 7.2 Dashboard Design

The **CRM Main Dashboard** uses a dark chart theme and six components in two rows. The top row answers the CEO's
first questions. On the left, a donut shows booked revenue by session type. In the centre, two metric cards stack
on top of each other: *Total Booked Revenue* for this month and next month, and *Artists on the Label*. On the right,
a horizontal bar chart ranks songs per genre.

The bottom row shows the operational detail. A stacked column chart on the left breaks the roster down by status and
genre, and another on the right shows bookings per room and status, so the Studio Manager can see which room is
busiest and how many requests still wait for approval.

### 7.3 Data Visualization Strategy

I matched each chart to the question it answers. Metric cards carry the two numbers the CEO checks first, because a
single figure reads faster than any chart. The donut shows how session types split one revenue total. The genre chart
uses horizontal bars because genre names are long and sorted bars compare well. The two stacked column charts show a
total and its mix at the same time, such as all bookings for a room split by status.

The revenue categories come from a **bucket field** in the report, not a formula field on the object. An analyst can
change the category limits in the report and leave the data model alone.

---

## M8. Governance, Testing and Implementation Strategy

### 8.1 Governance Framework

Only the System Administrator changes objects, automation and security; managers change records. Each component
lives as metadata in the Salesforce DX project under Git, and each commit carries a clear message, so the history
shows what changed and why, and the whole app can be redeployed to a new org.

Changes follow one path: the administrator builds and tests them in a Developer org or sandbox, then managers test
them in UAT, and only then do they reach production. Nobody edits production by hand. A deployment must pass all
Apex tests (`RunLocalTests`); Salesforce requires 75% coverage, and Amemi CRM reaches about 95%.

Validation rules, the duplicate rule and dependent picklists keep data clean at entry. Test environments hold
fictional demo data only, and real customer data stays in production. Field history on key booking and artist fields,
plus the approval history on each booking, gives the label an audit trail.

### 8.2 Testing Strategy and User Acceptance Testing

#### 8.2.1 Testing Levels

Testing ran at three levels. **Unit tests**, 39 Apex test methods in 6 test classes, cover the triggers, the handler,
the emailer, the component controller, the validation rules, the security model and the flows, with positive,
negative and bulk (200 records) cases. All pass, with about 95% coverage. **User acceptance testing** runs 16
business scenarios (7 positive, 9 negative) in the Lightning UI, the way each user would work, and all 16 pass.
**Manual checks** in a real inbox and in VS Code confirmed the approval email, the welcome email and a deployment
from VS Code.

#### 8.2.2 UAT Cases

| ID | Story | Scenario | Type | Result |
|---|---|---|---|---|
| UAT-01 | US-04 | Create a valid artist | Positive | Pass |
| UAT-02 | US-04 | Phone with 11 digits is blocked | Negative | Pass |
| UAT-03 | US-04 | Active artist without email is blocked | Negative | Pass |
| UAT-04 | US-04 | Duplicate email and phone shows a warning | Negative | Pass |
| UAT-05 | US-04 | Genre Metal offers only Metal sub-genres | Positive | Pass |
| UAT-06 | US-01 | Studio date in the past is blocked | Negative | Pass |
| UAT-07 | US-01 | New booking not Pending is blocked | Negative | Pass |
| UAT-08 | US-02 | Overlapping booking in the same room is blocked and names BK-0013 | Negative | Pass |
| UAT-09 | US-01 | End time before start time is blocked | Negative | Pass |
| UAT-10 | US-01 | Create a valid booking (BK-0027, Pending) | Positive | Pass |
| UAT-11 | US-03 | Submit and approve a booking | Positive | Pass |
| UAT-12 | US-07 | Payment Amount hidden on Cancelled, visible on Approved | Positive | Pass |
| UAT-13 | US-05 | Completing a session sets the song to Ready and the booking to Completed | Positive | Pass |
| UAT-14 | US-05 | Session duration 0 is blocked | Negative | Pass |
| UAT-15 | US-06 | Search an artist and see bookings | Positive | Pass |
| UAT-16 | US-06 | Search with no match shows a "No artist found" message | Negative | Pass |

The full UAT record, with steps, expected and actual results and a screenshot for each case, is in
[`docs/uat/UAT-Results.md`](../uat/UAT-Results.md).

#### 8.2.3 Defect Log

| ID | Found in | Defect | Fix | Status |
|---|---|---|---|---|
| D-01 | Flow test | The double-booking message could not show the conflicting booking number. | Added the Name field to the records the flow reads. | Fixed |
| D-02 | Flow test | The first error message exceeded the 255-character limit. | Shortened the message. | Fixed |
| D-03 | Apex tests | Creating users and roles in the same test as business records failed (mixed DML). | Ran the setup steps in a separate user context. | Fixed |
| D-04 | Data load | The past-date and Pending rules rejected historical bookings. | Added a custom permission that bypasses the two rules during a load. | Fixed |
| D-05 | Review | Booking numbers started at BK-0033 after test data was deleted. | Renumbered the records and reset the auto-number to start at BK-0001. | Fixed |
| D-06 | Review | Amounts appeared in US dollars, which does not fit an Indonesian label. | Switched the org and users to Indonesian locale, IDR and Asia/Jakarta, and reloaded the data in Rupiah. | Fixed |
| D-07 | Manual check | The welcome email reached the artist's spam folder. | Expected for a Developer org without a verified sending domain; production should set up domain verification (DKIM). | Known limitation |
| D-08 | Manual review | The Data Import Wizard read song durations such as "3.72" as 372, because the Indonesian locale uses a comma as the decimal sign. | Corrected the six imported songs and changed the import file to comma decimals. | Fixed |

### 8.3 Requirements Traceability Matrix

The RTM links each business requirement to its functional requirements, user stories, Salesforce components and
tests. Each built component traces back to a requirement, and each requirement has at least one test.

| BR | FR | Story | Salesforce component | Verified by |
|---|---|---|---|---|
| BR1 | FR1 | US-02 | Flow *Prevent Double Booking* | UAT-08; `BookingAutomationTest` |
| BR1, BR2 | FR2 | US-01 | Booking validation rules (past date, Pending on create, end after start) | UAT-06, UAT-07, UAT-09, UAT-10; `ValidationRulesTest` |
| BR2 | FR3 | US-03 | Approval process *Studio Booking Approval*, queue, 3 email templates | UAT-11; approval email in inbox |
| BR3 | FR4 | US-04 | Account validation rules | UAT-01, UAT-02, UAT-03; `ValidationRulesTest` |
| BR3 | FR5 | US-04 | Matching rule and duplicate rule | UAT-04 |
| BR3 | FR6 | US-04 | Dependent picklists Genre to Sub-Genre, Session Type to Required Room | UAT-05 |
| BR4 | FR7 | US-05 | `RecordingSessionTrigger`, `RecordingSessionHandler`, flow *Complete Booking After Session* | UAT-13; `RecordingSessionHandlerTest`, `BookingAutomationTest` |
| BR4 | FR8 | US-05 | Recording Session validation rule | UAT-14; `ValidationRulesTest` |
| BR3, BR5 | FR9 | US-06 | LWC `artistFinder`, `ArtistController` | UAT-15, UAT-16; `ArtistControllerTest` |
| BR5 | FR10 | US-08 | 4 reports, *CRM Main Dashboard* | Dashboard review with demo data |
| BR5, BR6 | FR11 | US-07 | Dynamic Forms visibility rule on the Booking record page | UAT-12 |
| BR6 | FR12 | US-10 | Booking OWD Private, role hierarchy, sharing rule | `SecurityModelTest` |
| BR6 | FR13 | US-10 | 3 profiles, permission set *Extra Permission For Sales Manager* | `SecurityModelTest` |
| BR7 | FR14 | US-09 | `AccountTrigger`, `AccountEmailer` | `AccountEmailerTest`; welcome email in inbox |
| BR2, BR6 | FR15 | US-03, US-10 | Field history tracking | Setup review |

### 8.4 User Adoption Strategy

Training runs as short sessions per role in place of one long lecture. The Sales Manager practises entering and
submitting bookings, the Studio Manager practises approving and completing sessions, the A&R Manager practises adding
artists and using the Artist Booking Finder, and the CEO learns to read the dashboard. Each user also receives the
step-by-step user manual with screenshots of the real app to look up a step in the first weeks.

The system itself helps users learn. Each blocked save explains what to fix, so users pick up the rules as they work.
A weekly feedback channel collects problems and change requests; the administrator reviews them, and approved changes
follow the governance path in 8.1. The Studio Manager acts as the first point of contact, because most daily work
happens around the studio.

### 8.5 Implementation Plan

The rollout runs in five phases over about five weeks.

**Phase 1, build and unit test (weeks 1 and 2).** The administrator deploys the metadata to a sandbox or Developer org
and runs all Apex tests. The phase ends when all tests pass with at least 75% coverage; Amemi CRM reached about 95%.

**Phase 2, data migration (week 2).** The administrator imports artists, albums and songs with the Data Import Wizard,
then loads historical bookings with the bypass permission set and removes it afterwards. Record counts must match
the source, and no user may keep the bypass.

**Phase 3, UAT (week 3).** The managers run the 16 UAT cases on demo data, and the administrator logs and fixes
defects. The phase ends with all cases passing and sign-off from the Studio Manager and the CEO.

**Phase 4, go-live (week 4).** The administrator deploys to production, creates the users, assigns roles, profiles and
permission sets, and checks email deliverability. Go-live succeeds when users can log in and the first real booking
passes approval in the system.

**Phase 5, hypercare and review (week 5 onward).** The team watches for errors and user questions, then reviews the
results against the success indicators in 1.4.2. The project closes when no critical defect remains open and
indicators S1 to S6 are met.

Before go-live, the administrator works through a checklist: all tests passing; users, roles and permission sets
assigned; Studio Managers queue members set; email deliverability set to *All email*; demo data removed or kept
apart; and locale, currency and time zone checked.

### 8.6 Lessons Learned

**Confirm small, visible details early.** Currency, locale and date format look minor, yet they appear on each screen
and email. I decided them late, and that meant reloading all data.

**Plan test data so it leaves no traces.** Auto-numbers keep counting after you delete records, so test data belongs
in a separate org or needs a plan before the real data load.

**Let the system enforce the process.** Moving the double-booking check from people to a before-save flow removed the
main risk; training alone would have left it to memory.

**Design for data migration.** Rules that suit daily work can block historical data. A controlled bypass is safer than
switching the rules off.

**Trace everything.** Writing the RTM showed that each requirement had at least one test, and it made the UAT plan
easy to build.

---

## Project Conclusion

Amemi CRM replaces the label's chat groups and spreadsheets with one Salesforce application. A before-save flow blocks
the main risk of the old process, two artists booked into the same room. Each booking goes through one approval path
with a recorded history, and finishing a recording session updates the song and the booking with no manual step.
Validation and duplicate rules check artist data at entry, profiles and sharing limit commercial data to the roles
that need it, and the CEO sees booked revenue and studio use on a live dashboard.

The analysis followed the business analysis lifecycle taught in the LastMile Salesforce Business Analyst program:
stakeholder analysis, process mapping, requirements and user stories, solution design, testing and traceability. I
built all ten user stories, and 16 passing UAT cases and 39 passing automated tests verify them.

---

## Appendix A. Glossary

| Term | Meaning |
|---|---|
| A&R | Artists and Repertoire: the team that finds, signs and develops artists |
| BR / FR / NFR | Business, functional and non-functional requirement |
| Dynamic Forms | Lightning feature that shows or hides fields on a record page based on rules |
| INVEST | Checklist for user stories: Independent, Negotiable, Valuable, Estimable, Small, Testable |
| OWD | Organization-Wide Defaults: the baseline record access in Salesforce |
| RTM | Requirements Traceability Matrix |
| UAT | User Acceptance Testing |
| `@future` | Apex method that Salesforce runs later, in the background |

## Appendix B. References

1. International Institute of Business Analysis, *A Guide to the Business Analysis Body of Knowledge (BABOK Guide)*, 3rd ed., 2015.
2. A. L. Mendelow, "Environmental scanning: The impact of the stakeholder concept," *Proc. ICIS*, 1981.
3. Salesforce, *Salesforce Help: Approval Processes, Record-Triggered Flows, Sharing Settings, Dynamic Forms*, help.salesforce.com.
4. SmartBridge SkillWallet, *LastMile Salesforce Business Analyst program: capstone project WBS and session materials*, 2026.
