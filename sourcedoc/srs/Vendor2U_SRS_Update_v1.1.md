# Software Requirements Specification — Update Release v1.1

## Vendor2U (V2U) — Activity Log, Moderation Controls, Itemised Stalls, In-App Chat, Map Focus & Overlapping-Pin Selector

| Field | Value |
|-------|-------|
| **Course / Module** | KT34302 — MVP Design and Development |
| **Project Stage** | MVP Definition → MVP Refinement (peer-review remediation) |
| **Pilot Environment** | Universiti Malaysia Sabah (UMS), Kota Kinabalu |
| **Document Version** | 1.1 (Update Release) |
| **Document Status** | Draft for Review |
| **Baseline Document** | `Vendor2U_SRS.md` v1.0 (12 July 2026) |
| **Date** | 10 December 2026 |

---

## Document Control

| Item | Detail |
|------|--------|
| Document Title | Software Requirements Specification — Vendor2U (V2U) Update Release v1.1 |
| Version | 1.1 |
| Status | Draft for Review |
| Prepared For | KT34302 assessment, the Vendor2U development team, and the peer reviewer whose findings drive this release |
| Scope | Six remediation items (CR-01 … CR-06) applied to the existing Vendor2U prototype (React SPA + Express in-memory backend, no external database) |
| Standard Followed | IEEE 830 / IEEE 29148 structure |
| Amends | `Vendor2U_SRS.md` v1.0 — all v1.0 requirements remain in force unless explicitly superseded here |
| Supersedes | Nothing. This is an additive amendment; no v1.0 requirement is withdrawn |

### How to read this document

This is a **complete, standalone SRS for the update release**. It restates only the product context needed to understand the six changes, then specifies them in full (functional requirements, interfaces, performance, constraints, data shapes and acceptance tests).

- Requirements **retained unchanged** from v1.0 keep their original identifiers (`FR-AUTH-*`, `FR-LIVE-*`, `FR-DISC-*`, …) and are **not** restated.
- **Modified** v1.0 requirements are expressed as new identifiers in the range that follows the existing series (e.g. moderation continues at `FR-MOD-04`).
- **Superseded behaviour** is listed explicitly in §1.6 so no reader can mistake an old rule for a current one.

### Revision History

| Version | Date | Author | Description |
|---------|------|--------|-------------|
| 1.0 | 12 Jul 2026 | Project Team | Consolidated baseline SRS derived from the four source documents (R1–R4) and Task 1 validation (R5). |
| 1.1 | 10 Dec 2026 | Project Team | **CR-01** Activity log created, seller actions instrumented, per-account log scoping, seller seed entries added (§3.2.1, §3.2.7). |
| 1.1 | 10 Dec 2026 | Project Team | **CR-02** Moderation hidden from non-moderators, `mod` role enforced on every moderation route, manual force-hide / remove / suspend / mute / clear-flag controls added (§3.2.2). |
| 1.1 | 10 Dec 2026 | Project Team | **CR-03** Stalls refactored to a nested `items` array with live per-item stock and buyer quantity selection (§3.2.3). |
| 1.1 | 10 Dec 2026 | Project Team | **CR-04** In-app chat console (threads, messages, 2–3 s polling, Inbox tab, quick replies) added (§3.2.4). |
| 1.1 | 10 Dec 2026 | Project Team | **CR-05** Listing selection now scrolls to and focuses the map; stall menu re-docked as bottom sheet / side panel; backdrop blur removed (§3.2.5). |
| 1.1 | 10 Dec 2026 | Project Team | **CR-06** 5 px overlapping-pin proximity selector added, with seed data that reproduces the overlap (§3.2.6, §3.2.7). |

---

## Table of Contents

1. Introduction
   - 1.1 Purpose
   - 1.2 Scope
   - 1.3 Definitions, Acronyms, and Abbreviations
   - 1.4 References
   - 1.5 Overview
   - 1.6 Change and Defect Register (CR-01 … CR-06)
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
   - E. Acceptance Test Catalogue
   - F. Implementation Mapping and Migration Notes
   - G. Revision History

---
## 1. Introduction

### 1.1 Purpose

This Software Requirements Specification (SRS) defines the requirements for **Update Release 1.1 of Vendor2U (V2U)**, a location-based campus marketplace for university students piloted at **Universiti Malaysia Sabah (UMS), Kota Kinabalu**. It specifies exactly what must change in the existing prototype to resolve the six items raised in the peer review (R7), and it defines how each change is verified.

The intended audience is:

- **The Vendor2U development team** — who implement the changes against a React single-page frontend and an Express backend that holds all state in memory.
- **The course lecturer / assessor (KT34302)** — who evaluates requirement completeness, prioritisation, and traceability.
- **The peer reviewer** — whose six findings are traceable, one-to-one, to requirements and acceptance tests in this document.

This document **amends** `Vendor2U_SRS.md` v1.0. Requirements already satisfied by the prototype and untouched by the review are not restated; only the six changes, their interfaces, their data shapes and their verification criteria are specified in full.

### 1.2 Scope

**Product name:** Vendor2U (V2U) — Update Release 1.1.

**Software to be produced:** a modification of the existing Vendor2U prototype. The update is delivered entirely inside the current architecture: a React frontend (`frontend/`), an Express API (`backend/`) and an in-memory data store seeded by `createInitialData()` and persisted to `backend/data/store.json`. **No external database, no new service and no new runtime dependency are introduced.**

**The update shall deliver six changes:**

| CR | Change | Business / usability outcome |
|----|--------|------------------------------|
| CR-01 | Seller and buyer actions are recorded in an activity collection; each account can read **only its own** log; realistic seller entries are seeded | Reliable, testable activity history; the moderator no longer sees other users' personal history (privacy) and no longer drowns in a cluttered global feed |
| CR-02 | Moderation surface hidden from non-moderators, `mod` role enforced server-side, and moderation expanded with manual force-hide, remove, suspend, mute and clear/approve-flag actions, each audited | Moderation becomes a real control surface instead of a single 45-minute stale rule; authority is enforced at the API, not only in the UI |
| CR-03 | Each stall carries a nested `items` array (id, name, price, stock, isAvailable) with live per-item stock and buyer-side quantity selection | Buyers can pick and reserve individual products instead of reading a free-text description; sellers can operate a multi-product stall |
| CR-04 | In-app chat console with threads, message feed, 2–3 s polling, Inbox tab, quick replies, two-pane desktop and slide-over mobile layouts | Enquiries stop leaking into WhatsApp and become tracked, contextual conversations |
| CR-05 | Selecting a listing scrolls to and focuses the map, the map stays visible behind a re-docked stall menu, and the backdrop blur is removed | The map — the core value of a location-based marketplace — is no longer obscured at the exact moment it is most needed |
| CR-06 | A 5 px screen-proximity check on pin activation shows a floating selector listing every overlapping stall | Stalls that share a location (e.g. inside Anjung Siswa) become individually selectable |

**Application benefits:**

- **Privacy and trust:** personal activity is visible only to its owner; enforcement actions are auditable.
- **Operational control:** moderators can act on any listing immediately, not only on a timer.
- **Transactional clarity:** item-level selection removes the ambiguity that caused wasted walks (problem P2 in the baseline SRS).
- **Friction reduction:** an in-app thread replaces the external messaging hop (problem P3).
- **Discoverability:** a legible, focused map and disambiguated overlapping pins make dense campus locations usable.

**Out of scope for this release** (see also Appendix D):

- Persistent database, migrations, message pagination beyond the in-memory store.
- Payment, delivery, push notifications, e-mail/SMS, file or image attachments in chat, typing indicators, presence.
- Moderator access to private chat content (deliberately excluded — see FR-CHAT-13).
- Reputation scoring, recommendations, multi-campus operation.

---
### 1.3 Definitions, Acronyms, and Abbreviations

| Term | Definition |
|------|------------|
| **V2U / Vendor2U** | The campus location-based marketplace defined in the baseline SRS. |
| **Update release** | Version 1.1 of the requirements; a delta applied to the v1.0 MVP. |
| **Activity record** | A single immutable entry describing one state-changing user action (`activities` collection). |
| **Activity log** | The ordered, **per-account** view of activity records belonging to the signed-in user. |
| **Audit trail** | Ordered list of moderator enforcement actions with actor, target and reason, shown only inside the moderation console. |
| **`mod`** | The canonical role value for a moderator account. Supersedes the v1.0 value `admin`. |
| **Moderation state** | Additional stall state maintained by moderation: `Hidden`, `Suspended`, `Muted`, `Removed` (see Appendix B.3). |
| **Force-hide** | Moderator action that removes a listing from buyer discovery while it stays visible to its owner, restorable. |
| **Suspend** | Time-boxed freeze of a stall (15 min – 24 h) that blocks publishing, stock updates and boosts. |
| **Mute** | Indefinite removal of a stall from discovery plus a block on new seller chat messages, reversible by a moderator. |
| **Clear / approve flag** | Moderator decision that a flagged (reported or auto-stale) listing is acceptable and stays visible. |
| **Auto-stale flag** | Automatic marking of a live listing whose `lastUpdatedAt` is older than 45 minutes (baseline FR-STOCK-03). |
| **Stall item** | One sellable product inside a stall listing: `{ id, name, price, stock, isAvailable }`. |
| **Item stock** | Integer remaining quantity for one stall item; `0` means unavailable. |
| **Derived stall status** | Stall-level `stockStatus` and `priceLabel` computed from its items, never stored independently. |
| **Legacy listing** | A listing created before CR-03 that has no `items` array; rendered as one synthesized item. |
| **Chat thread** | A conversation between exactly one buyer and one seller about one listing, with optional item context. |
| **Item context** | The stall name plus the item(s) and quantities a buyer had selected when the thread was opened. |
| **Quick-reply chip** | A one-tap canned message that inserts text into the chat composer. |
| **Polling** | Periodic re-fetch of thread messages while the chat console is open (2–3 s interval). |
| **Pin** | A map marker for one active listing (baseline term). |
| **Proximity selector** | Floating dropdown listing all stalls whose pins fall within 5 screen pixels of the activated pin at the current zoom. |
| **Container point** | Leaflet pixel coordinate of a geographic position relative to the map container, at the current zoom. |
| **Docked stall sheet** | The stall detail surface, rendered as a bottom sheet on mobile and a side panel on desktop, over a visible map. |
| **Stall sheet** | Buyer-facing detail surface for one listing (replaces the centred modal of v1.0). |
| **Unread indicator** | Visual marker on a thread row and numeric badge on the Inbox tab. |
| **PDPA** | Personal Data Protection Act (Malaysia). |
| **FR / NFR / CON / TC / CR** | Functional Requirement / Non-Functional Requirement / Constraint / Test Case / Change Request identifiers. |

---
### 1.4 References

| ID | Document | Description |
|----|----------|-------------|
| R6 | *Vendor2U_SRS.md* v1.0 (`sourcedoc/srs/`) | Baseline requirements specification; this document amends it. |
| R7 | **Peer review of the prototype** (Dec 2026) | Source of the six remediation items CR-01 … CR-06, including the privacy observation that a moderator must not see another account's activity log. |
| R8 | `README.md` (repository root) | As-built description of implemented modules and run instructions. |
| R9 | `backend/seed.js`, `backend/server.js` | As-built data model, endpoints and route guards cited as evidence in §1.6. |
| R10 | `frontend/src/App.jsx`, `CampusMap.jsx`, `ListingDetailModal.jsx`, `AdminConsole.jsx`, `SellerDashboard.jsx`, `MyActivityView.jsx` | As-built UI cited as evidence in §1.6. |
| R11 | IEEE Std 830 / IEEE 29148 | Structural standard for this specification. |
| R12 | Leaflet 1.9 API reference | Basis for `latLngToContainerPoint`, `flyTo`, `panBy` and `getZoom` used by FR-MAP and FR-PIN. |

### 1.5 Overview

**Section 1** defines the document, its scope, vocabulary, sources and the six changes with the evidence that motivates them. **Section 2** describes the product as it stands and as it must become: the prototype's in-memory architecture, the update's functions, its users, constraints and assumptions. **Section 3** is the normative core: external interfaces (screens and API endpoints), functional requirements organised by module — `FR-ACT`, `FR-MOD`, `FR-ITEM`, `FR-CHAT`, `FR-MAP`, `FR-PIN`, `FR-SEED` — followed by performance, design constraints, system attributes and other requirements. **Section 4** contains the glossary, analysis models (data shapes, state diagrams, interaction sequences), the traceability matrix, the MoSCoW summary, the acceptance-test catalogue, and implementation/migration notes.

Requirements are written with **shall** when mandatory, **should** when desirable and **may** when optional. Every functional requirement carries a **MoSCoW** priority (M = Must, S = Should, C = Could, W = Won't) and a **source** reference (R7 for review-driven items, R6/R9/R10 for baseline or as-built dependencies).

---
### 1.6 Change and Defect Register (CR-01 … CR-06)

Each item below was raised in the peer review (R7). The **Observed** text cites the current code so the finding is verifiable rather than anecdotal; **Required outcome** states the target behaviour that §3 specifies; **Superseded rule** names the v1.0 behaviour that must no longer hold.

| CR | Title | Type | Severity | Requirements | Primary components |
|----|-------|------|----------|--------------|--------------------|
| CR-01 | Activity log and seller seed data | Defect (privacy + incomplete instrumentation) | High | FR-ACT-01…08, FR-SEED-03, FR-SEED-04 | `backend/server.js`, `backend/seed.js`, `MyActivityView.jsx` |
| CR-02 | Expanded moderation controls and role visibility | Defect + enhancement | High | FR-MOD-04…13, FR-SEED-06 | `App.jsx`, `AdminConsole.jsx`, `backend/server.js`, `seed.js` |
| CR-03 | Multi-item product selection inside live stalls | Enhancement | High | FR-ITEM-01…10, FR-SEED-02 | `backend/server.js`, `seed.js`, `SellerDashboard.jsx`, stall sheet |
| CR-04 | Integrated in-app chat console | Enhancement | Medium | FR-CHAT-01…15, FR-SEED-05 | new inbox/chat components, `server.js`, `api.js`, `i18n.js` |
| CR-05 | Listing-to-map focus and visible map behind the stall menu | Usability defect | Medium | FR-MAP-01…07 | `App.jsx`, `CampusMap.jsx`, stall sheet |
| CR-06 | Overlapping map pins dropdown (5 px selector) | Usability defect | Medium | FR-PIN-01…09, FR-SEED-01 | `CampusMap.jsx`, `seed.js` |

#### 1.6.1 CR-01 — Activity log and seed data

- **Observed.** No `activities` collection exists: `createInitialData()` in `backend/seed.js` returns only `users`, `listings`, `reservations`, `enquiries`, `reports` and `notifications`, so seller actions produce no history at all. The history a moderator can see today is the reservation and enquiry list, because both read handlers widen their filter with `|| req.user.role === 'admin'` (`GET /api/reservations`, `GET /api/enquiries`). "My Activity" (`MyActivityView.jsx`) renders only that user's reservations, enquiries and notifications.
- **Impact.** Seller behaviour cannot be demonstrated or tested; the moderator sees buyers' personal transaction history (a PDPA-relevant leak); a single global feed would be unusable as a moderation tool because it mixes every user's history.
- **Required outcome.** A single append-only activity collection records buyer **and** seller actions. Reads are scoped to the acting account only, so the moderator account cannot read Aisyah's activity. Moderator enforcement actions are recorded separately as an audit trail. Seed data contains realistic seller activity entries plus Aisyah's buyer entries.
- **Superseded rule.** v1.0 allowed an `admin` account to list every reservation and every enquiry.

#### 1.6.2 CR-02 — Expanded moderation controls and role visibility

- **Observed.** The "Moderation" button is rendered unconditionally in the desktop navigation and in the mobile tab bar (`App.jsx`); a non-moderator who opens it sees a "Moderator Access Only" card (`AdminConsole.jsx`) instead of nothing. Backend authority checks are `req.user.role !== 'admin'` on the reports routes only, and the moderation role value in seed data is `admin`, not `mod`. The only moderation actions available are `dismiss` and `remove_listing` on a report; the only other control is the automatic 45-minute `isStale` flag computed in `GET /api/listings`.
- **Impact.** The moderation surface is visible to every role, the role gate is advisory, and moderators cannot act on a problematic listing that nobody reported.
- **Required outcome.** The moderation navigation link and panel are absent unless `user.role === 'mod'`; every moderation endpoint enforces `mod`; moderators can force-hide/restore, force-remove, suspend, mute and clear/approve flags on any listing; every action is recorded with a reason.
- **Superseded rule.** v1.0 exposed moderation to all roles and limited moderator action to the report queue and the automatic stale rule.

---
#### 1.6.3 CR-03 — Multi-item product selection inside live stalls

- **Observed.** Each listing stores a scalar `price`, a free-text `priceLabel` and a stall-level `stockStatus`; the individual products are prose inside `description` (for example the mochi/nasi-lemak text of `lst-1` and the matcha/teh-ais text of `lst-2`). Buyers can therefore reserve only a stall-level quantity, and sellers can only switch a stall-level status.
- **Impact.** Buyers cannot choose a specific product or quantity; sellers of multi-product stalls cannot express stock per product; the reservation record cannot state what was reserved.
- **Required outcome.** Every stall carries an `items` array; sellers add, edit, restock and retire items; buyers select items and quantities with live stock counts; stall-level price and status are derived from the items.
- **Superseded rule.** v1.0 treated a stall as a single product with one price and one status.

#### 1.6.4 CR-04 — Integrated in-app chat console

- **Observed.** `enquiries` is a one-shot record holding one `message` and one optional `reply`; the buyer writes it in an inline form inside the stall modal, the seller answers in a reply box in Seller Studio, and there is no conversation view, no unread state, no Inbox tab, and no polling faster than the global 8 s `refreshAll` interval.
- **Impact.** Enquiries are shallow, cannot continue, and push real conversations back to WhatsApp — the exact behaviour Vendor2U exists to replace.
- **Required outcome.** Threaded chat backed by an in-memory `chats` collection, polled every 2–3 s while open, reachable from a top-level Inbox tab and from the stall's "Direct Enquiry" action, with the stall and selected items pinned as context.
- **Superseded rule.** v1.0 treated an enquiry as a single message plus a single reply and provided no chat navigation entry.

#### 1.6.5 CR-05 — Listing-to-map focus and visible map behind the stall menu

- **Observed.** Selecting a listing sets `selectedListing` only; nothing scrolls the page and nothing pans the map. The stall detail is a centred overlay with `bg-ink/50 … backdrop-blur-sm` and `max-h-[92vh]`, so after scrolling down the feed the buyer gets a blurred, full-screen card with the map off-screen behind it.
- **Impact.** Location context — pin position, distance, route — is lost at the moment of decision, which is the main reason buyers walk to the wrong place.
- **Required outcome.** Selection brings the map into view, flies to the stall pin, keeps the map legible (no blur) and docks the stall menu as a bottom sheet on mobile and a side panel on desktop, offsetting the centre so the highlighted pin is never covered.
- **Superseded rule.** v1.0 opened a centred, blurred modal without moving the page or the map.

#### 1.6.6 CR-06 — Overlapping map pins dropdown (5 px selector)

- **Observed.** Every pin is placed at its exact coordinates and its click handler selects that listing immediately; there is no hit-testing between pins. Pins are 74 × 28 px chips, so two stalls a few metres apart at zoom 16–17 occupy the same pixels. Seed data also contains a single Anjung Siswa stall, so the overlap cannot even be reproduced from the demo dataset.
- **Impact.** The pin underneath is unreachable; buyers cannot select a specific stall in a dense location such as Anjung Siswa.
- **Required outcome.** On pin activation the system measures the screen distance to every other visible pin at the current zoom; when two or more pins fall within 5 px it presents a floating selector listing each stall (name, live/stock badge, item preview) so the buyer picks the exact stall. Seed data must include co-located stalls so the behaviour is demonstrable.
- **Superseded rule.** v1.0 assumed one pin per screen position.

#### 1.6.7 Review items explicitly out of scope

The review raised one speculative idea that this release deliberately declines: **showing every user's activity log to moderators**. Putting all accounts' activity into one moderator view would clutter the log and expose personal history, contrary to PDPA data-minimisation. The requirement adopted instead is per-account ownership (FR-ACT-04, FR-ACT-05) with a separate, purpose-built audit trail for moderation actions (FR-ACT-06, FR-MOD-11). This decision is recorded in Appendix D.

---
## 2. Overall Description

### 2.1 Product Perspective

Vendor2U is a self-contained campus marketplace that replaces ad-hoc WhatsApp/Telegram promotion with a location-aware catalogue of live and passive listings. This release does not add a new system boundary; it deepens four existing surfaces (activity history, moderation, stall detail, map interaction) and adds one new one (chat).

**2.1.1 System context.** Three actors interact with one application: **Buyer**, **Seller** and **Moderator** (`mod`). The system consumes an external map-tile provider (OpenStreetMap) and the browser geolocation API; everything else — listings, items, activities, chats, reservations, reports — lives inside the application's own in-memory store. Payments and delivery remain outside the boundary.

**2.1.2 As-built architecture (constrains every requirement in §3).**

| Layer | Implementation | Consequence for this release |
|-------|----------------|------------------------------|
| Frontend | React 18 SPA, Vite, Tailwind, lucide icons, Leaflet map; components under `frontend/src/components/` | New surfaces are components; no routing change — tabs are state in `App.jsx` |
| API client | `frontend/src/api.js` — thin `fetch` wrapper adding the bearer token | Every new endpoint needs one method here |
| Backend | Express (`backend/server.js`), stateless HMAC bearer tokens, role in the token payload | Role changes must be re-issued by login; guards read `req.user.role` |
| Store | Single `db` object loaded from `backend/data/store.json`, written on each mutation; on Vercel redirected to `os.tmpdir()` | New collections must be added to `createInitialData()` **and** survive `POST /api/demo/reset` |
| Background work | `runExpiryWorker()` every 15 s (non-serverless only) | Suspension expiry belongs here (FR-MOD-08) |
| i18n | `frontend/src/i18n.js` — `en` and `ms` dictionaries | Every new string must exist in both dictionaries (NFR-USA-04) |

**2.1.3 Target state after this release.**

- `db.activities` — append-only, per-actor activity records (CR-01).
- `db.listings[].items[]` — stall items with integer stock (CR-03).
- `db.listings[].moderation` — hidden/suspended/muted/flag-cleared state (CR-02).
- `db.chats[]` — threads with message arrays and read markers (CR-04).
- `db.auditLog[]` — moderator enforcement trail (CR-02).
- Role vocabulary: `buyer` | `seller` | `mod` (CON-09).

**2.1.4 User interfaces.** Mobile-first responsive web UI. This release changes: the top navigation and mobile tab bar (conditional Moderation, new Inbox), the "My Activity" tab (own activity log), the moderation console (state badges, action menu, audit trail), Seller Studio (item editor, per-item stock), the buyer stall surface (docked sheet with interactive item rows), the map (focus behaviour, pin proximity selector) and a new inbox/chat console (two-pane desktop, slide-over mobile).

**2.1.5 Hardware interfaces.** Unchanged: browser geolocation for the buyer's position and the seller's check-in coordinates. No new hardware. Pin proximity and map focus use device-independent CSS pixels.

**2.1.6 Software interfaces.** Internal HTTPS/REST only (Appendix F lists endpoints). External: OpenStreetMap raster tiles. No payment gateway, no messaging provider, no push service.

**2.1.7 Communications interfaces.** HTTPS request/response. Near-real-time behaviour is achieved by **polling**: 8 s global listing refresh (existing) and 2–3 s message polling while a chat is open (new). No WebSocket is introduced, keeping the serverless deployment viable.

**2.1.8 Memory and operations.** All state is process memory, so collections are bounded: activity records are capped per account (FR-ACT-07), messages are capped per thread (FR-CHAT-01), and demo reset restores a deterministic seed (FR-SEED-07). The serverless path cannot rely on timers, so suspension expiry must also be evaluated lazily on read (FR-MOD-08).

**2.1.9 Site adaptation.** The pilot remains single-campus (UMS). Landmarks come from `UMS_LANDMARKS`; the new Anjung Siswa seed stalls use coordinates inside that landmark's footprint so the overlap demonstration is geographically plausible.

---
### 2.2 Product Functions

The update adds or reshapes the following functions. Functions not listed here are unchanged from v1.0.

- **Activity history (CR-01).** The system records every state-changing action of buyers and sellers in an append-only activity collection, and shows each account its own ordered history. Moderator enforcement actions are recorded separately as an audit trail.
- **Moderation control (CR-02).** The moderation surface exists only for `mod` accounts and is enforced at the API. A moderator can force-hide/restore, force-remove, suspend, mute, and clear/approve flagged listings, each with a reason and an audit entry.
- **Itemised stalls (CR-03).** Sellers describe a stall as a set of items, each with its own price, stock and availability; buyers inspect and select items with live stock counts; stall-level price and status are derived.
- **In-app chat (CR-04).** Buyers and sellers converse in threads tied to a listing and to the items in question, with unread tracking, quick replies and a dedicated Inbox.
- **Map focus (CR-05).** Selecting a listing brings the map into view, centres it on the stall pin with padding for the docked panel, and keeps the map legible and interactive.
- **Pin disambiguation (CR-06).** Activating a pin that shares its screen position with other pins presents a proximity selector listing those stalls.
- **Demonstrable seed data (§3.2.7).** The shipped dataset exercises every new behaviour — seller activity entries, itemised stalls, co-located Anjung Siswa stalls, seeded chat threads and a moderation-state example — and is restored by the existing demo reset.

### 2.3 User Characteristics

| User class | Description | Technical expertise | Key needs in this release |
|------------|-------------|---------------------|---------------------------|
| **Student Buyer** | UMS students discovering food stalls, pop-up booths and P2P listings. | Comfortable with mobile apps and messaging; low tolerance for friction. | See exactly what a stall sells and how much is left; pick items; talk to the seller inside the app; understand where the stall is on the map. |
| **Campus Seller** | Student micro-entrepreneurs, pop-up operators, club booths and P2P sellers. | Variable; often first-time sellers. | List several products in one stall; restock one item without touching the others; answer buyers quickly from one console. |
| **Moderator (`mod`)** | Pilot operator (project team) responsible for listing quality and abuse handling. | Higher; uses a management view. | Act on any listing immediately; understand why a listing is flagged; keep a defensible record of every action; **not** be exposed to other users' private activity or private chats. |
| **Peer reviewer / assessor** | Evaluates the prototype against this SRS. | High. | Reproduce each of the six findings and confirm the specified behaviour with the seeded dataset. |

**Privacy expectation (normative context).** A moderator is a role with enforcement powers, **not** a super-user who reads personal history. The review explicitly warned that pooling every account's activity into the moderator's log would clutter it and expose private behaviour; this specification therefore separates *activity* (private to its owner) from *audit* (moderator-only, about moderator actions). See FR-ACT-04, FR-ACT-06 and FR-CHAT-13.

---
### 2.4 Constraints

Baseline constraints **CON-01 … CON-07** (software-only MVP, no SSM requirement, freemium model, single-campus pilot, PostgreSQL/PostGIS as the *long-term* direction, PDPA compliance, bounded development window) remain in force. The following are added by this release.

- **CON-08 — In-memory persistence only.** No external database may be introduced. Every new collection (`activities`, `chats`, `listings[].items`, `listings[].moderation`, `auditLog`) is created by `createInitialData()`, held on the server's `db` object, written to the existing store file, and restored by `POST /api/demo/reset`.
- **CON-09 — Canonical moderation role is `mod`.** The value `admin` is deprecated. Seed data migrates the moderator account to `role: 'mod'`; a single helper (FR-MOD-05) is the only place allowed to interpret the legacy value, so no other module needs to know both names.
- **CON-10 — Polling budget and timer ownership.** Chat polling (2–3 s) is owned by the chat console and must start on open and stop on close/hide. It must not be layered onto the global 8 s listing refresh, which would multiply request volume and duplicate timers.
- **CON-11 — Pixel geometry at current zoom.** Proximity decisions are made with Leaflet container-point coordinates for the zoom level in effect at the moment of interaction; cached pixel positions across zoom changes are prohibited.
- **CON-12 — Derived, not stored, stall status.** Stall-level `stockStatus` and `priceLabel` are computed from `items` by one shared helper on both server and client. Storing them independently is prohibited because it permits contradictory state.
- **CON-13 — Prototype scope limits.** No attachments, no typing indicators, no presence, no push notifications, no message editing or deletion history, no moderator access to chat bodies.

### 2.5 Assumptions and Dependencies

**Assumptions:**

- **A6.** The reviewer's premise that "moderators can view buyer activity" refers to the reservation/enquiry list currently exposed to `admin`, not to a pre-existing activity collection; consequently FR-ACT creates the collection and FR-ACT-05 closes that exposure.
- **A7.** Renaming the role from `admin` to `mod` is acceptable for the prototype; existing sessions must sign in again because the role is carried inside the signed token.
- **A8.** The 5 px proximity threshold is a starting value chosen for finger-sized targets; it is configurable in one constant without code changes elsewhere (FR-PIN-09).
- **A9.** Buyers and sellers transact offline (cash/QR) as in v1.0, so item stock is informational except where a reservation is explicitly accepted (FR-ITEM-09).
- **A10.** The demo dataset (five accounts: one buyer, three sellers, one moderator) remains the test vehicle; no load-testing dataset is required for this release.

**Dependencies:**

- **D5.** Leaflet's `latLngToContainerPoint`, `flyTo`, `panBy` and `getZoom` remain available in the bundled Leaflet version (R12).
- **D6.** The existing bearer-token flow continues to carry `role`, so a role check requires no extra lookup on the serverless path.
- **D7.** The global 8 s refresh in `App.jsx` remains the source of listing freshness; item stock updates must therefore also update `lastUpdatedAt` so the stale rule stays meaningful.

---
## 3. Specific Requirements

### 3.1 External Interface Requirements

#### 3.1.1 User Interfaces

Baseline UI requirements **UI-01 … UI-06** remain in force. The following are added.

| ID | Requirement | Traces to |
|----|-------------|-----------|
| UI-07 | The navigation shall render the **Moderation** entry only when `user.role === 'mod'`, in both the desktop navigation and the mobile tab bar, and shall render no placeholder card when the role does not match. | FR-MOD-04 |
| UI-08 | The navigation shall provide an **Inbox** entry (desktop navigation and mobile tab bar) with an unread-count badge. | FR-CHAT-04, FR-CHAT-12 |
| UI-09 | The "My Activity" tab shall present the signed-in account's own activity records newest-first, each with an icon, a one-line summary, the affected entity label and a relative timestamp. | FR-ACT-07 |
| UI-10 | The moderation console shall present listing state badges (`Active`, `Hidden`, `Suspended`, `Muted`, `Removed`, `Flagged`), a state filter, a per-listing action menu and an audit trail of moderator actions with actor, action, reason and time. | FR-MOD-13, FR-MOD-11 |
| UI-11 | Seller Studio shall provide an item editor for each stall: add item, edit name/price, adjust stock with −/+ controls, toggle availability, remove item; every control shall apply without a full page reload. | FR-ITEM-02…05 |
| UI-12 | The buyer stall sheet shall render one row per item with name, unit price, live stock count, availability state, and a quantity stepper bounded by the remaining stock; rows for unavailable items shall be visibly disabled and non-selectable. | FR-ITEM-07 |
| UI-13 | The chat console's thread list shall show, per thread: stall name and counterpart handle, latest message preview, relative timestamp, and an unread indicator. | FR-CHAT-05 |
| UI-14 | The chat message window shall show a pinned mini-header (stall name plus selected-item chips), a scrollable message feed, quick-reply chips above the composer, and a single-line text input with a send control. | FR-CHAT-07…10 |
| UI-15 | On viewports narrower than 768 px the chat console shall open as a slide-over drawer occupying at most 92 vh, with a visible close/back control and a drag handle. | FR-CHAT-06 |
| UI-16 | The stall sheet shall be docked — bottom sheet on viewports narrower than 1024 px (max 55 vh, collapsible) and right-side panel 380–420 px wide on larger viewports — and shall never cover the map with a blur filter. | FR-MAP-03, FR-MAP-04 |
| UI-17 | The pin proximity selector shall render at the activation point as a compact floating list, one row per overlapping stall, each row showing stall title, Live/Passive and stock badge, and an item preview. | FR-PIN-02, FR-PIN-03 |
| UI-18 | Every new surface shall present explicit loading, empty and error states, and shall surface server errors as a dismissible toast containing the server message. | FR-ACT-07, FR-CHAT-11, FR-MOD-05 |
| UI-19 | Every new interactive surface (selector, sheet, drawer, composer) shall be operable by keyboard and expose correct roles and labels, with focus trapped inside an open drawer or sheet and returned to the invoking control on close. | NFR-USA-03 |
| UI-20 | Every user-facing string introduced by this release shall exist in both the `en` and `ms` dictionaries of `frontend/src/i18n.js`. | NFR-USA-04 |

#### 3.1.2 Hardware Interfaces

- **HWI-03.** The system shall continue to obtain the buyer's position from the browser geolocation API and shall degrade to landmark selection when permission is denied (baseline HWI-01/02 unchanged).
- **HWI-04.** Pin proximity shall be computed in CSS pixels so that behaviour is identical across device pixel ratios; no hardware-specific tuning is permitted.

---
#### 3.1.3 Software Interfaces

The frontend communicates with the backend through the existing authenticated JSON/REST channel (`frontend/src/api.js`). Each row below is an endpoint this release requires; **all authenticated endpoints expect `Authorization: Bearer <token>`**.

| ID | Method & path | Purpose | Access rule |
|----|---------------|---------|-------------|
| SWI-05 | `GET /api/activities` | Return the caller's own activity records, newest first | Any authenticated user; result scoped to the caller |
| SWI-06 | `PATCH /api/mod/listings/:id/visibility` | Force-hide, restore or remove a listing | `mod` only |
| SWI-07 | `POST /api/mod/listings/:id/suspend` | Suspend a stall for a bounded duration | `mod` only |
| SWI-08 | `POST /api/mod/listings/:id/mute` | Mute or unmute a stall | `mod` only |
| SWI-09 | `PATCH /api/mod/reports/:id` | Clear/approve or reject a flag (replaces the v1.0 `PATCH /api/reports/:id` semantics) | `mod` only |
| SWI-10 | `GET /api/audit` | Return moderation audit entries | `mod` only |
| SWI-11 | `GET /api/chats` | List the caller's threads with last message and unread counts | Participants only |
| SWI-12 | `POST /api/chats` | Open or reuse a thread for a listing with item context | Buyer or seller participant |
| SWI-13 | `GET /api/chats/:id/messages?since=<iso>` | Fetch messages created after `since` | Participants only |
| SWI-14 | `POST /api/chats/:id/messages` | Append a message | Participants only; seller blocked when muted |
| SWI-15 | `POST /api/chats/:id/read` | Mark the thread read for the caller | Participants only |
| SWI-16 | `POST /api/listings/:id/items` | Add an item to the caller's stall | Listing owner |
| SWI-17 | `PATCH /api/listings/:id/items/:itemId` | Edit one item (name, price, stock, availability) | Listing owner |
| SWI-18 | `DELETE /api/listings/:id/items/:itemId` | Remove one item | Listing owner |
| SWI-19 | `PATCH /api/listings/:id/items/:itemId/stock` | Adjust one item's stock with a delta | Listing owner |
| SWI-20 | `POST /api/reservations` (extended body) | Accept `items[]` alongside the existing quantity | Buyer (path unchanged) |

**Error contract.** Authentication failures return **401**; role failures return **403** with `{ "error": "Moderator access required." }`; validation failures return **400** with a human-readable `error`; missing entities return **404**; the seller listing limit continues to return **429**. The client shall display the `error` string verbatim rather than inventing its own wording.

**Backward compatibility.** The v1.0 `GET /api/enquiries` and `PATCH /api/enquiries/:id/reply` endpoints may remain, but "Direct Enquiry" now calls SWI-12. Where a seeded enquiry exists for a listing, the system shall be able to present it as the opening messages of the corresponding thread (FR-CHAT-02).

#### 3.1.4 Communications Interfaces

- **CMI-03.** All requests shall use HTTPS and JSON bodies; no new protocol is introduced.
- **CMI-04.** Chat freshness shall be obtained by polling `GET /api/chats/:id/messages?since=` at an interval of **2000–3000 ms** while the console is open and the document is visible.
- **CMI-05.** Polling shall pause on `document.hidden`, resume on `visibilitychange`, and be cancelled when the console closes or the component unmounts; at most one poll loop per open thread shall exist at any time.

#### 3.1.5 Data Interfaces

JSON shapes for `activity`, `stall item`, `chat thread`, `message`, `moderation block` and `audit entry` are normative and are defined in **Appendix B.1**. Clients shall not assume fields that Appendix B.1 does not declare, and shall tolerate unknown extra fields.

---
### 3.2 Functional Requirements

Functional requirements are organised by module, each with a unique identifier, a statement using **shall**, a MoSCoW priority and a source. Where a requirement needs processing rules or error behaviour, these follow the table for that module.

#### 3.2.1 Activity Log and Audit Trail (FR-ACT) — CR-01

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-ACT-01 | The system shall maintain a single append-only `activities` collection. Each record shall contain `id`, `actorId`, `actorName`, `actorRole`, `action`, `entityType`, `entityId`, `entityLabel`, `summary`, `scope`, `meta` and `createdAt`, and new records shall be inserted at the head of the collection. | M | R7, R6 |
| FR-ACT-02 | The system shall record the following **seller** actions: stall opened (live or passive listing published), item added, item updated, item removed, item stock changed, item availability changed, listing edited, listing ended, pin moved, listing boosted, reservation accepted/declined/fulfilled, seller reply sent. | M | R7 |
| FR-ACT-03 | The system shall record the following **buyer** actions: reservation created, reservation cancelled, chat started, message sent, listing followed/unfollowed, listing reported. | M | R7 |
| FR-ACT-04 | The system shall expose the activity log only to the account that produced it: `GET /api/activities` shall return records whose `actorId` equals the authenticated user's id and shall not accept any parameter that widens that scope. | M | R7, R6 |
| FR-ACT-05 | The system shall not expose one account's activity to another account, including moderators. The reservation and enquiry read endpoints shall be scoped to `buyerId === user.id` or `sellerId === user.id` and shall no longer widen their filter for a moderator. | M | R7 |
| FR-ACT-06 | The system shall record moderator enforcement actions as activity records with `scope: "moderation"`, and shall expose them only through the moderator audit trail (`GET /api/audit`) and the acting moderator's own log; the affected user shall receive a notification instead of the audit record. | S | R7 |
| FR-ACT-07 | The "My Activity" view shall render the caller's own activity records newest-first, capped at the **200 most recent records per account** (older records are discarded on write), and shall display an explicit empty state when the account has no records. | M | R7 |
| FR-ACT-08 | The seeded dataset shall contain realistic **seller** activity records for all three demo sellers (stall opened, item added, stock updated) and **buyer** activity records for the single demo buyer, so that both roles' logs can be demonstrated immediately after `POST /api/demo/reset`. | M | R7 |

**FR-ACT processing rules.**

1. A single server-side helper (`recordActivity`) shall be the only writer of `activities`; it generates `id` as `act-<8 hex>`, sets `createdAt` to the current ISO timestamp, defaults `scope` to `"account"`, and trims the actor's records beyond 200.
2. Summary text is generated server-side from a fixed vocabulary so the same action always reads the same way, e.g. `Opened live stall "Japanese Mochi & Nasi Lemak"`, `Updated stock: Matcha Mochi 5 → 3`, `Added item "Iced Matcha Latte" (RM 4.50)`.
3. Activity recording is **non-blocking**: an activity write failure shall not fail the user's primary operation, but a failed primary operation shall never produce an activity record.
4. Deleting a listing does not delete its activity records; records keep `entityLabel` so history stays readable after removal.

**FR-ACT error handling.**

| Condition | Behaviour |
|-----------|-----------|
| No token / invalid token on `GET /api/activities` | `401` — "Authentication required. Please log in." |
| Authenticated user with no records | `200` with `{ activities: [] }`; UI shows the empty state (UI-18) |
| Any request attempting `?actorId=`, `?userId=` or `?all=true` | Parameter ignored; response remains scoped to the caller (FR-ACT-04) |
| Activity write throws | Primary operation still succeeds; the error is logged server-side only |

---
#### 3.2.2 Moderation Control and Role Visibility (FR-MOD) — CR-02

Baseline FR-MOD-01 … FR-MOD-03 (report a listing, review/investigate, enforce listing limits) remain in force. The following extend that module.

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-MOD-04 | The system shall render the Moderation navigation entry and the moderation panel **only** when `user.role === 'mod'`. For every other role the entry shall be absent from the desktop navigation and the mobile tab bar, and selecting the moderation tab programmatically shall be ignored. | M | R7 |
| FR-MOD-05 | The backend shall enforce `role === 'mod'` on **every** moderation route (reports list/resolve, visibility, suspend, mute, audit) through a single `isModerator(user)` helper, returning `403 { "error": "Moderator access required." }` for any other role, including `buyer`, `seller` and the legacy `admin` value. | M | R7, R9 |
| FR-MOD-06 | A moderator shall be able to **force-hide** any active listing and later **restore** it. A hidden listing shall be absent from buyer discovery (map pins, feed, search, chat entry points) while remaining visible to its owner in Seller Studio with a `Hidden` badge. | M | R7 |
| FR-MOD-07 | A moderator shall be able to **force-remove** any listing. Removal is terminal: the listing keeps `status: "Removed"`, disappears from discovery and from the owner's active list, and cannot be restored — only re-published as a new listing. | M | R7 |
| FR-MOD-08 | A moderator shall be able to **suspend** a stall for a bounded duration between **15 minutes and 24 hours** with a mandatory reason. While suspended the stall is excluded from discovery and its owner cannot publish, update stock or boost. Expiry shall be evaluated by the expiry worker and again lazily on read so serverless deployments release it. | S | R7 |
| FR-MOD-09 | A moderator shall be able to **mute** a stall indefinitely and unmute it. A muted stall is excluded from discovery and its seller cannot send new chat messages; existing threads remain readable to both parties with an explanatory banner. | S | R7 |
| FR-MOD-10 | A moderator shall be able to **clear/approve** a flagged listing — dismissing a buyer report or clearing an automatic 45-minute stale flag — so the listing stays visible. After approval the same stale condition shall not re-raise a flag for **45 minutes** (`flagClearedAt` cooldown) or until the seller next updates the listing. | M | R7, R6 |
| FR-MOD-11 | Every moderator action shall require a reason of at least 5 characters and shall append one `auditLog` entry (`id`, `actorId`, `actorName`, `action`, `listingId`, `listingTitle`, `reason`, `previousState`, `newState`, `createdAt`) plus one activity record with `scope: "moderation"`. | M | R7 |
| FR-MOD-12 | The system shall notify the affected seller (in-app notification) of every enforcement action, naming the action, the listing and the reason, and stating the expiry time where the action is time-boxed. | S | R7 |
| FR-MOD-13 | The moderation console shall list every active listing with its moderation state badge, allow filtering by state, present the stale-flag queue (live listings whose `lastUpdatedAt` exceeds 45 minutes) and expose the permitted actions per state. | S | R7 |

**FR-MOD moderation-state model.** State is stored on the listing as `moderation = { state, reason, suspendedUntil, flagged, flagClearedAt, updatedAt, updatedBy }`, where `state` is one of `Active`, `Hidden`, `Suspended`, `Muted`, `Removed`.

| From | Action | To | Discovery visibility | Owner Studio | Chat |
|------|--------|----|----------------------|--------------|------|
| Active | force-hide | Hidden | Excluded | Visible, `Hidden` badge | Read-only |
| Hidden | restore | Active | Included | Visible | Writable |
| Active / Hidden | force-remove | Removed | Excluded (terminal) | Removed from active list | Read-only |
| Active | suspend (15 m – 24 h) | Suspended | Excluded | Visible, suspended + expiry | Seller blocked |
| Suspended | expiry / unsuspend | Active | Included | Visible | Writable |
| Active | mute | Muted | Excluded | Visible, `Muted` badge | Seller blocked, buyer may write |
| Muted | unmute | Active | Included | Visible | Writable |
| Active (stale) | approve / clear flag | Active | Included | Visible | Writable |

**FR-MOD processing rules.**

1. Discovery exclusion is a single predicate in `GET /api/listings`: a listing is discoverable only when `status === 'Active'`, `moderation.state` is not `Hidden`, `Removed` or `Muted`, and any suspension has expired. Map pins inherit the rule because they are derived from that feed.
2. The 45-minute auto-stale rule keeps its existing computation but becomes a **flag**, not an action: it sets `moderation.flagged` and never changes `status`. FR-MOD-10 is the only way a moderator clears it.
3. Enforcement never deletes data; removal changes status only, so activity and audit history stay coherent.
4. `isModerator(user)` is the single authority check. UI gating (FR-MOD-04) is a usability measure and shall never be relied on as a security control.

**FR-MOD error handling.**

| Condition | Behaviour |
|-----------|-----------|
| Non-`mod` role calls any moderation route | `403` — "Moderator access required."; the attempt is not audited as an enforcement action |
| Missing or short reason (< 5 characters) | `400` — "A reason of at least 5 characters is required." |
| Suspension duration outside 15 min – 24 h | `400` — "Suspension must be between 15 minutes and 24 hours." |
| Action on a `Removed` listing | `409` — "This listing has already been removed."; no audit entry |
| Unknown listing id | `404` — "Listing not found." |

---
#### 3.2.3 Itemised Stalls (FR-ITEM) — CR-03

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-ITEM-01 | Every stall listing shall contain an `items` array whose entries each have `id`, `name`, `price` (number, RM), `stock` (non-negative integer) and `isAvailable` (boolean). A listing shall be publishable only when it carries at least one item. | M | R7 |
| FR-ITEM-02 | A seller shall be able to add items to their own stall, up to a maximum of **20** items per stall, supplying a name, a price greater than zero and an initial stock quantity. | M | R7 |
| FR-ITEM-03 | A seller shall be able to edit an item's name and price. Editing shall not reset its stock. | M | R7 |
| FR-ITEM-04 | A seller shall be able to update each item's stock quantity and availability independently and in real time, using −/+ controls and an availability toggle, without reloading the page. Every change shall update the listing's `lastUpdatedAt`. | M | R7 |
| FR-ITEM-05 | A seller shall be able to remove an item from their stall after an explicit confirmation; removal shall be recorded as an activity and shall be refused when it would leave the stall with zero items. | S | R7 |
| FR-ITEM-06 | The system shall derive the stall-level `priceLabel` and `stockStatus` from its items using the rules below, on the server and in the client from the same helper, and shall never store them independently. | M | R7, R6 |
| FR-ITEM-07 | The buyer stall sheet shall render interactive item rows showing name, unit price, live stock count and availability, with a quantity stepper per row bounded by `0 … stock`; unavailable rows (stock `0` or `isAvailable === false`) shall be disabled and shall explain why. | M | R7 |
| FR-ITEM-08 | The system shall carry the buyer's selected items and quantities into (a) the chat thread's item context and (b) the reservation payload, so both the seller and the record state exactly what was requested. | M | R7 |
| FR-ITEM-09 | When a reservation is accepted, the system shall decrement the stock of each reserved item by the reserved quantity; when it is declined or cancelled it shall restore that quantity. Stock shall never fall below zero, and an item reaching zero shall become unavailable automatically. | S | R7 |
| FR-ITEM-10 | A listing without an `items` array (legacy data, or an item-less passive listing) shall be presented as a single synthesized item derived from the listing's `title`, `price` and `stockStatus`, flagged as `legacy: true`, and shall not be editable through the item editor until it is upgraded. | S | R7 |

**FR-ITEM-06 derivation rules.**

| Condition | Derived `stockStatus` |
|-----------|----------------------|
| Every item has `isAvailable === false` or `stock === 0` | `Sold Out` |
| Otherwise, total available stock ≤ 5 **or** any single available item's stock ≤ 2 | `Low Stock` |
| Otherwise | `Available` |

`priceLabel` = `RM x.xx` for a single item; `RM min – RM max` when prices differ; `RM x.xx` when all item prices are equal.

**FR-ITEM validation rules.**

| Field | Rule | Message |
|-------|------|---------|
| `name` | 2–60 characters after trim; required | "Item name must be between 2 and 60 characters." |
| `price` | number > 0, at most 2 decimals | "Item price must be greater than zero." |
| `stock` | integer 0–999 | "Stock must be a whole number between 0 and 999." |
| `isAvailable` | boolean; forced to `false` when `stock === 0` | — |
| Item count | ≤ 20 per stall | "A stall can hold at most 20 items." |
| Ownership | caller must own the listing | `403` — "Only the listing owner can manage its items." |

**FR-ITEM processing rules.**

1. Item ids are generated server-side (`itm-<8 hex>`) and are stable for the lifetime of the item; renaming does not change the id, so chat item context and reservations stay valid.
2. Adjusting stock through SWI-19 applies a delta and returns the resulting item; the client shall reconcile from the response rather than assume the local value.
3. Stock changes are appended to `activities` (FR-ACT-02) and raise the follower notification already defined by the baseline FR-NOTIF-01 when a stall becomes `Sold Out` again available.
4. Because item stock affects buyer confidence, the global 8 s refresh continues to be the propagation mechanism; the seller's own screen updates optimistically and reconciles on response.

**FR-ITEM error handling.**

| Condition | Behaviour |
|-----------|-----------|
| Unknown item id for a known listing | `404` — "Item not found." |
| Removing the last item | `400` — "A stall must keep at least one item. End the listing instead." |
| Non-owner edits an item | `403` — "Only the listing owner can manage its items." |
| Stock delta that would go negative | Clamped to `0`; response returns the clamped item and a `warning` field |
| Editing a legacy listing's synthesized item | `409` — "Upgrade this listing by adding explicit items first." |

---
#### 3.2.4 In-App Chat Console (FR-CHAT) — CR-04

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-CHAT-01 | The system shall maintain a `chats` collection. Each thread shall contain `id`, `listingId`, `stallName`, `buyerId`, `buyerName`, `buyerHandle`, `sellerId`, `sellerName`, `sellerHandle`, `itemContext[]`, `messages[]`, `createdAt`, `lastMessageAt` and `readAt` (per participant). Messages per thread shall be capped at the **200 most recent**; older messages are discarded on write. | M | R7 |
| FR-CHAT-02 | Each message shall contain `id`, `senderId`, `senderName`, `senderRole`, `body` and `createdAt`. Where a legacy enquiry exists for the same listing and participants, it shall be imported as the opening messages of the thread (`buyer` message first, then the seller's reply if any). | M | R7 |
| FR-CHAT-03 | Activating "Direct Enquiry" on a stall shall open the thread for that listing and seller — creating it if absent, reusing it if present — with the currently selected items and quantities attached as item context, and shall open the chat console focused on that thread. | M | R7 |
| FR-CHAT-04 | The system shall provide a top-level **Inbox** entry in the desktop navigation and the mobile tab bar, carrying the total unread message count as a badge. | M | R7 |
| FR-CHAT-05 | The thread list shall display, per thread: stall name with the counterpart's handle, the latest message preview (truncated to one line), a relative timestamp and an unread indicator; threads shall be ordered by `lastMessageAt` descending. | M | R7 |
| FR-CHAT-06 | The chat console shall use a **two-pane** layout on viewports ≥ 768 px (thread list ≈ 320 px beside the message window) and a **slide-over drawer** below that breakpoint, which opens over the current screen and can be dismissed without losing the thread. | M | R7 |
| FR-CHAT-07 | The message window shall display a **pinned mini-header** containing the stall name and chips for the item(s) in context; the header shall remain visible while the feed scrolls. | M | R7 |
| FR-CHAT-08 | The message feed shall be scrollable, align the caller's messages opposite the counterpart's, show a relative timestamp per message and a day separator when the date changes, and auto-scroll to the newest message unless the user has scrolled up, in which case a "jump to latest" control shall appear. | M | R7 |
| FR-CHAT-09 | The console shall offer at least three **quick-reply chips** — "Still available?", "On my way to Anjung Siswa", "Can you hold 1 for me?" — which insert their text into the composer without sending automatically. | M | R7 |
| FR-CHAT-10 | The console shall provide a text input bar; messages shall be 1–500 characters after trim; Enter sends, Shift+Enter inserts a newline; the send control shall be disabled for empty input; a sent message shall appear optimistically and be replaced by the server copy on acknowledgement. | M | R7 |
| FR-CHAT-11 | While the console is open the client shall poll the open thread's messages every **2000–3000 ms**, appending only messages newer than the newest message already held, without duplicating ids; polling shall stop when the console closes or the component unmounts. | M | R7 |
| FR-CHAT-12 | Opening a thread shall mark it read for the caller; unread counts shall update in the thread list and the navigation badge, and shall never count the caller's own messages as unread. | M | R7 |
| FR-CHAT-13 | Threads shall be accessible only to their buyer and seller participants. A moderator shall not be able to read chat bodies; requests from any other account shall return `403` with no thread content. | M | R7 |
| FR-CHAT-14 | The seller of a muted stall shall be blocked from sending messages with an explanatory banner, while the buyer may still write; the block shall lift automatically when the mute is removed. | M | R7 |
| FR-CHAT-15 | The seeded dataset shall include **2–3 threads**, including one between the demo buyer and Hamizan (S2-05) that carries item context and one unread seller message, so that both inbox sides can be demonstrated. | S | R7 |

---
**FR-CHAT processing rules.**

1. **Thread identity.** A thread is unique per `(listingId, buyerId)`. `POST /api/chats` reuses the existing thread when the pair already exists, attaches any new item context and returns the existing thread id, so repeated taps never fork a conversation.
2. **Item context.** Context is a snapshot taken when the thread is opened from a stall: `[{ itemId, name, qty, price }]` plus `stallName`. Opening the thread with a different selection appends a new context set (`addedAt`); the pinned header renders the most recent set, so an earlier conversation about different items remains truthful.
3. **Unread computation.** A thread's unread count for a user is the number of messages whose `senderId !== user.id` and whose `createdAt` is later than that user's `readAt`. The navigation badge is the sum across threads; the caller's own messages never count.
4. **Polling lifecycle.** One `setInterval` (2500 ms) per open thread, created when the thread opens and cleared on close, on thread change and on unmount. While `document.hidden` the interval is suspended and a single catch-up fetch runs on `visibilitychange`. `since` is sent as the newest held `createdAt` minus one second; duplicates are filtered by message `id`, which makes clock skew harmless.
5. **Delivery.** A new message causes a notification for the counterpart (baseline FR-NOTIF behaviour) and updates `lastMessageAt`, which re-sorts the thread list.
6. **Restrictions.** Access is participant-only. A seller under an active stall mute receives `409` on send and the UI disables the composer with a banner; the buyer is unaffected.
7. **Compatibility.** "Direct Enquiry" no longer requires WhatsApp or telephone. The WhatsApp and Call links remain available on the stall sheet as an explicit, secondary choice (baseline FR-COMM-01 preserved), so no existing contact route is removed.

**FR-CHAT error handling.**

| Condition | Behaviour |
|-----------|-----------|
| Caller is not a participant of the thread | `403` — "You do not have access to this conversation."; no content in the response |
| Moderator requests a thread or its messages | `403` — same message (FR-CHAT-13) |
| Empty or whitespace-only body | `400` — "Message cannot be empty."; send control also disabled client-side |
| Body longer than 500 characters | `400` — "Message must be 500 characters or fewer." |
| Seller sends while muted | `409` — "Your stall is muted. You cannot reply until a moderator restores it." |
| Unknown thread or listing | `404` — "Conversation not found." / "Listing not found." |
| More than 20 messages in 10 seconds from one sender | `429` — "You are sending messages too quickly. Please wait a moment." |
| Poll request fails (network or server) | The feed keeps the messages already received, shows a non-blocking "Reconnecting…" indicator and retries on the next tick without losing the composer contents |

**FR-CHAT sequence (summary).**

```text
Buyer taps "Direct Enquiry" on stall S with items [Matcha x1]
  → POST /api/chats { listingId, itemContext }
  → thread T (created or reused)  → open console at T
  → GET /api/chats/T/messages     (initial load)
  → POST /api/chats/T/messages    (buyer message, optimistic)
Seller opens Inbox → GET /api/chats → sees unread 1 on T
  → GET /api/chats/T/messages (initial) → POST /api/chats/T/read
  → POST /api/chats/T/messages    (reply)
Buyer console polls T every 2.5 s  → new reply appended → badge cleared on read
```

---
#### 3.2.5 Listing-to-Map Focus and Docked Stall Menu (FR-MAP) — CR-05

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-MAP-01 | Selecting a listing from the feed — by tapping the card or a map pin — shall bring the map into view before or while the stall menu opens: if the map container is outside the viewport the page shall scroll it into view with a smooth scroll (≤ 500 ms), so the buyer never sees a detail card with the map off-screen. | M | R7 |
| FR-MAP-02 | The map shall pan and zoom to the selected stall's pin, ending at a zoom level of **at least 17**, in a single animated transition lasting no more than **800 ms**, and shall highlight the pin (ring/scale) without opening a blocking popup. | M | R7 |
| FR-MAP-03 | The stall menu shall not apply a backdrop blur to the page, and shall not cover the map with an opaque or blurred layer. If a scrim is used at all its opacity shall be ≤ 0.25 and it shall carry no blur filter, so the map behind the menu remains legible. | M | R7 |
| FR-MAP-04 | The stall menu shall be **docked**: a bottom sheet on viewports < 1024 px (maximum height 55 vh, drag handle, collapsible to a peek) and a right-hand side panel 380–420 px wide on viewports ≥ 1024 px. | M | R7 |
| FR-MAP-05 | The system shall offset the map centre so the highlighted pin is not occluded by the docked menu: on mobile the pin shall sit above the sheet (map centre shifted downward by roughly half the sheet height); on desktop the pin shall sit left of the panel (map centre shifted right by roughly half the panel width). | M | R7 |
| FR-MAP-06 | The map shall remain interactive while the stall menu is open: panning and zooming shall be permitted on desktop, and on mobile collapsing the sheet shall expose the full map without closing the selection. | S | R7 |
| FR-MAP-07 | Closing the stall menu — close control, Escape, or a map tap outside the pin — shall clear the selection and its highlight, restore the previous page scroll and map interactivity, and return focus to the control that opened the menu. | M | R7 |

**FR-MAP processing rules.**

1. Selection is a single state (`selectedListingId`) shared by the feed, map and stall menu, so any entry point produces identical behaviour; this removes the v1.0 split where a card click only set local modal state.
2. Order of operations on selection: (a) set the selected id, (b) start the scroll to the map container, (c) issue `map.flyTo(latlng, targetZoom, { duration: 0.6 })`, (d) apply the occlusion offset with `map.panBy` once the fly completes, (e) open the docked menu. The fly and the scroll shall not run as two separate layout-shifting animations.
3. Target zoom is `max(currentZoom, 17)`; a user already zoomed in closer is never zoomed out.
4. Breakpoint changes (rotation, resize) re-dock the menu and re-apply the offset without closing the selection.

**FR-MAP error handling.**

| Condition | Behaviour |
|-----------|-----------|
| Selected listing disappears from the feed (expired, hidden, removed) | Menu closes with a toast "This stall is no longer available."; highlight cleared |
| Listing has no coordinates (data defect) | Map recentres on the landmark named in `locationName` if known, otherwise on the UMS centre; a non-blocking notice is shown |
| Map container not yet mounted (selection during first render) | Selection is retained and applied when the map reports ready; no exception is thrown |
| `flyTo` interrupted by user interaction | Animation stops where it is; the highlight and menu remain correct |

---
#### 3.2.6 Overlapping Map Pins Selector (FR-PIN) — CR-06

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-PIN-01 | On pin activation the system shall compute the container point of every visible pin at the current zoom and measure the Euclidean screen distance from the activated pin; a pin is "overlapping" when that distance is **≤ 5 px** (`PIN_PROXIMITY_PX`). | M | R7 |
| FR-PIN-02 | When **two or more** pins (including the activated one) fall within the threshold, the system shall display the proximity selector instead of opening a stall directly; when only the activated pin qualifies, the stall sheet for that listing shall open as normal. | M | R7 |
| FR-PIN-03 | Each selector row shall show the stall title, a Live/Passive badge, the derived stock badge (`Available` / `Low Stock` / `Sold Out`), and an item preview — the first two item names plus "+N more" when the stall has more, or the legacy synthesized item name for pre-CR-03 listings. | M | R7 |
| FR-PIN-04 | Selector rows shall be ordered boosted first, then by distance from the buyer, then by most recent update, and every row shall be individually selectable. | S | R7 |
| FR-PIN-05 | Selecting a row shall dismiss the selector, open that stall's docked sheet and focus the map on that stall's pin (FR-MAP-02). | M | R7 |
| FR-PIN-06 | The selector shall dismiss on an outside tap, on Escape, on map pan or zoom, and on selection; it shall never remain anchored to a stale screen position after the map moves. | M | R7 |
| FR-PIN-07 | The selector shall stay within the viewport: it shall flip above the activation point when there is insufficient space below, clamp horizontally, and scroll internally beyond a maximum height of 60 vh. | M | R7 |
| FR-PIN-08 | The selector shall be keyboard operable and announced: `role="menu"` with `role="menuitem"` rows, arrow-key navigation, Enter to select, Escape to dismiss, and an accessible label stating how many stalls share the location. | S | R7 |
| FR-PIN-09 | The proximity threshold shall be defined once as `PIN_PROXIMITY_PX = 5`, be read by both the detection logic and its tests, and detection shall complete within 50 ms for up to 50 visible pins. | M | R7 |

**FR-PIN processing rules.**

1. Detection runs **at click time**, using `map.latLngToContainerPoint()` for each visible pin and the clicked marker's own container point; no geographic radius is used, because overlap is a screen phenomenon that changes with zoom.
2. The activated pin is always one of the matches, so a click on an isolated pin produces a list of one and falls through to FR-PIN-02's second branch.
3. If the clicked pin is beneath another pin the browser may deliver the click to the topmost marker; therefore the same detection is applied to whichever pin receives the event, and the resulting list contains both pins.
4. Because rows are derived from the listings already held by the client, opening the selector performs **no network request**.
5. The selector closes automatically when the map moves (`moveend`/`zoomend`) so it can never point at the wrong place.

**FR-PIN error handling.**

| Condition | Behaviour |
|-----------|-----------|
| Only one pin within 5 px | No selector; stall sheet opens (FR-PIN-02) |
| Overlapping listings shrink to one after a refresh (another expired) | Selector re-renders with the remaining rows; if only one remains it closes and opens that stall |
| Selected stall becomes unavailable while the selector is open | Selector closes with the standard "no longer available" toast (FR-MAP error table) |
| Map not ready / no container point | Selector is not shown; the stall sheet still opens so the interaction never dead-ends |
| More than 8 overlapping pins | Selector scrolls internally (FR-PIN-07); all rows remain reachable |

---
#### 3.2.7 Seed and Demonstration Data (FR-SEED) — CR-01, CR-06

The peer review could not confirm several behaviours because the fixed dataset did not contain the situations they exercise. This module makes every new behaviour demonstrable from a clean install.

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-SEED-01 | The dataset shall contain **three stalls at Anjung Siswa** whose pin anchor points are 2–4 m apart, so that at zoom 16 and 17 their anchors fall within the 5 px proximity threshold and the selector is reproducible without panning. | M | R7 |
| FR-SEED-02 | Every live stall shall carry at least two items; at least one stall shall contain an item with stock `0` and another with stock ≤ 2, so `Sold Out`, `Low Stock` and `Available` derived states are all visible in the seed. | M | R7 |
| FR-SEED-03 | The dataset shall contain at least **two activity records per demo seller** (Hamizan, Farid, Mei Ling) covering stall opened, item added and stock updated, with timestamps spread over the last 24 hours. | M | R7 |
| FR-SEED-04 | The dataset shall contain **four activity records for the demo buyer** (Aisyah) covering chat started, reservation created and listing followed, and no other account's records shall be attributable to her. | M | R7 |
| FR-SEED-05 | The dataset shall contain three chat threads: Aisyah ↔ Hamizan with item context and one unread seller message; Aisyah ↔ Farid with two messages; Hamizan ↔ Mei Ling (seller-to-seller is not permitted, so this third thread shall be Aisyah ↔ Mei Ling). | S | R7 |
| FR-SEED-06 | The dataset shall contain one listing in moderation state `Hidden` (restorable) and one live listing whose `moderation.flagged` is `true` because its `lastUpdatedAt` is 52 minutes old, so the stale queue and the clear/approve action can both be demonstrated. | S | R7 |
| FR-SEED-07 | `POST /api/demo/reset` shall restore the complete seed — users with `role: "mod"` for the moderator, items, activities, chats, audit log and moderation states — and shall produce identical relative timestamps on every reset. | M | R7, R9 |

**FR-SEED dataset detail (co-located Anjung Siswa stalls).**

| Listing | Seller | Latitude | Longitude | Approx. anchor separation |
|---------|--------|----------|-----------|---------------------------|
| `lst-1` Japanese Mochi & Nasi Lemak | Hamizan (S2-05) | 6.03720 | 116.11730 | reference |
| `lst-7` Gula Apong Teh Ais Kaw Cart | Farid Kitchenette | 6.03722 | 116.11733 | ≈ 4 m from `lst-1` (≈ 3 px at zoom 17) |
| `lst-8` Beaded Keychain Booth | Mei Ling Craft Club | 6.03718 | 116.11728 | ≈ 3 m from `lst-1` (≈ 2 px at zoom 17) |

All three anchors are inside the Anjung Siswa landmark footprint, so the demonstration is geographically credible, and all three fall within the 5 px threshold at the default zoom of 16 as well. `lst-1` carries the mochi and nasi-lemak items; `lst-7` carries two drinks with one item out of stock; `lst-8` carries two beadwork items with one at stock 1 (to force `Low Stock`).

**FR-SEED processing rules.**

1. Seed timestamps are computed from `Date.now()` at construction using the existing minute/hour offsets, so a demo always looks "fresh" while remaining internally consistent.
2. Seed records use readable fixed ids (`act-seed-1`, `chat-seed-1`, `itm-lst1-mochi`) rather than random ids, so documentation and tests can reference them.
3. Seeding must remain idempotent: `createInitialData()` returns a fresh object graph, and `demo/reset` replaces `db` wholesale.
4. Seed data shall not include private information beyond the invented demo identities already present in v1.0.

---
### 3.3 Performance Requirements

Baseline **NFR-PERF-01 … NFR-PERF-05** remain in force. The following are added; each is measurable with browser devtools and the stated dataset.

| ID | Requirement | Priority | Verification |
|----|-------------|----------|--------------|
| NFR-PERF-06 | A message sent by one party shall appear for the other party within **3 seconds** in 95% of cases, given the 2000–3000 ms poll interval. | M | Send from one browser, observe the other within 3 s |
| NFR-PERF-07 | Overlap detection for up to 50 visible pins shall complete within **50 ms** measured from click to selector paint using `performance.now()`. | M | Timed instrumentation in the map component |
| NFR-PERF-08 | The map focus transition (scroll + `flyTo` + offset) shall complete within **800 ms** and shall present at most one visible layout shift. | M | Screen recording at 60 fps; count layout shifts |
| NFR-PERF-09 | Appending an activity record shall be O(1) with respect to collection size and storage shall stay bounded: at most 200 activity records per account and at most 200 messages per thread. | S | Inspect `store.json` size after 500 simulated actions |
| NFR-PERF-10 | A seller's per-item stock change shall be visible to buyers within one global refresh cycle (≤ 8 s) and shall update the seller's own view within 300 ms of the response. | S | Two browsers; one seller, one buyer |
| NFR-PERF-11 | Opening a thread (initial message load) shall render within **1 second** on a campus mobile connection for a 200-message thread. | S | Throttled 3G profile in devtools |

### 3.4 Design Constraints

Baseline **CON-TECH-01 … CON-TECH-06** remain in force (geospatial indexing for the future database, background expiry worker, stateless REST with token auth, unified listing model with mode-specific rules, PDPA minimisation, mobile-first frontend). The following are added.

- **CON-TECH-07 — Single writer per concern.** `recordActivity()` is the only writer of `activities`; `audit()` is the only writer of `auditLog`; `deriveStallStatus()` is the only implementation of the derivation rules; `isModerator()` is the only role test for moderation. Duplicating any of these in a component is prohibited.
- **CON-TECH-08 — Item stock is authoritative on the listing.** Stall-level `stockStatus` is never persisted for itemised stalls; it is computed on read. Persisting both would allow a stall to advertise `Available` while every item is empty.
- **CON-TECH-09 — Polling is owned by the consumer.** The chat console owns its interval; `App.jsx`'s 8 s refresh stays as-is and must not be accelerated to serve chat. Two independent intervals over the same data are prohibited.
- **CON-TECH-10 — Screen-space geometry only.** Proximity uses `map.latLngToContainerPoint()`; geographic distance (`haversineMeters`) must not be used, because the requirement is about what the user can physically tap.
- **CON-TECH-11 — One selection state.** `selectedListingId` is the single source of truth for the feed, the map highlight and the docked stall menu; a component may not keep a private "open" copy that can drift from it.
- **CON-TECH-12 — Backwards-compatible data.** New fields are additive. A listing, activity or chat lacking new optional fields must still render (hence FR-ITEM-10 and the tolerant client rule in §3.1.5).
- **CON-TECH-13 — Role migration in one place.** The retired `admin` value is interpreted only inside `isModerator()`; no route or component may test `role === 'admin'` directly after this release.

---
### 3.5 Software System Attributes

**Reliability**

- **NFR-REL-03.** Chat polling shall recover from a failed request without losing the composer contents, duplicates or gaps: on the next tick the client re-requests `since` the newest message it holds and de-duplicates by message id.
- **NFR-REL-04.** `POST /api/demo/reset` shall restore a deterministic seed, including relative timestamps, items, activities, chats and moderation states, so any acceptance test can be re-run from a known state.
- **NFR-REL-05.** A moderation action shall be atomic with respect to its audit entry: either both the listing state change and the audit record persist, or neither does.
- **NFR-REL-06.** Suspension expiry shall be honoured on the serverless path (no long-running timers), by evaluating `suspendedUntil` on read as well as in the worker.

**Security**

- **NFR-SEC-04.** All moderation endpoints shall enforce the `mod` role server-side; the hidden UI (FR-MOD-04) shall not be the only control, and a direct HTTP request from a buyer or seller account shall be refused.
- **NFR-SEC-05.** Activity records shall be readable only by their actor (FR-ACT-04/05); no endpoint, including moderator endpoints, may return another account's activity.
- **NFR-SEC-06.** Chat threads and messages shall be readable only by their two participants; a moderator shall not obtain message bodies through any endpoint.
- **NFR-SEC-07.** Every enforcement action shall carry an authenticated actor and a reason, and shall be retained for the life of the process so that moderator behaviour is auditable.
- **NFR-SEC-08.** All user-supplied text (item names, listing text, chat messages, moderation reasons) shall be rendered through React's escaping; no HTML injection path shall be introduced by the new surfaces.
- **NFR-SEC-09.** Personal data handling shall continue to follow PDPA minimisation (baseline CON-06): the activity log stores an action summary, not message bodies or contact details, and chat content is never copied into activity records.

**Usability and accessibility**

- **NFR-USA-03.** The proximity selector, docked stall sheet, chat drawer and composer shall be fully keyboard operable, with visible focus, correct roles/labels, `Escape` dismissal and focus restoration (UI-19).
- **NFR-USA-04.** All new interface strings shall be available in English and Bahasa Melayu with identical meaning; a missing translation shall fall back to English rather than displaying a key.
- **NFR-USA-05.** Every destructive moderator action (remove, suspend, mute) shall require explicit confirmation that displays the reason being recorded.

**Maintainability**

- **NFR-MAINT-02.** The shared helpers named in CON-TECH-07 shall be exported from one module each and covered by the acceptance tests, so behaviour cannot diverge between API and UI.
- **NFR-MAINT-03.** New modules shall follow the existing file conventions (`frontend/src/components/*.jsx`, endpoint groups in `backend/server.js`, methods in `frontend/src/api.js`) so a reviewer can locate any behaviour from this document alone.

**Portability**

- **NFR-PORT-02.** No new runtime dependency shall be added; the release uses React, Leaflet, Tailwind and lucide icons already present in `frontend/package.json`.
- **NFR-PORT-03.** The docked-sheet and two-pane behaviours shall be driven by CSS breakpoints (1024 px and 768 px) rather than device detection.

**Availability**

- Baseline **NFR-AVAIL-01** (≥ 99% during campus peak hours) is unchanged; chat polling adds at most one request per 2.5 s per open console, which is within the existing pilot capacity assumption (NFR-PERF-05).

### 3.6 Other Requirements

- **DB-02 — Data store.** The prototype continues to use the in-memory store serialised to `store.json`; this release adds the `activities`, `chats` and `auditLog` collections and the `items` / `moderation` fields on listings (CON-08). A future PostgreSQL migration shall preserve these shapes so the client contract survives (baseline CON-TECH-01 remains the long-term direction).
- **OPS-02 — Demonstration operations.** The moderator console's "Reset Demo Data" action shall remain the supported way to restore the dataset, and every acceptance test in Appendix E assumes a fresh reset.
- **LOC-02 — Localisation.** New strings in `i18n.js` shall follow the existing key style and be reviewed in both languages (UI-20, NFR-USA-04).
- **LEGAL-02 — Privacy of personal history.** Activity logs are personal data under PDPA and shall not be pooled into a moderator view; moderation relies on the audit trail of moderator actions instead (FR-ACT-05/06, NFR-SEC-05).
- **DOC-01 — Documentation currency.** `README.md` shall list the new modules alongside the existing FR mapping so contributors can find the implementation of each change.

---
## 4. Appendices

### Appendix A — Glossary

This glossary supplements §1.3 with the terms a reader needs to interpret §3 and the appendices.

| Term | Definition |
|------|------------|
| **Actor** | The authenticated account that performs an action; recorded on every activity and audit entry as `actorId`. |
| **Entity** | The object an activity refers to (`listing`, `item`, `chat`, `reservation`, `report`), recorded as `entityType` + `entityId` + `entityLabel`. |
| **Activity scope** | `account` (private to its actor) or `moderation` (audit-related, visible to the acting moderator only). |
| **Audit reason** | The mandatory free-text justification (≥ 5 characters) captured with every enforcement action. |
| **Moderation queue** | The ordered list of listings needing attention: open reports first, then auto-stale flags, then the remaining listings filtered by state. |
| **Derived status** | Stall-level stock state computed from items (FR-ITEM-06); never stored for itemised stalls. |
| **Legacy item** | The synthesized single item shown for a listing that has no `items` array (FR-ITEM-10). |
| **Item context chip** | The compact label in the chat's pinned header showing an item name and quantity carried from the stall. |
| **Composer** | The chat text input bar containing the input, quick-reply chips and send control. |
| **Thread list** | The left (desktop) or first (mobile) pane of the chat console listing conversations. |
| **Drawer / slide-over** | The mobile presentation of the chat console, sliding over the current screen. |
| **Peek state** | The collapsed height of the mobile bottom sheet, exposing the map while keeping the stall title and key actions visible. |
| **Panel offset** | The deliberate shift of the map centre so the highlighted pin remains visible beside the docked panel or above the bottom sheet (FR-MAP-05). |
| **Proximity anchor** | The container point of a pin's icon anchor, used for the 5 px comparison. |
| **Optimistic update** | A client-side update applied before server confirmation (chat send, stock change), reconciled from the server response. |
| **Poll interval** | The 2000–3000 ms cadence at which an open chat thread requests new messages. |
| **Demo reset** | `POST /api/demo/reset`, which restores the deterministic seed dataset (FR-SEED-07). |
| **Stale flag** | The auto-raised flag on a live listing whose `lastUpdatedAt` exceeds 45 minutes (baseline FR-STOCK-03, extended by FR-MOD-10). |
| **Severity (register)** | High = breaks a stated user need or exposes private data; Medium = degrades a core flow but has a workaround. |
| **Anjung Siswa** | UMS student centre; the dense location used to demonstrate overlapping pins (FR-SEED-01). |

### Appendix B — Analysis Models

#### B.1 Data Shapes (normative)

**B.1.1 Activity record**

```json
{
  "id": "act-seed-1",
  "actorId": "u-seller-hamizan",
  "actorName": "Hamizan (S2-05)",
  "actorRole": "seller",
  "action": "stock_updated",
  "entityType": "item",
  "entityId": "itm-lst1-mochi",
  "entityLabel": "Matcha Mochi (box of 3)",
  "summary": "Updated stock: Matcha Mochi (box of 3) 5 → 3",
  "scope": "account",
  "meta": { "listingId": "lst-1", "from": 5, "to": 3 },
  "createdAt": "2026-12-10T03:12:00.000Z"
}
```

**B.1.2 Stall item and listing excerpt**

```json
{
  "id": "lst-1",
  "title": "Japanese Mochi & Nasi Lemak Ayam Berempah",
  "sellerId": "u-seller-hamizan",
  "mode": "live",
  "price": 5.5,
  "priceLabel": "RM 5.50 – RM 6.00",
  "stockStatus": "Low Stock",
  "lastUpdatedAt": "2026-12-10T03:12:00.000Z",
  "items": [
    {
      "id": "itm-lst1-mochi",
      "name": "Matcha Mochi (box of 3)",
      "price": 6.0,
      "stock": 3,
      "isAvailable": true
    },
    {
      "id": "itm-lst1-nasi",
      "name": "Nasi Lemak Ayam Berempah",
      "price": 5.5,
      "stock": 0,
      "isAvailable": false
    }
  ],
  "moderation": {
    "state": "Active",
    "reason": null,
    "suspendedUntil": null,
    "flagged": false,
    "flagClearedAt": null,
    "updatedAt": "2026-12-10T03:12:00.000Z",
    "updatedBy": null
  }
}
```

---
**B.1.3 Chat thread and message**

```json
{
  "id": "chat-seed-1",
  "listingId": "lst-1",
  "stallName": "Japanese Mochi & Nasi Lemak Ayam Berempah",
  "buyerId": "u-buyer-1",
  "buyerName": "Aisyah Rahman",
  "buyerHandle": "@aisyah_fki",
  "sellerId": "u-seller-hamizan",
  "sellerName": "Hamizan (S2-05)",
  "sellerHandle": "@hamizan_bites",
  "itemContext": [
    {
      "addedAt": "2026-12-10T03:20:00.000Z",
      "items": [
        { "itemId": "itm-lst1-mochi", "name": "Matcha Mochi (box of 3)", "qty": 1, "price": 6.0 }
      ]
    }
  ],
  "messages": [
    {
      "id": "msg-seed-1",
      "senderId": "u-buyer-1",
      "senderName": "Aisyah Rahman",
      "senderRole": "buyer",
      "body": "Still available?",
      "createdAt": "2026-12-10T03:20:30.000Z"
    },
    {
      "id": "msg-seed-2",
      "senderId": "u-seller-hamizan",
      "senderName": "Hamizan (S2-05)",
      "senderRole": "seller",
      "body": "Yes, 3 boxes left at Anjung Siswa. See you!",
      "createdAt": "2026-12-10T03:22:10.000Z"
    }
  ],
  "createdAt": "2026-12-10T03:20:00.000Z",
  "lastMessageAt": "2026-12-10T03:22:10.000Z",
  "readAt": {
    "u-buyer-1": "2026-12-10T03:22:20.000Z",
    "u-seller-hamizan": "2026-12-10T03:20:45.000Z"
  }
}
```

**B.1.4 Audit entry**

```json
{
  "id": "aud-1",
  "actorId": "u-admin-1",
  "actorName": "V2U Moderator",
  "action": "force_hide",
  "listingId": "lst-6",
  "listingTitle": "Casio fx-570EX Scientific Calculator + Software Eng Notes",
  "reason": "Reported as already sold elsewhere",
  "previousState": "Active",
  "newState": "Hidden",
  "createdAt": "2026-12-10T04:00:00.000Z"
}
```

**B.1.5 Response envelopes**

| Endpoint group | Success shape |
|----------------|---------------|
| `GET /api/activities` | `{ "activities": Activity[] }` (caller-scoped) |
| `GET /api/chats` | `{ "chats": Thread[] }` with `unreadCount` per thread for the caller |
| `GET /api/chats/:id/messages` | `{ "messages": Message[], "lastMessageAt": string }` |
| `POST /api/chats/:id/messages` | `{ "message": Message }` |
| `POST /api/listings/:id/items` | `{ "item": Item, "listing": Listing }` |
| `PATCH /api/listings/:id/items/:itemId` | `{ "item": Item, "listing": Listing }` |
| `PATCH /api/mod/…` | `{ "listing": Listing, "audit": AuditEntry }` |
| `GET /api/audit` | `{ "audit": AuditEntry[] }` |
| Failure | `{ "error": string }` with the status codes of §3.1.3 |

**B.1.6 Access matrix**

| Resource | Buyer | Seller (owner) | Seller (other) | Moderator (`mod`) |
|----------|-------|----------------|----------------|-------------------|
| Own activity records | Read | Read | Read (own only) | Read (own only) |
| Another account's activity records | — | — | — | — |
| Listing moderation state | Read (derived) | Read | Read (derived) | Write |
| Item management | — | Write | — | Read |
| Chat thread | Participant read/write | Participant read/write | — | — (no body access) |
| Audit trail | — | — | — | Read |
| Report a listing | Write | Write | Write | Write |

---
#### B.2 Use-Case Catalogue (delta to v1.0 Appendix B.1)

| Actor | Use cases added or changed |
|-------|-----------------------------|
| Buyer | View own activity log · Select items and quantities in a stall · Open/reuse a chat thread with item context · Send and read messages · Choose a stall from overlapping pins · Follow the map focus to a stall |
| Seller | Manage stall items (add/edit/restock/remove) · Reply to buyers in the chat console · View own activity log · Receive enforcement notifications |
| Moderator (`mod`) | Review the moderation queue including auto-stale flags · Force-hide/restore a listing · Force-remove a listing · Suspend a stall · Mute/unmute a stall · Clear/approve a flag · Review the audit trail |

**Key use-case descriptions.**

- **UC-B3 — Ask about a specific item (Buyer).** *Precondition:* the buyer has opened a stall and selected at least one item. *Flow:* buyer taps "Direct Enquiry" → the system creates or reuses the thread for that listing and buyer, records the selected items as item context (FR-CHAT-03, FR-ITEM-08) → the chat console opens on that thread → buyer sends a message, optionally via a quick-reply chip (FR-CHAT-09/10) → the seller replies and the message appears within the poll interval (FR-CHAT-11, NFR-PERF-06). *Post-condition:* a persistent, contextual conversation exists; no external app is required. *Traces to:* P1/P3 in the baseline SRS, CR-04.
- **UC-S3 — Operate a multi-product stall (Seller).** *Flow:* seller opens Seller Studio → adds items with price and stock (FR-ITEM-02) → when a batch runs low, adjusts that item's stock with the −/+ control (FR-ITEM-04) → the derived stall status changes to `Low Stock` or `Sold Out` automatically (FR-ITEM-06) → buyers see the new count and the change is written to the seller's activity log (FR-ACT-02). *Post-condition:* item-level state and history are consistent.
- **UC-M1 — Act on a problematic stall (Moderator).** *Flow:* the moderator opens the moderation console, filters by state, and chooses an action — force-hide, remove, suspend, mute or clear flag — supplying a reason (FR-MOD-06…10) → the system updates the listing's moderation state, writes an audit entry and an activity record (FR-MOD-11), and notifies the seller (FR-MOD-12) → discovery reflects the change on the next fetch (FR-MOD processing rule 1). *Post-condition:* the stall is controlled and the action is defensible.
- **UC-M2 — Clear a stale flag (Moderator).** *Precondition:* a live listing has not been updated for more than 45 minutes and is flagged. *Flow:* moderator chooses "Approve / clear flag" → `moderation.flagged` becomes false and `flagClearedAt` is stamped (FR-MOD-10) → the listing stays visible and the same stale condition cannot re-flag it for 45 minutes or until the seller updates it. *Post-condition:* a known-good stall is not repeatedly escalated.
- **UC-M3 — Confirm the privacy rule (Moderator).** *Flow:* moderator opens "My Activity" → the system shows **only** the moderator's own records (FR-ACT-04) → opening any other account's log is not possible through either the UI or the API (FR-ACT-05, NFR-SEC-05). *Post-condition:* enforcement is separated from personal history, as the peer review required.
- **UC-B4 — Pick the right stall among overlapping pins (Buyer).** *Flow:* buyer taps a pin that shares its screen position with other pins → the system measures container-point distances and, finding ≥ 2 within 5 px, shows the proximity selector (FR-PIN-01/02) → the buyer compares stall name, stock badge and item preview and selects one (FR-PIN-03/04) → the selector closes, the stall sheet opens and the map focuses (FR-PIN-05). *Post-condition:* the intended stall is selected with no ambiguity.

#### B.3 State Models

**B.3.1 Listing moderation state (FR-MOD)**

```mermaid
stateDiagram-v2
    [*] --> Active: Seller publishes (FR-LIVE-01 / FR-PASS-01)
    Active --> Hidden: Moderator force-hide (FR-MOD-06)
    Hidden --> Active: Moderator restore (FR-MOD-06)
    Active --> Suspended: Moderator suspend 15m-24h (FR-MOD-08)
    Hidden --> Suspended: Moderator suspend (FR-MOD-08)
    Suspended --> Active: Expiry reached / unsuspend (FR-MOD-08)
    Active --> Muted: Moderator mute (FR-MOD-09)
    Muted --> Active: Moderator unmute (FR-MOD-09)
    Active --> Removed: Moderator force-remove (FR-MOD-07)
    Hidden --> Removed: Moderator force-remove (FR-MOD-07)
    Active --> Active: 45m stale flag raised (FR-MOD-10)
    Active --> Active: Flag approved/cleared (FR-MOD-10)
    Removed --> [*]
```

**B.3.2 Stall item availability (FR-ITEM)**

```mermaid
stateDiagram-v2
    [*] --> Available: Seller adds item with stock > 0 (FR-ITEM-02)
    Available --> LowStock: Stock falls to <= 2 or stall total <= 5 (FR-ITEM-06)
    LowStock --> Available: Seller restocks (FR-ITEM-04)
    Available --> SoldOut: Stock reaches 0 (FR-ITEM-04 / FR-ITEM-09)
    LowStock --> SoldOut: Stock reaches 0
    SoldOut --> Available: Seller restocks
    Available --> Withdrawn: isAvailable = false (FR-ITEM-04)
    Withdrawn --> Available: isAvailable = true
    Withdrawn --> [*]: Seller removes item (FR-ITEM-05)
```

**B.3.3 Chat thread lifecycle (FR-CHAT)**

```mermaid
stateDiagram-v2
    [*] --> Open: Buyer opens from stall (FR-CHAT-03)
    Open --> Unread: Counterpart sends a message (FR-CHAT-12)
    Unread --> Open: Participant opens / marks read (FR-CHAT-12)
    Open --> Polling: Console open (FR-CHAT-11)
    Polling --> Open: Console closed / hidden (CMI-05)
    Open --> ReadOnly: Stall muted or hidden (FR-CHAT-14)
    ReadOnly --> Open: Moderator restores stall (FR-MOD-09)
```

---
#### B.4 Interaction Sequences

**B.4.1 Pin activation with proximity detection (CR-06)**

```text
User taps pin P (any marker receives the click)
  → map.latLngToContainerPoint(P.latlng)                  → pP
  → for each visible listing L: pL = map.latLngToContainerPoint(L.latlng)
  → overlaps = [L : |pL - pP| <= PIN_PROXIMITY_PX (5)]
  → if overlaps.length >= 2:
        render selector at tap point (clamped/flipped)     [FR-PIN-02/07]
        rows sorted boosted → distance → lastUpdatedAt      [FR-PIN-04]
  → else: open stall sheet for P                            [FR-PIN-02]
On row select:
  → close selector → set selectedListingId → scroll map into view
  → flyTo(stall, max(zoom,17)) + panel offset → open docked sheet
On map moveend/zoomend or Escape or outside tap:
  → close selector without changing selection               [FR-PIN-06]
```

**B.4.2 Listing selection to focused map (CR-05)**

```text
Card tap (feed) or pin tap (map)
  → set selectedListingId                                   [CON-TECH-11]
  → if map container not in viewport: scrollIntoView({behavior:'smooth'})  [FR-MAP-01]
  → map.flyTo([lat,lng], max(currentZoom,17), {duration:0.6})             [FR-MAP-02]
  → on fly end: panBy(offset) where
        mobile:  offset = (0, +sheetHeight/2)
        desktop: offset = (-panelWidth/2, 0)                              [FR-MAP-05]
  → render docked stall sheet (no blur layer)                             [FR-MAP-03/04]
On close (button / Escape / outside tap):
  → clear selectedListingId → restore scroll + focus                      [FR-MAP-07]
```

**B.4.3 Chat message round trip (CR-04)**

```text
Composer submit
  → optimistic message appended locally (status: sending)   [FR-CHAT-10]
  → POST /api/chats/:id/messages { body }
      → server validates 1..500 chars, participant + mute check
      → unshift message, set lastMessageAt, notify counterpart
  → response replaces optimistic copy (status: sent)        [FR-CHAT-11]
  → on error: mark failed, keep text, expose retry          [FR-CHAT error table]
Counterpart console (open):
  every 2500 ms → GET /api/chats/:id/messages?since=<newest-1s>
      → append unseen ids only → scroll to latest unless user scrolled up
```

#### B.5 Layout Models

**B.5.1 Chat console — desktop (≥ 768 px), two panes**

```text
+-----------+---------------------------------------------+
| Threads   | Pinned header: "Japanese Mochi…"            |
| (320px)   | [Matcha Mochi x1]  [Nasi Lemak x1]          |
|           +---------------------------------------------+
| • Hamizan |  Buyer:  Still available?       03:20       |
|   03:22 ● |                        Seller: Yes, 3 boxes |
| • Farid   |                                 left. 03:22  |
|   02:05   |                                             |
| • Mei Ling|                                             |
|   11 Nov  +---------------------------------------------+
|           | [Still available?] [On my way…] [Hold 1?]   |
|           | [ Type a message…                 ] [Send]  |
+-----------+---------------------------------------------+
```

**B.5.2 Chat console — mobile (< 768 px), slide-over drawer**

```text
+-----------------------------------+
|  ← Inbox                     ✕    |   drawer, <= 92vh
+-----------------------------------+
| Thread list (full width)          |
|  Hamizan · Japanese Mochi…        |
|  "Yes, 3 boxes left"   03:22  ●   |
|  Farid · Iced Matcha…             |
|  "Okay noted"          02:05      |
+-----------------------------------+
  tap thread → same drawer shows message window + back control
```

**B.5.3 Docked stall sheet over the map**

```text
Mobile (< 1024 px)                      Desktop (>= 1024 px)
+---------------------------+           +----------------+-------------+
|        MAP (visible)      |           |                | Stall panel |
|            ● pin          |           |   MAP visible  | 380-420 px  |
+---------------------------+           |      ● pin     | items, chat |
|  == drag handle ==        |           |                | reserve     |
|  Japanese Mochi…  RM5.50  |           +----------------+-------------+
|  Matcha Mochi  RM6  [-]1[+]|           pin sits left of the panel
|  Nasi Lemak    Sold out   |           (map centre offset right)
|  [Reserve] [Direct Enquiry]|
+---------------------------+  <=55vh
```

---
### Appendix C — Requirements Traceability Matrix

#### C.1 Change request to requirement roll-up

| CR | Requirements | Tests | Components |
|----|--------------|-------|------------|
| CR-01 | FR-ACT-01 … FR-ACT-08, FR-SEED-03, FR-SEED-04 | TC-ACT-01 … 06, TC-SEED-02 | `server.js` (`recordActivity`, scoped reads), `seed.js`, `MyActivityView.jsx`, `api.js` |
| CR-02 | FR-MOD-04 … FR-MOD-13, FR-SEED-06 | TC-MOD-01 … 07, TC-SEED-01 | `App.jsx`, `AdminConsole.jsx`, `server.js` (`isModerator`, mod routes), `seed.js`, `api.js` |
| CR-03 | FR-ITEM-01 … FR-ITEM-10, FR-SEED-02 | TC-ITEM-01 … 06 | `server.js`, `seed.js`, `SellerDashboard.jsx`, stall sheet, `api.js` |
| CR-04 | FR-CHAT-01 … FR-CHAT-15, FR-SEED-05 | TC-CHAT-01 … 08 | `InboxView.jsx`/chat components (new), `server.js`, `api.js`, `i18n.js` |
| CR-05 | FR-MAP-01 … FR-MAP-07 | TC-MAP-01 … 05 | `App.jsx`, `CampusMap.jsx`, stall sheet |
| CR-06 | FR-PIN-01 … FR-PIN-09, FR-SEED-01 | TC-PIN-01 … 06, TC-SEED-01 | `CampusMap.jsx`, `seed.js` |

#### C.2 Functional requirement matrix (part 1 of 2)

| ID | CR | Priority | Implementation target | Test |
|----|----|----------|-----------------------|------|
| FR-ACT-01 | CR-01 | M | `server.js` activity store | TC-ACT-01 |
| FR-ACT-02 | CR-01 | M | `server.js` seller handlers | TC-ACT-02 |
| FR-ACT-03 | CR-01 | M | `server.js` buyer handlers | TC-ACT-03 |
| FR-ACT-04 | CR-01 | M | `GET /api/activities` | TC-ACT-04 |
| FR-ACT-05 | CR-01 | M | reservations/enquiries reads | TC-ACT-04, TC-MOD-02 |
| FR-ACT-06 | CR-01 | S | `audit()` + scoped read | TC-ACT-05 |
| FR-ACT-07 | CR-01 | M | `MyActivityView.jsx` | TC-ACT-06 |
| FR-ACT-08 | CR-01 | M | `seed.js` | TC-ACT-02, TC-SEED-02 |
| FR-MOD-04 | CR-02 | M | `App.jsx` navigation | TC-MOD-01 |
| FR-MOD-05 | CR-02 | M | `isModerator()` + routes | TC-MOD-02 |
| FR-MOD-06 | CR-02 | M | `PATCH /api/mod/…/visibility` | TC-MOD-03 |
| FR-MOD-07 | CR-02 | M | `PATCH /api/mod/…/visibility` | TC-MOD-03 |
| FR-MOD-08 | CR-02 | S | `POST /api/mod/…/suspend` | TC-MOD-04 |
| FR-MOD-09 | CR-02 | S | `POST /api/mod/…/mute` | TC-MOD-05 |
| FR-MOD-10 | CR-02 | M | `PATCH /api/mod/reports/:id` | TC-MOD-06 |
| FR-MOD-11 | CR-02 | M | `audit()` + `recordActivity()` | TC-MOD-07 |
| FR-MOD-12 | CR-02 | S | notifications | TC-MOD-03 |
| FR-MOD-13 | CR-02 | S | `AdminConsole.jsx` | TC-MOD-01 |
| FR-ITEM-01 | CR-03 | M | `seed.js`, `server.js` | TC-ITEM-01 |
| FR-ITEM-02 | CR-03 | M | `POST /api/listings/:id/items` | TC-ITEM-02 |
| FR-ITEM-03 | CR-03 | M | `PATCH /api/listings/:id/items/:itemId` | TC-ITEM-02 |
| FR-ITEM-04 | CR-03 | M | `PATCH …/items/:itemId/stock` | TC-ITEM-03 |
| FR-ITEM-05 | CR-03 | S | `DELETE …/items/:itemId` | TC-ITEM-02 |
| FR-ITEM-06 | CR-03 | M | `deriveStallStatus()` | TC-ITEM-04 |
| FR-ITEM-07 | CR-03 | M | stall sheet item rows | TC-ITEM-05 |
| FR-ITEM-08 | CR-03 | M | `POST /api/chats`, reservations | TC-ITEM-06, TC-CHAT-01 |
| FR-ITEM-09 | CR-03 | S | reservation status handler | TC-ITEM-06 |
| FR-ITEM-10 | CR-03 | S | legacy adapter | TC-ITEM-01 |

---
#### C.2 Functional requirement matrix (part 2 of 2)

| ID | CR | Priority | Implementation target | Test |
|----|----|----------|-----------------------|------|
| FR-CHAT-01 | CR-04 | M | `server.js` chats store | TC-CHAT-01 |
| FR-CHAT-02 | CR-04 | M | enquiry import + message shape | TC-CHAT-01 |
| FR-CHAT-03 | CR-04 | M | `POST /api/chats` | TC-CHAT-01 |
| FR-CHAT-04 | CR-04 | M | `App.jsx` Inbox tab | TC-CHAT-02 |
| FR-CHAT-05 | CR-04 | M | thread list component | TC-CHAT-02 |
| FR-CHAT-06 | CR-04 | M | console layout (breakpoints) | TC-CHAT-03 |
| FR-CHAT-07 | CR-04 | M | pinned mini-header | TC-CHAT-04 |
| FR-CHAT-08 | CR-04 | M | message feed | TC-CHAT-04 |
| FR-CHAT-09 | CR-04 | M | quick-reply chips | TC-CHAT-05 |
| FR-CHAT-10 | CR-04 | M | composer | TC-CHAT-05 |
| FR-CHAT-11 | CR-04 | M | polling loop | TC-CHAT-06 |
| FR-CHAT-12 | CR-04 | M | read markers + badges | TC-CHAT-02 |
| FR-CHAT-13 | CR-04 | M | participant guard | TC-CHAT-07 |
| FR-CHAT-14 | CR-04 | M | mute guard | TC-CHAT-08 |
| FR-CHAT-15 | CR-04 | S | `seed.js` | TC-CHAT-02 |
| FR-MAP-01 | CR-05 | M | `App.jsx` selection handler | TC-MAP-01 |
| FR-MAP-02 | CR-05 | M | `CampusMap.jsx` `flyTo` | TC-MAP-01 |
| FR-MAP-03 | CR-05 | M | stall sheet styling | TC-MAP-02 |
| FR-MAP-04 | CR-05 | M | stall sheet docking | TC-MAP-03 |
| FR-MAP-05 | CR-05 | M | panel offset (`panBy`) | TC-MAP-03 |
| FR-MAP-06 | CR-05 | S | map interaction state | TC-MAP-04 |
| FR-MAP-07 | CR-05 | M | close/dismiss handler | TC-MAP-05 |
| FR-PIN-01 | CR-06 | M | proximity detection | TC-PIN-01 |
| FR-PIN-02 | CR-06 | M | branch logic | TC-PIN-02 |
| FR-PIN-03 | CR-06 | M | selector row content | TC-PIN-03 |
| FR-PIN-04 | CR-06 | S | row ordering | TC-PIN-03 |
| FR-PIN-05 | CR-06 | M | row selection | TC-PIN-04 |
| FR-PIN-06 | CR-06 | M | dismiss rules | TC-PIN-05 |
| FR-PIN-07 | CR-06 | M | viewport clamping | TC-PIN-05 |
| FR-PIN-08 | CR-06 | S | keyboard/ARIA | TC-PIN-06 |
| FR-PIN-09 | CR-06 | M | `PIN_PROXIMITY_PX` | TC-PIN-01 |
| FR-SEED-01 | CR-06 | M | `seed.js` Anjung stalls | TC-SEED-01 |
| FR-SEED-02 | CR-03 | M | `seed.js` items | TC-SEED-01 |
| FR-SEED-03 | CR-01 | M | `seed.js` seller activities | TC-SEED-02 |
| FR-SEED-04 | CR-01 | M | `seed.js` buyer activities | TC-SEED-02 |
| FR-SEED-05 | CR-04 | S | `seed.js` chats | TC-SEED-01 |
| FR-SEED-06 | CR-02 | S | `seed.js` moderation state | TC-SEED-01 |
| FR-SEED-07 | all | M | `POST /api/demo/reset` | TC-SEED-03 |

#### C.3 Non-functional traceability

| Requirement | Supports | Verified by |
|-------------|----------|-------------|
| NFR-PERF-06 | CR-04 responsiveness | TC-CHAT-06 |
| NFR-PERF-07, NFR-PERF-08 | CR-05/CR-06 responsiveness | TC-PIN-01, TC-MAP-01 |
| NFR-PERF-09, NFR-PERF-10, NFR-PERF-11 | CR-01/CR-03/CR-04 scalability within the prototype | TC-ACT-06, TC-ITEM-03, TC-CHAT-06 |
| NFR-REL-03 | CR-04 resilience | TC-CHAT-06 |
| NFR-REL-04, NFR-REL-05, NFR-REL-06 | CR-01/CR-02 determinism and atomicity | TC-SEED-03, TC-MOD-04, TC-MOD-07 |
| NFR-SEC-04 | CR-02 authority | TC-MOD-02 |
| NFR-SEC-05, LEGAL-02 | CR-01 privacy | TC-ACT-04 |
| NFR-SEC-06 | CR-04 privacy | TC-CHAT-07 |
| NFR-SEC-07, NFR-SEC-08, NFR-SEC-09 | CR-02 auditability, CR-01/CR-04 minimisation | TC-MOD-07, TC-CHAT-05 |
| NFR-USA-03, NFR-USA-05 | CR-05/CR-02 accessibility | TC-PIN-06, TC-MOD-06 |
| NFR-USA-04, LOC-02 | All UI changes | TC-CHAT-08, manual bilingual review |
| NFR-MAINT-02, NFR-MAINT-03, DOC-01 | All | Code review against CON-TECH-07 |
| NFR-PORT-02, NFR-PORT-03 | CR-04/CR-05 | Dependency diff + breakpoint test |

---
### Appendix D — MoSCoW Prioritisation Summary

| Priority | Requirements |
|----------|--------------|
| **Must Have (M)** | Activity capture and per-account scoping (FR-ACT-01…05, 07, 08) · role-gated moderation surface and server-side `mod` enforcement (FR-MOD-04, 05) · force-hide/restore and force-remove (FR-MOD-06, 07) · clear/approve flag with cooldown (FR-MOD-10) · mandatory audit trail (FR-MOD-11) · item schema, seller CRUD, real-time stock, derived status, buyer item rows and item context hand-off (FR-ITEM-01…04, 06…08) · chat thread model, open-from-stall, Inbox tab, thread list, two-pane/drawer layout, pinned header, feed, quick replies, composer, polling, read state, participant-only access, mute guard (FR-CHAT-01…14) · map scroll-to-view, `flyTo`, blur removal, docking, offset, close behaviour (FR-MAP-01…05, 07) · 5 px proximity detection, selector branch, row content, row selection, dismiss rules, clamping, threshold constant (FR-PIN-01…03, 05…07, 09) · demonstrable seed data and reset (FR-SEED-01…04, 07) |
| **Should Have (S)** | Moderator audit isolation for the actor's own log (FR-ACT-06) · suspend and mute (FR-MOD-08, 09) · seller notification on enforcement (FR-MOD-12) · console state filter and stale queue (FR-MOD-13) · item removal, reservation stock effects, legacy item adapter (FR-ITEM-05, 09, 10) · seeded chat threads (FR-CHAT-15) · map interactivity while docked (FR-MAP-06) · selector ordering and keyboard support (FR-PIN-04, 08) · seeded chat and moderation examples (FR-SEED-05, 06) |
| **Could Have (C)** | Rich message formatting, per-message read receipts, message search inside a thread, seller "quick stock" templates — all deferred without affecting this release's acceptance |
| **Won't Have this release (W)** | Moderator access to **every** user's activity log (declined in favour of per-account ownership + audit trail) · moderator access to chat message bodies · chat attachments and images · typing indicators and presence · push/email/SMS notification delivery · database persistence and migration · WebSocket transport · message editing/unsend |

**D.1 Prioritisation rationale.**

1. **Role enforcement outranks new controls.** A moderation panel that anyone can open is a defect, not a missing feature, so FR-MOD-04/05 are Must while the individual enforcement verbs divide across Must (hide/remove/clear) and Should (suspend/mute). A moderator can already do the essential job with hide, remove and approve; suspension and muting are refinements.
2. **Itemisation is structural.** CR-03 changes the listing shape, so its schema, ownership and derivation rules cannot be deferred; only the convenience parts (item deletion, legacy adapter) are Should.
3. **Chat is Must, because the review's complaint is that enquiries leave the app.** Without threads, polling and read state the feature does not exist; therefore almost the whole module is Must and only seeding and polish are Should.
4. **Map focus and pin selection are Must fixes, not enhancements.** They repair behaviour the product already promises (location discovery), so the core behaviours are Must; keyboard parity and ordering are Should.
5. **The declined item is recorded deliberately.** The review floated pooling every account's activity into the moderator's log. This release declines it (Won't) because it both clutters the moderation workload and conflicts with PDPA minimisation; the adopted alternative — private activity plus a moderator-only audit trail — satisfies the underlying need (knowing what happened) without the privacy cost. This decision is traceable to FR-ACT-04, FR-ACT-05, FR-ACT-06 and FR-CHAT-13.

---
### Appendix E — Acceptance Test Catalogue

Every test below assumes a freshly reset demo dataset (`POST /api/demo/reset`) and the demo accounts from `GET /api/auth/demo-accounts`. Tests are written so a reviewer without build access can execute them through the UI; the bracketed requirement is the pass criterion.

**E.1 Activity log (CR-01)**

| ID | Requirement | Given / When / Then |
|----|-------------|---------------------|
| TC-ACT-01 | FR-ACT-01, 02 | **Given** a seller opens a live stall · **When** the action completes · **Then** `activities` contains one record with `action: "stall_opened"`, the correct `actorId`, an `entityLabel` equal to the stall title, and the newest position in the list |
| TC-ACT-02 | FR-ACT-02, 08 | **Given** the seeded dataset · **When** the seller's activity log is opened · **Then** at least two seller actions are listed (stall opened, item added, stock updated) for each demo seller after switching accounts |
| TC-ACT-03 | FR-ACT-03 | **Given** a signed-in buyer · **When** they reserve an item, open a chat and follow a listing · **Then** three new buyer records appear in that buyer's log with distinct `action` values |
| TC-ACT-04 | FR-ACT-04, 05; NFR-SEC-05 | **Given** Aisyah's account has activity records · **When** the moderator signs in and opens "My Activity", then calls `GET /api/activities` with the moderator token · **Then** no record with `actorId: "u-buyer-1"` is returned, and no query parameter (e.g. `?all=true`, `?actorId=u-buyer-1`) changes that |
| TC-ACT-05 | FR-ACT-06 | **Given** a moderator hides a listing · **When** the moderator's own log and `GET /api/audit` are opened · **Then** the record appears in both with `scope: "moderation"`, while the seller's log contains no moderation record and the seller instead holds a notification |
| TC-ACT-06 | FR-ACT-07; NFR-PERF-09 | **Given** more than 200 records for one account · **When** the log is opened · **Then** the newest 200 are shown newest-first, older entries are absent from the store, and an account with no records shows the empty state instead of a blank panel |

**E.2 Moderation (CR-02)**

| ID | Requirement | Given / When / Then |
|----|-------------|---------------------|
| TC-MOD-01 | FR-MOD-04, 13 | **Given** a signed-in buyer or seller · **When** any screen is inspected · **Then** no Moderation entry exists in the desktop navigation or the mobile tab bar and no placeholder card is reachable; **and given** the moderator, both the entry and the console (with state badges, state filter and stale queue) are present |
| TC-MOD-02 | FR-MOD-05; NFR-SEC-04 | **Given** a buyer token · **When** the client calls any `/api/mod/*` endpoint directly · **Then** the response is `403` with "Moderator access required." and the listing is unchanged; the same request with the moderator token succeeds |
| TC-MOD-03 | FR-MOD-06, 07, 12 | **Given** an active listing · **When** the moderator force-hides it · **Then** it disappears from the buyer's feed and map, stays visible in Seller Studio with a `Hidden` badge, the seller receives a notification, and "restore" returns it to discovery; **when** instead it is removed, its status is `Removed` and no restore action is offered |
| TC-MOD-04 | FR-MOD-08; NFR-REL-06 | **Given** an active listing · **When** the moderator suspends it for 30 minutes · **Then** it leaves discovery immediately, the seller cannot publish or update stock, the console shows the expiry time, and after expiry (or with the clock advanced) the listing is discoverable again without any moderator action |
| TC-MOD-05 | FR-MOD-09; FR-CHAT-14 | **Given** an active listing with an existing chat · **When** the moderator mutes it · **Then** the stall leaves discovery, the seller's composer is disabled with an explanatory banner and `POST /api/chats/:id/messages` as the seller returns `409`, while the buyer can still send; unmuting restores both |
| TC-MOD-06 | FR-MOD-10; NFR-USA-05 | **Given** the seeded stale listing (52 minutes since update) · **When** the moderator chooses "Approve / clear flag" and enters a reason · **Then** the flag badge clears, the listing stays visible, and it is not re-flagged within 45 minutes or until the seller updates it |
| TC-MOD-07 | FR-MOD-11; NFR-REL-05 | **Given** any enforcement action · **When** the reason is shorter than 5 characters · **Then** the request is rejected with `400` and nothing changes; **when** a valid reason is supplied, exactly one audit entry and one moderation activity record are written |

---
**E.3 Itemised stalls (CR-03)**

| ID | Requirement | Given / When / Then |
|----|-------------|---------------------|
| TC-ITEM-01 | FR-ITEM-01, 10 | **Given** the seeded `lst-1` · **When** the stall sheet opens · **Then** two item rows render from `items[]`; **and given** a listing without `items`, one synthesized row renders from its title/price and the item editor refuses to edit it with `409` |
| TC-ITEM-02 | FR-ITEM-02, 03, 05 | **Given** the seller's own stall · **When** they add an item, rename it, change its price and finally remove another item · **Then** each change returns the updated listing, the 20-item cap rejects the 21st with `400`, and removing the last remaining item is refused |
| TC-ITEM-03 | FR-ITEM-04; NFR-PERF-10 | **Given** two browsers (seller and buyer) · **When** the seller decrements an item's stock · **Then** the seller's view updates within 300 ms, the buyer's within one 8 s refresh, `lastUpdatedAt` advances, a `stock_updated` activity exists, and `GET /api/listings` reports the derived status |
| TC-ITEM-04 | FR-ITEM-06 | **Given** items (RM 6, stock 3) and (RM 5.50, stock 0) · **When** the listing is read · **Then** `priceLabel` is `RM 5.50 – RM 6.00` and `stockStatus` is `Low Stock`; with both items unavailable it becomes `Sold Out`; with one item at stock 20 it becomes `Available` |
| TC-ITEM-05 | FR-ITEM-07 | **Given** a buyer on the stall sheet · **When** they inspect the rows · **Then** each shows name, price, live stock and a stepper bounded by remaining stock; the sold-out row is disabled and non-selectable; the total updates as quantities change |
| TC-ITEM-06 | FR-ITEM-08, 09 | **Given** a buyer selects 1 × Matcha Mochi · **When** they open a chat and then create a reservation · **Then** the thread's item context and the reservation both name that item and quantity; accepting the reservation decrements stock by 1, declining restores it, and stock never goes below zero |

**E.4 In-app chat (CR-04)**

| ID | Requirement | Given / When / Then |
|----|-------------|---------------------|
| TC-CHAT-01 | FR-CHAT-01, 02, 03 | **Given** a buyer on a stall with a selected item · **When** "Direct Enquiry" is tapped twice · **Then** exactly one thread exists for that `(listingId, buyerId)`, its item context names the selected item, the legacy seeded enquiry appears as the opening messages, and polling is running |
| TC-CHAT-02 | FR-CHAT-04, 05, 12, 15 | **Given** the seeded threads · **When** the Inbox is opened · **Then** the tab and its badge are present, rows show stall + handle, preview, timestamp and unread indicator, ordering is by latest message, opening the unread thread clears both its indicator and the badge count |
| TC-CHAT-03 | FR-CHAT-06 | **Given** a 1280 px viewport · **When** the Inbox opens · **Then** the thread list and message window are side by side; **given** a 390 px viewport, the console opens as a drawer of at most 92 vh with a close control and no content is lost when it is dismissed |
| TC-CHAT-04 | FR-CHAT-07, 08 | **Given** an open thread with context · **When** the feed is scrolled · **Then** the pin header keeps showing the stall name and item chips, messages alternate by sender with timestamps and day separators, and scrolling up shows "jump to latest" instead of force-scrolling |
| TC-CHAT-05 | FR-CHAT-09, 10; NFR-SEC-08 | **Given** an empty composer · **When** a quick-reply chip is tapped · **Then** its text fills the composer without sending; Enter sends, Shift+Enter inserts a newline, empty input cannot be sent, 501 characters is rejected with `400`, and a body containing HTML renders as literal text |
| TC-CHAT-06 | FR-CHAT-11; NFR-PERF-06, 11; NFR-REL-03 | **Given** two signed-in participants · **When** one sends a message · **Then** it appears on the other side within 3 s; closing the console stops the requests (verified in the network panel), hiding the tab pauses them and refocusing resumes without duplicates, and a failed poll leaves the composer intact with a "Reconnecting…" indicator |
| TC-CHAT-07 | FR-CHAT-13; NFR-SEC-06 | **Given** a moderator token and a buyer token for a thread the buyer does not own · **When** either requests `GET /api/chats/:id/messages` · **Then** both receive `403` with no message content, and the moderator's console exposes no chat-body view |
| TC-CHAT-08 | FR-CHAT-14; UI-20, NFR-USA-04 | **Given** a muted stall · **When** the seller opens the thread · **Then** the composer is disabled with an explanatory banner while the buyer can still send; switching the interface to Bahasa Melayu translates every new label, chip and empty state introduced by this release |

---
**E.5 Map focus and docked stall menu (CR-05)**

| ID | Requirement | Given / When / Then |
|----|-------------|---------------------|
| TC-MAP-01 | FR-MAP-01, 02; NFR-PERF-08 | **Given** the page scrolled to the bottom of the listing feed on a phone · **When** a listing card is tapped · **Then** the page scrolls the map into view, the map animates to that pin at zoom ≥ 17 within 800 ms, the pin is highlighted without a blocking popup, and the stall menu is open |
| TC-MAP-02 | FR-MAP-03 | **Given** an open stall menu · **When** the area around it is inspected · **Then** no `backdrop-blur` filter is applied, any scrim has opacity ≤ 0.25, and the map, surrounding pins and tiles remain legible |
| TC-MAP-03 | FR-MAP-04, 05 | **Given** a 390 px viewport · **When** the stall menu opens · **Then** it is a bottom sheet of at most 55 vh and the highlighted pin is visible above it; **given** a 1280 px viewport, it is a 380–420 px right-hand panel and the pin is visible to its left |
| TC-MAP-04 | FR-MAP-06 | **Given** the stall menu open on desktop · **When** the user drags and zooms the map · **Then** both actions work and the selection is preserved; on mobile, collapsing the sheet to peek reveals the full map without closing the stall |
| TC-MAP-05 | FR-MAP-07 | **Given** an open stall menu · **When** Escape, the close control, or a tap on empty map is used · **Then** the menu closes, the highlight clears, page scroll and map interaction are restored, and focus returns to the control that opened it |

**E.6 Overlapping pins (CR-06)**

| ID | Requirement | Given / When / Then |
|----|-------------|---------------------|
| TC-PIN-01 | FR-PIN-01, 09; NFR-PERF-07 | **Given** the seeded Anjung Siswa trio at default zoom · **When** any of the three pins is activated · **Then** detection measures container-point distance against the single `PIN_PROXIMITY_PX = 5` constant, completes within 50 ms, and returns all three stalls |
| TC-PIN-02 | FR-PIN-02 | **Given** a pin with no neighbour within 5 px · **When** it is activated · **Then** no selector appears and its stall sheet opens directly; **given** a pin with neighbours inside the threshold, the selector appears instead of a stall sheet |
| TC-PIN-03 | FR-PIN-03, 04 | **Given** the selector for the Anjung trio · **When** it renders · **Then** each row shows stall title, Live/Passive and stock badge, and an item preview of up to two names with "+N more"; rows are ordered boosted → nearest → most recent |
| TC-PIN-04 | FR-PIN-05 | **Given** the selector is open · **When** the second row is chosen · **Then** the selector closes, that stall's sheet opens with its own items, and the map focuses its pin (zoom ≥ 17, offset applied) |
| TC-PIN-05 | FR-PIN-06, 07 | **Given** the selector open near the screen edge · **When** it renders, then the map is panned, then Escape is pressed · **Then** it stays inside the viewport (flipping above the tap and clamping horizontally, internal scroll beyond 60 vh), and it closes on pan without changing the selection |
| TC-PIN-06 | FR-PIN-08; NFR-USA-03 | **Given** keyboard-only use · **When** the selector is opened and navigated · **Then** it exposes `role="menu"` with `menuitem` rows, arrow keys move focus, Enter selects, Escape dismisses, and screen-reader text states how many stalls share the location |

**E.7 Seed data and reset**

| ID | Requirement | Given / When / Then |
|----|-------------|---------------------|
| TC-SEED-01 | FR-SEED-01, 02, 05, 06 | **Given** a fresh reset · **When** the map loads at zoom 16 and the moderator console is opened · **Then** three Anjung Siswa stalls are present and overlapping, every live stall shows ≥ 2 items with `Sold Out` / `Low Stock` / `Available` all represented, three chat threads exist, and one listing is `Hidden` while another is `flagged` |
| TC-SEED-02 | FR-SEED-03, 04 | **Given** a fresh reset · **When** signing in as each demo seller and then as Aisyah · **Then** each seller's log shows ≥ 2 records, Aisyah's log shows 4 records, and no seller's records appear in any other account's log |
| TC-SEED-03 | FR-SEED-07; NFR-REL-04 | **Given** any mutated state (hidden listing, extra items, new messages, audit entries) · **When** "Reset Demo Data" is used and the app reloads · **Then** listings, items, activities, chats, audit log and moderation states match the seed exactly and relative timestamps restart consistently |

**E.8 Regression guard**

The release changes data shapes that existing screens consume. The following must still pass after the update: baseline discovery, search, category filter and radius filter; seller check-in, stock status switching at stall level (now derived), pin relocation and boost; reservation create/accept/decline/fulfil; report submission; notification read-all; English/Bahasa Melayu toggle; `npm run build` completion without errors.

---
### Appendix F — Implementation Mapping and Migration Notes

#### F.1 Expected implementation map (prototype)

This table is guidance for the development team, not a design mandate: any implementation that satisfies §3 is acceptable. Paths follow the existing conventions of `frontend/src/components/` and the endpoint groups in `backend/server.js`.

| Area | File | Responsibility | Requirements |
|------|------|----------------|--------------|
| Store and seed | `backend/seed.js` | `activities`, `chats`, `auditLog`, `listings[].items`, `listings[].moderation`; three Anjung Siswa stalls; seller/buyer activity entries; `role: "mod"` | FR-ACT-01/08, FR-ITEM-01, FR-SEED-01…07 |
| Activity writer | `backend/server.js` (`recordActivity`) | Single writer, 200-record cap, summary vocabulary | FR-ACT-01…03, CON-TECH-07 |
| Scoped reads | `backend/server.js` (`GET /api/activities`, reservations, enquiries) | Remove moderator widening; participant scoping | FR-ACT-04/05 |
| Moderation authority | `backend/server.js` (`isModerator`, `/api/mod/*`, audit) | Role gate, state transitions, audit + notification | FR-MOD-05…13, NFR-SEC-04/07 |
| Item endpoints | `backend/server.js` (`/items` routes) | CRUD, stock delta, validation, derivation | FR-ITEM-01…06, 09 |
| Chat endpoints | `backend/server.js` (`/api/chats` routes) | Thread reuse, messages, read markers, mute guard | FR-CHAT-01…03, 11…14 |
| Navigation | `frontend/src/App.jsx` | Role-conditional Moderation, Inbox tab + badge, single `selectedListingId`, scroll-to-map on selection | FR-MOD-04, FR-CHAT-04, FR-MAP-01, CON-TECH-11 |
| Moderation console | `frontend/src/components/AdminConsole.jsx` | State badges, filters, action menu with reason, audit trail | FR-MOD-06…13, UI-10 |
| Item editor | `frontend/src/components/SellerDashboard.jsx` | Add/edit/restock/remove items, optimistic reconcile | FR-ITEM-02…05, UI-11 |
| Stall sheet | stall detail component (docked variant of the v1.0 modal) | Item rows + steppers, docked layout, no blur, chat hand-off | FR-ITEM-07/08, FR-MAP-03/04, UI-12/16 |
| Map | `frontend/src/components/CampusMap.jsx` | `flyTo`, highlight, offset, proximity detection, selector, dismiss rules | FR-MAP-02/05/06, FR-PIN-01…09 |
| Pin selector | `frontend/src/components/PinOverflowMenu.jsx` (new) | Row content, ordering, clamping, keyboard | FR-PIN-03/04/07/08, UI-17 |
| Inbox / chat | `frontend/src/components/InboxView.jsx`, `ChatThread.jsx` (new) | Two-pane/drawer layout, thread list, pinned header, feed, chips, composer, polling | FR-CHAT-05…12, UI-13…15 |
| Activity view | `frontend/src/components/MyActivityView.jsx` | Own activity log with relative time and empty state | FR-ACT-07, UI-09 |
| API client | `frontend/src/api.js` | One method per endpoint in §3.1.3 | SWI-05…20 |
| Strings | `frontend/src/i18n.js` | EN/MS entries for every new label | UI-20, NFR-USA-04 |

#### F.2 Migration checklist

1. **Role rename.** Change the moderator account in `seed.js` to `role: "mod"`; introduce `isModerator()`; replace every `role === 'admin'` test (routes, components, token guards). Existing sessions must sign in again because the role lives inside the token (A7).
2. **Store reset.** Because the store file is authoritative once written, run `POST /api/demo/reset` after upgrading (or delete `backend/data/store.json`) so the new fields exist. A stale store without `items`/`moderation`/`chats` must still render through the legacy adapter (FR-ITEM-10, CON-TECH-12).
3. **Derivation.** Add `deriveStallStatus()` and use it in `GET /api/listings`, the stall sheet, the pin labels and the seller cards; remove any code that writes `stockStatus` for itemised stalls (CON-TECH-08).
4. **Polling.** Move chat polling into the inbox component; leave the existing 8 s `refreshAll` untouched (CON-TECH-09).
5. **Geometry.** Introduce `PIN_PROXIMITY_PX = 5` in the map module and export it for tests; never derive the threshold from zoom (CON-TECH-10).
6. **Copy.** Add all new strings to both dictionaries before merging (UI-20).

---
#### F.3 Risks and open questions

| Risk / question | Impact | Mitigation recorded in this SRS |
|-----------------|--------|---------------------------------|
| Markers are 74 px wide chips, so visible overlap exceeds the 5 px anchor rule | Reviewers may expect a selector where anchors are 6–40 px apart | FR-PIN-01 defines overlap by anchor distance exactly as specified, and FR-SEED-01 places the demo stalls inside 5 px so the behaviour is reproducible. Widening the threshold is a one-constant change (FR-PIN-09) |
| In-memory store changes shape | An old `store.json` renders blank item lists | Legacy adapter (FR-ITEM-10) plus the reset instruction (F.2.2) |
| Polling cost on the serverless tier | Excess invocations | 2.5 s interval only while a single thread is open, paused when hidden (CMI-04/05, CON-TECH-09) |
| Moderator expectations | The reviewer may still want a global activity feed | Declined with rationale (Appendix D); the audit trail covers the operational need |
| Suspension expiry without timers on Vercel | A stall could stay suspended indefinitely | Lazy evaluation on read (FR-MOD-08, NFR-REL-06) |
| Item stock drift between seller and buyer screens | Buyer sees a stale count | Single 8 s propagation with optimistic seller reconcile (NFR-PERF-10) |
| Two chat entry points (card action vs Inbox) | Divergent behaviour | One thread identity `(listingId, buyerId)` and one selection state (FR-CHAT-03, CON-TECH-11) |

### Appendix G — Revision History

| Version | Date | Author | Summary |
|---------|------|--------|---------|
| 1.0 | 12 Jul 2026 | Project Team | Baseline MVP specification (R1–R5). |
| 1.1 | 10 Dec 2026 | Project Team | Peer-review remediation: CR-01 activity log and seed data, CR-02 moderation controls and role visibility, CR-03 itemised stalls, CR-04 in-app chat, CR-05 map focus and docked stall menu, CR-06 overlapping-pin selector. Adds FR-ACT-01…08, FR-MOD-04…13, FR-ITEM-01…10, FR-CHAT-01…15, FR-MAP-01…07, FR-PIN-01…09, FR-SEED-01…07; UI-07…20; SWI-05…20; HWI-03/04; CMI-03…05; NFR-PERF-06…11; CON-TECH-07…13; NFR-REL-03…06; NFR-SEC-04…09; NFR-USA-03…05; NFR-MAINT-02/03; NFR-PORT-02/03; DB-02; OPS-02; LOC-02; LEGAL-02; DOC-01; appendices A–F. |

**Document sign-off.**

| Role | Name | Status |
|------|------|--------|
| Requirements owner | Project Team | Draft issued for review |
| Peer reviewer | Peer review R7 | Pending re-review against Appendix E |
| Course assessor | KT34302 | Pending |

---

*End of Software Requirements Specification — Vendor2U (V2U) Update Release v1.1.*
