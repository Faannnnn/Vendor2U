# Software Requirements Specification (SRS)

## Vendor2U (V2U) — Location-Based Campus Marketplace

| Field | Value |
|-------|-------|
| **Course / Module** | KT34302 — MVP Design and Development |
| **Project Stage** | Initial Concept and Requirements Exploration → MVP Definition |
| **Pilot Environment** | Universiti Malaysia Sabah (UMS), Kota Kinabalu |
| **Document Version** | 1.0 |
| **Document Status** | Draft for Review |
| **Date** | 12 July 2026 |

---

## Document Control

| Item | Detail |
|------|--------|
| Document Title | Software Requirements Specification — Vendor2U (V2U) |
| Version | 1.0 |
| Status | Draft for Review |
| Prepared For | KT34302 MVP Design and Development assessment and the Vendor2U development team |
| Scope | Requirements for the Vendor2U campus marketplace MVP (UMS pilot) |
| Standard Followed | IEEE 830 / IEEE 29148 structure |
| Supersedes | Project Concept Documents (PopSpot / early Vendor2U), PetakTen pivot summary |

### Revision History

| Version | Date | Author | Description |
|---------|------|--------|-------------|
| 0.1 | — | Project Team | Initial concept (working name **PopSpot**), Live + Passive Market exploration. |
| 0.2 | — | Project Team | Concept renamed to **Vendor2U**; problem statement, target users, business model drafted. |
| 0.3 | — | Project Team | **Pivot** from PetakTen (B2B2C smart parking) to Vendor2U (campus location-based marketplace); SDGs 8/9/12 aligned. |
| 0.4 | — | Project Team | Task 1 customer validation completed (buyers & sellers interviewed); MoSCoW prioritisation drafted (KT34302). |
| 1.0 | 12 Jul 2026 | Project Team | Consolidated Software Requirements Specification derived from all source documents; Vendor2U used as the single authoritative product name. |

---

## Table of Contents

1. Introduction
   - 1.1 Purpose
   - 1.2 Scope
   - 1.3 Definitions, Acronyms, and Abbreviations
   - 1.4 References
   - 1.5 Overview
2. Overall Description
   - 2.1 Product Perspective
   - 2.2 Product Functions
   - 2.3 User Characteristics
   - 2.4 Constraints
   - 2.5 Assumptions and Dependencies
3. Specific Requirements
   - 3.1 External Interface Requirements
   - 3.2 Functional Requirements
   - 3.3 Performance Requirements
   - 3.4 Design Constraints
   - 3.5 Software System Attributes
   - 3.6 Other Requirements
4. Appendices
   - A. Glossary
   - B. Analysis Models
   - C. Requirements Traceability Matrix
   - D. MoSCoW Prioritisation Summary
   - E. Revision History

---

## 1. Introduction

### 1.1 Purpose

This Software Requirements Specification (SRS) defines the functional and non-functional requirements for **Vendor2U (V2U)**, a location-based campus marketplace for university students. It is the single, authoritative requirements reference for the design, development, and evaluation of the Vendor2U **Minimum Viable Product (MVP)** during a pilot at **Universiti Malaysia Sabah (UMS), Kota Kinabalu**.

The intended audience includes:

- **The Vendor2U development team**, who will design and implement the system from these requirements.
- **The course lecturer / assessor (KT34302)**, who will evaluate completeness, prioritisation, and traceability.
- **Project stakeholders**, including student sellers and student buyers who provided validation input during Task 1.

This document consolidates the requirements expressed across the source documents in Section 1.4, resolves naming and prioritisation conflicts in favour of the **newest validated information**, and presents them in a consistent, verifiable, and traceable form.

### 1.2 Scope

**Product name:** Vendor2U (abbreviated **V2U**).

Vendor2U is a **location-based campus marketplace mobile/web application** that allows university students to discover nearby food stalls, pop-up booths, and peer-to-peer listings in real time, and allows student sellers to promote products, update stock availability, and be discovered without relying on buried messaging-group posts.

Vendor2U combines two complementary listing modes:

- **Live Market** — temporary, location-dependent vendors shown as **live map pins** with stock status and "last updated" timestamps.
- **Passive Market** — persistent listings (second-hand goods, crafts, pre-orders) with seller-defined campus meetup/collection points.

**The MVP will:**

- Provide a live campus map and dual-mode feed for discovering nearby sellers.
- Let buyers search items and check **real-time stock status** (Available / Low Stock / Sold Out) with last-updated times before walking to a stall.
- Let sellers publish listings for free, update availability, and be contacted directly.
- Support a **freemium** model: free listings with an optional **RM 1–2 peak-hour priority pin boost**.

**Application benefits and objectives:**

- Reduce wasted walks by students to closed or sold-out stalls.
- Give student micro-entrepreneurs affordable local visibility **without GrabFood-style 15–30% commission and without SSM registration barriers**.
- Support **SDG 8** (decent work and economic growth via student micro-entrepreneurship), **SDG 9** (industry, innovation and infrastructure via digital campus infrastructure), and **SDG 12** (responsible consumption via reduced food waste and second-hand reuse).

**Out of scope for the MVP** (see also Appendix D): payment processing and in-app financial transactions; delivery and logistics management; advanced inventory management; reputation/trust scoring and recommendation systems; large-scale commercial expansion beyond the university pilot.

### 1.3 Definitions, Acronyms, and Abbreviations

| Term | Definition |
|------|------------|
| **V2U** | Abbreviation for Vendor2U, the product defined in this SRS. |
| **Live Market** | A listing mode for temporary, location-dependent sellers displayed as live map pins with real-time status. |
| **Passive Market** | A listing mode for persistent listings (second-hand, crafts, pre-orders) not requiring the seller to be present. |
| **Map pin** | A visual marker on the campus map representing a seller's published location. |
| **Stock status** | Availability state of a listing: Available, Low Stock, or Sold Out. |
| **Last-updated timestamp** | Date/time at which a seller last confirmed/updated a listing's status or location. |
| **Peak-hour boost** | Optional paid promotion (RM 1–2) that prioritises a seller's map pin during busy periods. |
| **P2P** | Peer-to-peer (student-to-student) transactions. |
| **B2C / C2C** | Business-to-consumer / consumer-to-consumer marketplace models. |
| **MVP** | Minimum Viable Product — the smallest releasable version that delivers core value. |
| **MoSCoW** | Prioritisation method: Must / Should / Could / Won't have. |
| **LBS** | Location-Based Services. |
| **UMS** | Universiti Malaysia Sabah. |
| **SSM** | Suruhanjaya Syarikat Malaysia (Companies Commission of Malaysia); business registration. |
| **DM** | Direct Message. |
| **PostGIS** | Geospatial extension for the PostgreSQL database. |
| **SDG** | United Nations Sustainable Development Goal. |
| **PDPA** | Personal Data Protection Act (Malaysia) — governs personal data handling. |
| **FR / NFR / CON** | Functional Requirement / Non-Functional Requirement / Constraint identifiers. |

### 1.4 References

| ID | Document | Description |
|----|----------|-------------|
| R1 | *Vendor2U - KT34302 MVP DESIGN AND DEVELOPMENT* (.docx) | **Newest** source: problem statement, target users, and MoSCoW prioritisation informed by Task 1 validation. |
| R2 | *Vendor2u (1).txt* | Pivot summary (PetakTen → Vendor2U), business model, problems/solutions, competitor list, SDG alignment. |
| R3 | *Project Concept Document (1).odt* | Vendor2U concept: Live/Passive models, listing classification, business model, security/trust, technical considerations. |
| R4 | *Project Concept Document (3).docx* | Earlier concept (working name PopSpot); superseded by R3 for naming but retains supporting detail. |
| R5 | Task 1 Customer Validation Interviews | Buyer and seller interviews (including seller **S2-05, Hamizan**) referenced in R1; 5 buyers joined the early-access waitlist and 5 sellers expressed pilot interest. |
| R6 | IEEE Std 830 / IEEE 29148 | Software requirements specification standard used as the structural basis. |

### 1.5 Overview

The remainder of this document is organised as follows. **Section 2** describes the product at a high level: its perspective within the campus ecosystem, major functions, user classes, constraints, and assumptions. **Section 3** specifies the requirements in detail: external interfaces, functional requirements (by module, each with a unique identifier and MoSCoW priority), performance requirements, design constraints, system attributes, and other requirements. **Section 4** contains appendices: a glossary, analysis models (use cases and listing state diagrams), a requirements traceability matrix, the consolidated MoSCoW summary with a prioritisation reconciliation note, and the revision history.

---

## 2. Overall Description

### 2.1 Product Perspective

Vendor2U is a **new, self-contained web/mobile application**. It is not a modification of an existing product; it replaces the current ad-hoc behaviour in which student sellers advertise through WhatsApp, Telegram, Instagram, TikTok, and word of mouth, and buyers discover sellers by walking between faculties.

**System context.** Vendor2U sits between two student roles — buyers and sellers — and provides a shared, location-aware catalogue of live and passive listings. It integrates with external **map and geolocation services** to place sellers on a campus map and with a **geospatial datastore** to answer "what is near me" queries. It deliberately does **not** handle payments or delivery in the MVP, keeping the system lightweight and immediately testable on campus.

**User interfaces.** A mobile-first responsive web interface (with a future native mobile app) provides: an authentication flow; a home/map screen centred on the campus; a searchable, filterable feed of listings; seller listing-management screens (publish, update status, ending a listing); and buyer detail views with seller contact and (Should/Could) reservation.

**Hardware interfaces.** The system relies on the **GPS/location services** of the student's smartphone to determine the buyer's location and to capture a seller's check-in coordinates. No dedicated hardware (e.g., ANPR gates or barriers) is required — a deliberate change from the abandoned PetakTen model.

**Software interfaces.** The system consumes an external **map-tile / mapping SDK** and a **geocoding/location API**, is served via HTTPS/REST between a frontend client and a backend API, and stores data in a database with **geospatial query** support (technically proposed: PostgreSQL with PostGIS). Authentication and background processing (listing expiry) are internal components.

**Communications interfaces.** All client–server communication uses HTTPS over standard web protocols. Real-time or near-real-time updates of availability/location rely on periodic refresh or a real-time channel (e.g., polling or WebSocket), to be finalised at design time.

**Memory and operations.** As a browser/mobile client plus cloud-hosted backend, the system has no unusual memory constraints on the client. The backend runs a **background worker** that automatically expires Live Market listings and enforces listing limits.

**Site adaptation.** The MVP is scoped to a single campus (UMS) with its map bounds and known faculties/meetup points configured at deployment. Expansion to other campuses is a future concern.

### 2.2 Product Functions

The major functions of Vendor2U, grouped by purpose, are:

- **Account management** — register, authenticate, sign in/out, and manage a student profile with a buyer or seller role.
- **Live Market** — sellers check in and publish a live location pin with an operating duration, update their location when moving, and toggle availability; listings expire automatically.
- **Passive Market** — sellers create persistent listings (images, description, price) with a campus meetup/collection point and manage their status and expiry.
- **Discovery** — buyers view an interactive campus map and a searchable, filterable feed of nearby live and passive listings and open listing details.
- **Stock and availability** — real-time stock status (Available / Low Stock / Sold Out) with a visible last-updated timestamp for each listing.
- **Seller contact** — buyers view seller contact/operating information and initiate an enquiry directly from a listing.
- **Pre-order (Should)** — buyers reserve items and select a campus pickup slot to replace unstructured DM back-and-forth.
- **Peak boost (Could)** — sellers may pay RM 1–2 to prioritise their map pin during busy lunch/event hours.
- **Moderation** — users can report listings; administrators review/investigate reported or inaccurate listings.
- **Notifications (Could, future)** — alerts on stock changes or listing expiry.

### 2.3 User Characteristics

| User class | Description | Technical expertise | Key needs |
|------------|-------------|---------------------|-----------|
| **Student Buyer** | UMS students discovering food stalls, pop-up vendors, second-hand goods, and handmade items on campus. | Comfortable with mobile apps and messaging; low tolerance for friction. | Discover nearby open stalls; check availability before walking; find second-hand/handmade items; reach the seller easily. |
| **Campus Seller** | Student entrepreneurs, temporary food vendors, pop-up booth operators, club/course booths, and peer-to-peer student sellers. | Variable; may be first-time sellers; want simplicity and low cost. | Promote products affordably; gain visibility; update stock quickly; reduce repetitive stock enquiries; reach buyers without relying only on messaging groups. |
| **Administrator / Moderator** | Pilot operators (e.g., project team) who oversee listings and handle reports. | Higher; uses a management view. | Review/investigate reported or misleading listings; enforce listing limits; maintain listing reliability. |
| **Future users** | Local communities, independent sellers, pop-up businesses, and general consumers outside the university. | — | Out of MVP scope; informs future expansion. |

### 2.4 Constraints

- **CON-01 — Software-only MVP.** The system must be implementable without dedicated hardware (no ANPR, gates, or barriers). It runs on students' existing smartphones and a cloud backend.
- **CON-02 — No SSM requirement.** Sellers must be able to list without business registration (a key differentiator from GrabFood and similar platforms).
- **CON-03 — Freemium / micro-fee model.** Listings are free; the only monetisation is an optional RM 1–2 peak-hour boost. No commission is taken on sales.
- **CON-04 — Single-campus pilot.** The MVP is scoped to UMS; multi-campus/multi-community operation is a future concern.
- **CON-05 — Technology direction.** The architecture should align with a PostgreSQL + PostGIS geospatial backend and a map SDK, while leaving final technology choices open at design time.
- **CON-06 — Regulatory and privacy.** Handling of personal and location data must comply with Malaysia's PDPA principles.
- **CON-07 — Development timeline.** Scope is bounded by the KT34302 MVP development window; Must-have items take priority.

### 2.5 Assumptions and Dependencies

**Assumptions:**

- A1. Target users (UMS students and sellers) have smartphones with working GPS/location services and internet access.
- A2. A campus map and a sufficient set of faculties/meetup points can be configured for the pilot.
- A3. Sellers will update their stock status regularly enough for "last updated" information to remain meaningful.
- A4. Validation interest from Task 1 (5 buyers → waitlist, 5 sellers → pilot) is representative enough to proceed.
- A5. Buyers and sellers transact offline (cash/transfer) in the MVP, so no payment handling is required.

**Dependencies:**

- D1. Availability and terms of an external **map/mapping SDK** and **geocoding/location API**.
- D2. A geospatial-capable database (PostGIS) and hosting environment for the backend and expiry worker.
- D3. Reliable smartphone GPS accuracy sufficient for campus-scale location pinning.
- D4. Ongoing participation of student sellers during the pilot to keep listings active.

---

## 3. Specific Requirements

### 3.1 External Interface Requirements

**3.1.1 User Interfaces**

- **UI-01.** The application shall provide a mobile-first responsive web interface usable on standard smartphone browsers.
- **UI-02.** The home screen shall present an interactive campus map centred on the UMS campus showing seller pins.
- **UI-03.** The interface shall provide a searchable and filterable listing feed alongside the map.
- **UI-04.** Each listing detail view shall display product information, stock status, and last-updated timestamp.
- **UI-05.** Seller screens shall allow publishing a listing, updating status, and ending a listing with minimal taps.
- **UI-06.** The interface shall present clear, accessible feedback (loading, success, error) for all operations.

**3.1.2 Hardware Interfaces**

- **HWI-01.** The system shall access the device GPS/location services to determine the buyer's location and the seller's check-in coordinates.
- **HWI-02.** The system shall request and respect user permission for location access, degrading gracefully if denied.

**3.1.3 Software Interfaces**

- **SWI-01.** The system shall integrate an external mapping SDK to render the campus map and pins.
- **SWI-02.** The system shall use a geocoding/location API to map coordinates to campus locations and vice versa.
- **SWI-03.** The backend shall persist and query data using a geospatial-capable database (PostgreSQL + PostGIS proposed).
- **SWI-04.** The frontend shall communicate with the backend through a documented HTTPS/REST API.

**3.1.4 Communications Interfaces**

- **CMI-01.** All client–server communication shall use HTTPS.
- **CMI-02.** The system shall support near-real-time refresh of stock status and listing location via polling or a real-time channel.

### 3.2 Functional Requirements

Functional requirements are organised by module. Each has a unique identifier, a description using "shall", a **MoSCoW priority** (M = Must, S = Should, C = Could, W = Won't), and a source reference (see Section 1.4).

**3.2.1 Account Management (FR-AUTH)**

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-AUTH-01 | The system shall allow a user to register an account as a **buyer** or a **seller**. | M | R3, R1 |
| FR-AUTH-02 | The system shall allow a registered user to log in and log out. | M | R3 |
| FR-AUTH-03 | The system shall authenticate users and protect account and session access. | M | R3 |
| FR-AUTH-04 | The system shall allow a user to manage a profile (display name, contact details, role). | S | R3 |
| FR-AUTH-05 | The system shall allow a user to reset a forgotten password. | S | R3 |

**3.2.2 Live Market (FR-LIVE)**

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-LIVE-01 | The system shall allow a seller to check in and publish a **live location pin** on the campus map. | M | R1, R3 |
| FR-LIVE-02 | The system shall allow a seller to configure an **operating duration** for a live listing. | M | R3 |
| FR-LIVE-03 | The system shall allow a seller to update their live location when they move. | S | R3 |
| FR-LIVE-04 | The system shall allow a seller to set stock status to **Available, Low Stock, or Sold Out**. | M | R1, R2 |
| FR-LIVE-05 | The system shall display a **last-updated timestamp** for each live listing. | M | R1, R3 |
| FR-LIVE-06 | The system shall automatically **expire** a live listing when its operating duration ends. | M | R3 |

**3.2.3 Passive Market (FR-PASS)**

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-PASS-01 | The system shall allow a seller to create a **persistent listing** with description, price, and image(s). | S | R3, R1 |
| FR-PASS-02 | The system shall allow a seller to edit or remove their own listing. | M | R3 |
| FR-PASS-03 | The system shall allow a seller to set a **campus meetup/collection point** for a passive listing. | S | R3 |
| FR-PASS-04 | The system shall allow a seller to manage a passive listing's status and expiry. | S | R3 |

**3.2.4 Discovery — Campus Map & Search (FR-DISC)**

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-DISC-01 | The system shall display an **interactive campus map** with pins for active live and passive listings. | M | R1, R2 |
| FR-DISC-02 | The system shall allow a buyer to **search** listings by item or keyword. | M | R1, R2 |
| FR-DISC-03 | The system shall allow a buyer to **filter** listings by category (e.g., food stall, store, individual seller, pop-up booth, second-hand, handmade). | S | R3 |
| FR-DISC-04 | The system shall allow a buyer to open and view full **listing details** (description, price, images, status). | M | R1 |
| FR-DISC-05 | The system shall let a buyer discover listings **near their current location** (nearby/radius query). | M | R2, R3 |

**3.2.5 Stock & Availability (FR-STOCK)**

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-STOCK-01 | The system shall display the current **stock status** (Available / Low Stock / Sold Out) of every active listing to buyers. | M | R1, R2 |
| FR-STOCK-02 | The system shall reflect a seller's stock-status change to buyers within a short refresh interval (near-real-time). | M | R1, R2 |
| FR-STOCK-03 | The system shall indicate when a listing's status is **stale** (not updated beyond a configurable threshold) so buyers can judge reliability. | S | R1 |

**3.2.6 Seller Contact & Communication (FR-COMM)**

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-COMM-01 | The system shall let a buyer **view seller contact information** (e.g., phone, WhatsApp, or handle) from a listing. | M | R1 |
| FR-COMM-02 | The system shall let a buyer **initiate a direct enquiry** to the seller from a listing. | M | R1, R2 |
| FR-COMM-03 | The system shall display **seller operating information** (operating hours/duration and location notes) on the listing. | S | R1 |

**3.2.7 Pre-Order & Reservation (FR-PRE)**

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-PRE-01 | The system shall let a buyer **reserve (pre-order)** an item from a listing. | S | R2 |
| FR-PRE-02 | The system shall let a buyer select a **campus pickup slot** for a reservation. | S | R2 |
| FR-PRE-03 | The system shall let a seller accept/decline a reservation and mark it fulfilled. | S | R2 |

**3.2.8 Peak-Hour Boost (FR-BOOST)**

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-BOOST-01 | The system shall let a seller pay a micro-fee (**RM 1–2**) to **boost** their map pin during a peak period. | C | R2 |
| FR-BOOST-02 | The system shall visually **prioritise/highlight** boosted pins during the boost window. | C | R2 |
| FR-BOOST-03 | The system shall automatically end a boost when the paid window elapses. | C | R2 |

**3.2.9 Moderation & Reporting (FR-MOD)**

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-MOD-01 | The system shall let a user **report** a listing as inaccurate, misleading, or fraudulent. | S | R3 |
| FR-MOD-02 | The system shall let an administrator review/investigate reported listings and remove or expire them. | S | R3 |
| FR-MOD-03 | The system shall enforce **listing limits and rate limiting** to reduce spam and abuse. | S | R3 |

**3.2.10 Notifications (FR-NOTIF)**

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-NOTIF-01 | The system should notify a buyer when the stock status of a followed listing changes. | C | R3 |
| FR-NOTIF-02 | The system should notify a seller before a live listing is about to expire. | C | R3 |

### 3.3 Performance Requirements

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| NFR-PERF-01 | The campus map and listing feed shall load within **3 seconds** on a standard campus mobile connection. | M | R3 |
| NFR-PERF-02 | Search results shall be returned within **2 seconds** of a query submission. | M | R3 |
| NFR-PERF-03 | Nearby/geospatial queries over active campus listings shall complete within **1 second**. | M | R3 |
| NFR-PERF-04 | A seller's stock-status change shall propagate to buyers within **10 seconds**. | S | R2 |
| NFR-PERF-05 | The MVP shall support at least **200 concurrent pilot users** and **1,000 active listings** without degradation. | S | R3 |

### 3.4 Design Constraints

- **CON-TECH-01.** Nearby queries shall be supported by a geospatial index (e.g., PostGIS GiST) rather than in-application filtering of all listings.
- **CON-TECH-02.** A background worker shall perform automatic expiry of live listings and boosts.
- **CON-TECH-03.** The backend shall expose a stateless HTTPS/REST API secured with token-based authentication.
- **CON-TECH-04.** The data model shall support a **unified listing** with distinct validation and behaviour rules for Live versus Passive modes.
- **CON-TECH-05.** The system shall comply with **PDPA** principles and minimise exposure of precise seller location (e.g., show approximate area by default).
- **CON-TECH-06.** The frontend shall be mobile-first and responsive, targeting current mainstream smartphone browsers.

### 3.5 Software System Attributes

**Reliability**

- **NFR-REL-01.** Last-updated timestamps shall accurately reflect the time of a seller's most recent update.
- **NFR-REL-02.** The automatic expiry worker shall reliably expire listings even after a restart (no stale active listings persist).

**Availability**

- **NFR-AVAIL-01.** The system should maintain at least **99% availability** during campus peak hours (e.g., lunch and event periods).

**Security**

- **NFR-SEC-01.** All accounts shall be protected by authentication and role-based access control (buyer, seller, admin).
- **NFR-SEC-02.** Personal and location data shall be handled in line with **PDPA** and protected in transit and at rest.
- **NFR-SEC-03.** The system shall apply rate limiting and input validation to resist spam and abuse.

**Maintainability**

- **NFR-MAINT-01.** The system should be modular (separated frontend, API, geospatial data layer) to ease modification and testing.

**Portability**

- **NFR-PORT-01.** The frontend shall run on current mainstream smartphone browsers without platform-specific builds.

**Scalability**

- **NFR-SCALE-01.** The architecture should allow additional campuses/communities to be added without redesigning the core.

### 3.6 Other Requirements

- **DB-01 — Database.** Data shall be stored in a relational database with geospatial support (PostgreSQL + PostGIS proposed), covering users, listings, locations, stock status, reports, and (future) reservations.
- **OPS-01 — Operations.** The deployment shall include scheduled/background processing for listing expiry and boost expiry, plus routine data backup.
- **LOC-01 — Localisation.** The user interface should support English and Bahasa Melayu for the Malaysian campus context.
- **LEGAL-01 — Legal/Regulatory.** The system shall not require sellers to hold SSM registration and shall present transactions as peer-to-peer, avoiding regulated payment handling in the MVP.

---

## 4. Appendices

### Appendix A — Glossary

This glossary supplements Section 1.3 with domain, historical, and competitor terms used in the source documents.

| Term | Definition |
|------|------------|
| **Vendor2U (V2U)** | The campus location-based marketplace defined in this SRS (final product name). |
| **PopSpot** | Earlier provisional working name for the same concept (from Project Concept Document (3)); superseded by Vendor2U. |
| **PetakTen** | A previously considered B2B2C smart-parking concept that Vendor2U pivoted away from. |
| **Freemium** | Business model offering free core listings with optional paid enhancements (peak boost). |
| **Commission** | A percentage cut of each sale (e.g., GrabFood's 15–30%); Vendor2U takes none. |
| **Check-in** | A seller action that publishes their current location as a live pin. |
| **Stale listing** | A listing whose status has not been updated within a configured threshold; flagged to buyers. |
| **Boost window** | The time period during which a paid peak-hour pin boost is active. |
| **Waitlist** | Early-access sign-up list; all 5 interviewed buyers joined it (Task 1). |
| **Pilot** | The free launch trial at UMS; all 5 interviewed sellers expressed interest (Task 1). |
| **UnixGo** | A local Malaysian campus "superapp" — a direct competitor. |
| **Campusly** | A local Malaysian campus map app — a direct competitor. |
| **Carousell Malaysia** | Regional peer-to-peer marketplace — a direct competitor. |
| **Facebook Marketplace** | Global location-radius peer-to-peer marketplace — a direct competitor. |
| **GrabFood / ShopeeFood** | Regional food-ordering and pickup platforms — indirect competitors. |
| **S2-05 (Hamizan)** | A seller interviewee in Task 1 whose WhatsApp/Telegram promotion and stock-confirmation pain informed the requirements. |

### Appendix B — Analysis Models

**B.1 Use-Case Catalogue**

Actors: **Buyer**, **Seller**, **Administrator**.

| Actor | Use cases |
|-------|-----------|
| Buyer | Register/Login · Browse campus map · Search listings · Filter by category · View listing details · Check stock status · View seller contact · Contact seller · Reserve item (pre-order) · Report listing |
| Seller | Register/Login · Check in & publish live pin · Set operating duration · Update location · Update stock status · Create/edit/remove passive listing · Set meetup point · Boost pin (peak) · Manage reservations · Report |
| Administrator | Review reported listings · Remove/expire listings · Enforce listing limits |

**B.2 Key Use-Case Descriptions**

- **UC-B1 — Check availability before walking (Buyer).** *Precondition:* buyer is logged in and has selected a nearby listing. *Flow:* buyer opens listing detail → system shows stock status (FR-STOCK-01) and last-updated timestamp (FR-LIVE-05) → buyer decides to visit or not. *Post-condition:* buyer has accurate, time-stamped availability. *Traces to problems:* "hard-to-find items / unavailable stock" (R2).
- **UC-B2 — Contact seller directly (Buyer).** *Flow:* buyer opens listing → selects "contact/enquire" (FR-COMM-02) → system reveals contact/opens enquiry channel. *Post-condition:* seller receives a structured enquiry rather than a buried group-chat message.
- **UC-S1 — Publish a live stall (Seller).** *Flow:* seller checks in (FR-LIVE-01) → sets operating duration (FR-LIVE-02) and stock status (FR-LIVE-04) → listing appears as a map pin → auto-expires at end of duration (FR-LIVE-06).
- **UC-S2 — Boost visibility (Seller, Could).** *Flow:* seller pays RM 1–2 (FR-BOOST-01) → pin is prioritised during the window (FR-BOOST-02) → boost ends automatically (FR-BOOST-03).
- **UC-A1 — Handle a report (Admin).** *Flow:* buyer/seller reports a listing (FR-MOD-01) → admin investigates (FR-MOD-02) → listing removed/expired if invalid.

**B.3 Listing Lifecycle — State Diagrams**

*Live Market listing:*

```mermaid
stateDiagram-v2
    [*] --> Active: Seller checks in (FR-LIVE-01)
    Active --> LowStock: Sets Low Stock (FR-LIVE-04)
    Active --> SoldOut: Sets Sold Out
    LowStock --> Active: Restocked
    LowStock --> SoldOut: Sets Sold Out
    SoldOut --> Active: Restocked
    Active --> Expired: Duration elapses (FR-LIVE-06)
    LowStock --> Expired: Duration elapses
    SoldOut --> Expired: Duration elapses
    Expired --> [*]
```

*Passive Market listing:*

```mermaid
stateDiagram-v2
    [*] --> Active: Seller creates listing (FR-PASS-01)
    Active --> Reserved: Buyer reserves (FR-PRE-01)
    Reserved --> Active: Reservation declined/cancelled
    Reserved --> Sold: Seller marks fulfilled (FR-PRE-03)
    Active --> Expired: Expiry reached (FR-PASS-04)
    Reserved --> Expired: Expiry reached
    Sold --> [*]
    Expired --> [*]
```

> Note: If a Markdown viewer does not render Mermaid, the diagrams above read left-to-right as `from --> to : trigger (requirement)`.

### Appendix C — Requirements Traceability Matrix

Business objectives / problems traced (from R2): **P1** buried ads in busy group chats · **P2** hard-to-find items & unavailable stock · **P3** no campus map & messy DM back-and-forth · **OBJ-A** discover nearby sellers (dual-mode) · **OBJ-B** real-time availability · **OBJ-C** affordable visibility for student sellers (no commission/SSM) · **OBJ-D** SDG 8/9/12 alignment.

| ID | Requirement (short) | Priority | Objective / Problem addressed | Source |
|----|---------------------|----------|-------------------------------|--------|
| FR-AUTH-01 | Register as buyer/seller | M | Enables participation in the marketplace | R3, R1 |
| FR-AUTH-02 | Log in / log out | M | Secure session access | R3 |
| FR-AUTH-03 | Authenticate users | M | Security & trust | R3 |
| FR-AUTH-04 | Manage profile | S | Seller visibility & contact | R3 |
| FR-AUTH-05 | Reset password | S | Usability | R3 |
| FR-LIVE-01 | Check in & publish live pin | M | OBJ-A; solves P3 (no map) | R1, R3 |
| FR-LIVE-02 | Configure operating duration | M | Temporariness of live stalls | R3 |
| FR-LIVE-03 | Update location when moving | S | Solves P3 (moving vendors) | R3 |
| FR-LIVE-04 | Set stock status | M | OBJ-B; solves P2 | R1, R2 |
| FR-LIVE-05 | Show last-updated timestamp | M | Trust & freshness (P2) | R1, R3 |
| FR-LIVE-06 | Auto-expire live listing | M | Avoid closed/stale stalls (P2) | R3 |
| FR-PASS-01 | Create persistent listing | S | OBJ-A/OBJ-D (second-hand reuse) | R3, R1 |
| FR-PASS-02 | Edit/remove listing | M | Listing management | R3 |
| FR-PASS-03 | Set meetup/collection point | S | Solves P3 (structured pickup) | R3 |
| FR-PASS-04 | Manage status & expiry | S | Listing reliability | R3 |
| FR-DISC-01 | Interactive campus map with pins | M | OBJ-A; solves P3 | R1, R2 |
| FR-DISC-02 | Search listings | M | Solves P2 (hard-to-find items) | R1, R2 |
| FR-DISC-03 | Filter by category | S | Improves findability (P2) | R3 |
| FR-DISC-04 | View listing details | M | Informed buying decision | R1 |
| FR-DISC-05 | Discover nearby listings | M | OBJ-A (location-based) | R2, R3 |
| FR-STOCK-01 | Display stock status | M | OBJ-B (P2) | R1, R2 |
| FR-STOCK-02 | Near-real-time propagation | M | OBJ-B | R1, R2 |
| FR-STOCK-03 | Flag stale listings | S | Trust/reliability | R1 |
| FR-COMM-01 | View seller contact | M | Reduces DM friction (P1/P3) | R1 |
| FR-COMM-02 | Initiate direct enquiry | M | Solves P1/P3 | R1, R2 |
| FR-COMM-03 | Show operating information | S | Informs buyers | R1 |
| FR-PRE-01 | Reserve item | S | Solves P3 | R2 |
| FR-PRE-02 | Select pickup slot | S | Solves P3 | R2 |
| FR-PRE-03 | Handle reservation | S | Structured pickup | R2 |
| FR-BOOST-01 | RM 1–2 pin boost | C | OBJ-C (monetisation/visibility) | R2 |
| FR-BOOST-02 | Highlight boosted pins | C | Seller visibility | R2 |
| FR-BOOST-03 | End boost automatically | C | Fair rotation | R2 |
| FR-MOD-01 | Report listing | S | Trust & security | R3 |
| FR-MOD-02 | Admin investigate | S | Listing reliability | R3 |
| FR-MOD-03 | Listing limits & rate limiting | S | Anti-spam | R3 |
| FR-NOTIF-01 | Stock-change notification | C | Engagement | R3 |
| FR-NOTIF-02 | Expiry notification | C | Seller convenience | R3 |

**Non-functional traceability.** Performance requirements (NFR-PERF-01..05) support adoption and usability (OBJ-A/OBJ-B) by keeping discovery fast; security and reliability requirements (NFR-SEC-*, NFR-REL-*, NFR-AVAIL-*) support trust and listing reliability; maintainability/portability/scalability requirements (NFR-MAINT-*, NFR-PORT-*, NFR-SCALE-*) support OBJ-D and future expansion; legal requirements (LEGAL-01, CON-02, CON-03) support OBJ-C (no SSM barrier / no commission).

### Appendix D — MoSCoW Prioritisation Summary

| Priority | Features (requirement IDs) |
|----------|-----------------------------|
| **Must Have (M)** | Account register/login/auth (FR-AUTH-01..03) · Live check-in & pin (FR-LIVE-01) · operating duration (FR-LIVE-02) · stock status (FR-LIVE-04) · last-updated timestamp (FR-LIVE-05) · live auto-expiry (FR-LIVE-06) · edit/remove listing (FR-PASS-02) · campus map with pins (FR-DISC-01) · search (FR-DISC-02) · listing details (FR-DISC-04) · nearby discovery (FR-DISC-05) · stock display & propagation (FR-STOCK-01..02) · view seller contact & enquire (FR-COMM-01..02) |
| **Should Have (S)** | Profile & password reset (FR-AUTH-04..05) · location update (FR-LIVE-03) · Passive Market create/meetup/status (FR-PASS-01/03/04) · category filter (FR-DISC-03) · stale flag (FR-STOCK-03) · operating info (FR-COMM-03) · pre-order & pickup (FR-PRE-01..03) · reporting & moderation (FR-MOD-01..03) |
| **Could Have (C)** | Peak-hour RM 1–2 boost (FR-BOOST-01..03) · notifications (FR-NOTIF-01..02) |
| **Won't Have this release (W)** | In-app payment processing · delivery/logistics · advanced inventory management · reputation/trust scoring · recommendation systems · commercial expansion beyond the campus pilot |

**D.1 Prioritisation reconciliation note.** The newest source (R1, informed by Task 1 validation) defines the authoritative MoSCoW: *Must* = campus map, vendor listings, product information, stock-availability updates, last-updated timestamp, and direct seller contact; *Should* = seller operating information and the Passive Market concept; *Won't* = payments, delivery, and advanced inventory. The earlier pivot summary (R2) and concept document (R3) describe **Pre-Order** and **Peak-Hour Boost** as core to the value proposition. To keep the MVP coherent and consistent with the newest validated priorities, Pre-Order is retained as **Should** (it can ship after core discovery is stable), and Peak-Hour Boost is scoped as **Could** (a monetisation enhancement, not required for the MVP to function). No Must-have requirement from R1 is downgraded; all three source problems (P1–P3) remain fully addressed by Must/Should items.

### Appendix E — Revision History

See **Document Control → Revision History** at the top of this document. Version 1.0 consolidates requirements from the four source documents (R1–R4) plus Task 1 validation (R5), using **Vendor2U** as the single authoritative product name and superseding the earlier PopSpot and PetakTen naming.

---

*End of Software Requirements Specification — Vendor2U (V2U) v1.0.*

