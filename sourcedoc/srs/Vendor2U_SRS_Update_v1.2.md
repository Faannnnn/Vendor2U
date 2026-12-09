# Software Requirements Specification — Update Release v1.2

## Vendor2U (V2U) — Pin Stacking and Peak-Boost Priority, Map Camera Settling, Mobile Layout Alignment, Unclipped Stack Selector, Publication-Form Polish, and Seller Studio ↔ Discover Contract Parity

| Field | Value |
|-------|-------|
| **Course / Module** | KT34302 — MVP Design and Development |
| **Project Stage** | MVP Refinement (test-observation and peer-review remediation) |
| **Pilot Environment** | Universiti Malaysia Sabah (UMS), Kota Kinabalu |
| **Document Version** | 1.2 (Update Release) |
| **Document Status** | Draft for Review |
| **Baseline Documents** | `Vendor2U_SRS.md` v1.0 (12 July 2026); `Vendor2U_SRS_Update_v1.1.md` (10 December 2026) |
| **Date** | 10 December 2026 |

---

## Document Control

| Item | Detail |
|------|--------|
| Document Title | Software Requirements Specification — Vendor2U (V2U) Update Release v1.2 |
| Version | 1.2 |
| Status | Draft for Review |
| Prepared For | KT34302 assessment, the Vendor2U development team, and the reviewer whose findings drive this release |
| Scope | Six remediation items (CR-07 … CR-12) applied to the existing Vendor2U prototype (React SPA + Express in-memory backend, no external database) |
| Standard Followed | IEEE 830 / IEEE 29148 structure |
| Amends | `Vendor2U_SRS.md` v1.0 and `Vendor2U_SRS_Update_v1.1.md` — every requirement of both remains in force unless explicitly superseded here |
| Supersedes | Nothing. This is an additive amendment; no v1.0 or v1.1 requirement is withdrawn |
| Change origin | A second review pass (R13) recorded while testing the built prototype; its first five items were already implemented and are **not** re-specified here |

### How to read this document

This is a **complete, standalone SRS for the update release**. It restates only the product context needed to understand the six changes, then specifies them in full: functional requirements, interfaces, performance, constraints, data shapes, acceptance tests and implementation guidance.

- Requirements **retained unchanged** from v1.0/v1.1 keep their original identifiers (`FR-AUTH-*`, `FR-ITEM-*`, `FR-MAP-*`, `FR-PIN-*`, `FR-SEED-*`, …) and are **not** restated.
- **New** requirements continue each existing series (`FR-PIN-10…`, `FR-MAP-08…`, `FR-ITEM-11…`) or open a new series where the subject is new (`FR-LAYOUT`, `FR-PUB`, `FR-SYNC`).
- **Refined behaviour** is expressed as a new identifier plus a note naming the v1.1 clause it tightens; the older clause stays in force for everything the new clause does not restate.
- **Corrected observations** are listed in §1.6.7: each review hint was first verified against the as-built build, and where a hint did not match the build the SRS records what the build actually does and why the requirement was framed differently.

### Revision History

| Version | Date | Author | Description |
|---------|------|--------|-------------|
| 1.0 | 12 Jul 2026 | Project Team | Consolidated baseline SRS derived from the four source documents (R1–R4) and Task 1 validation (R5). |
| 1.1 | 10 Dec 2026 | Project Team | Peer-review remediation CR-01 … CR-06: activity log, moderation controls, itemised stalls, in-app chat, map focus, overlapping-pin selector. |
| 1.2 | 10 Dec 2026 | Project Team | **CR-07** Stacked pins: `+N` badge, layered shadow, Peak-Boost priority as primary pin (§3.2.1). |
| 1.2 | 10 Dec 2026 | Project Team | **CR-08** One settling camera transaction centred on the pill marker's visual centre (§3.2.2). |
| 1.2 | 10 Dec 2026 | Project Team | **CR-09** Unified mobile gutter contract; horizontal overflow eliminated (§3.2.3). |
| 1.2 | 10 Dec 2026 | Project Team | **CR-10** Stack selector escapes the map clipping context, flips and scrolls within measured height (§3.2.4). |
| 1.2 | 10 Dec 2026 | Project Team | **CR-11** Publish forms: pin drop, sample photo, prefill, Live item builder, Passive single-item flow (§3.2.5, §3.2.6). |
| 1.2 | 10 Dec 2026 | Project Team | **CR-12** Seller Studio ↔ Discover field contract and immediate two-way sync (§3.2.7). |

---

## Table of Contents

1. Introduction — 1.1 Purpose · 1.2 Scope · 1.3 Definitions · 1.4 References · 1.5 Overview · 1.6 Change and Defect Register (CR-07 … CR-12)
2. Overall Description — 2.1 Product Perspective · 2.2 Product Functions · 2.3 User Characteristics · 2.4 Constraints · 2.5 Assumptions and Dependencies
3. Specific Requirements — 3.1 External Interfaces · 3.2 Functional Requirements · 3.3 Performance · 3.4 Design Constraints · 3.5 System Attributes · 3.6 Other Requirements
4. Appendices — A Glossary · B Analysis Models · C Traceability · D MoSCoW · E Acceptance Tests · F Implementation Mapping & Corrected Hints · G Revision History

---

## 1. Introduction

### 1.1 Purpose

This Software Requirements Specification (SRS) defines the requirements for **Update Release 1.2 of Vendor2U (V2U)**, a location-based campus marketplace for university students piloted at **Universiti Malaysia Sabah (UMS), Kota Kinabalu**. It specifies exactly what must change in the existing prototype to resolve the six items raised in the second review pass (R13), and it defines how each change is verified.

The intended audience is:

- **The Vendor2U development team** — who implement the changes against a React single-page frontend and an Express backend that holds all state in memory.
- **The course lecturer / assessor (KT34302)** — who evaluates requirement completeness, prioritisation and traceability.
- **The reviewer** — whose six findings are traceable, one-to-one, to requirements and acceptance tests in this document.

This document **amends** `Vendor2U_SRS.md` v1.0 and `Vendor2U_SRS_Update_v1.1.md`. Requirements already satisfied by the prototype and untouched by this review are not restated; only the six changes, their interfaces, their data shapes and their verification criteria are specified in full.

### 1.2 Scope

**Product name:** Vendor2U (V2U) — Update Release 1.2.

**Software to be produced:** a modification of the existing Vendor2U prototype. The update is delivered entirely inside the current architecture: a React frontend (`frontend/`), an Express API (`backend/`), a shared derivation module (`shared/stallUtils.js`) and an in-memory data store seeded by `createInitialData()` and persisted to `backend/data/store.json`. **No external database, no new service and no new runtime dependency are introduced.**

**The update shall deliver six changes:**

| CR | Change | Business / usability outcome |
|----|--------|------------------------------|
| CR-07 | Overlapping pins are rendered as an explicit stack: Peak-Boost stalls become the primary visible pin, and a `+N` badge with a layered shadow marks that more stalls share the spot | A buyer can see, without tapping, that several stalls occupy one place — the pin no longer impersonates a single stall |
| CR-08 | Selecting a listing or pin performs one camera transaction that settles on the **exact visual centre** of the pill marker | The map stops drifting 10–20 px below the pin as the animation ends, so the pin the buyer is meant to walk to is the pin they see centred |
| CR-09 | One shared container contract governs the navbar, filter toolbar, map, listing cards and stall sheet on mobile | The screen stops looking ragged: symmetrical left/right gutters, and nothing flush against the right edge |
| CR-10 | The overlapping-stall selector escapes the map's clipping context, flips when needed, and scrolls within the space actually available | Every overlapping stall is reachable; the third stall is no longer cut off by the map border |
| CR-11 | Publication forms gain an interactive pin-drop mini-map, a sample-photo picker, one-click demo prefill, a Live multi-item builder and a deliberately single-item Passive flow | Publishing a realistic stall for a stakeholder demo takes one tap plus a name, instead of a rigid landmark dropdown and a single price field |
| CR-12 | Seller Studio and Discover read the same `stalls` array through one field contract, and every mutation re-syncs Discover immediately | What a seller publishes or edits is exactly what buyers see on the map and in the feed — no missing photo, price range, items or badges |

**Application benefits:**

- **Discovery confidence:** an explicit stack indicator converts a silent overlap into a visible choice, and boosted sellers finally get the visibility they pay for.
- **Location trust:** a settled, centred camera means the pin under the buyer's thumb is the pin at the middle of the map.
- **Presentation quality:** a symmetrical mobile layout and unclipped overlays are what stakeholders judge first in a demo.
- **Demo velocity:** prefill plus sample photos let the team publish believable stalls in seconds during a live walkthrough.
- **Data integrity:** one contract between the seller surface and the buyer surface removes a whole class of "it saved but it doesn't show" defects.

**Out of scope for this release** (see also Appendix D):

- Persistent database, migrations, real image upload or object storage.
- Server-side pin clustering, heat maps, data-layer marker de-duplication.
- Native apps, offline mode, push notifications, payment, delivery.
- Multi-campus operation, turn-by-turn routing, indoor maps.

---

### 1.3 Definitions, Acronyms, and Abbreviations

| Term | Definition |
|------|------------|
| **V2U / Vendor2U** | The campus location-based marketplace defined in the baseline SRS. |
| **Update release** | Version 1.2 of the requirements; a delta applied to the v1.1 MVP. |
| **Pin** | A map marker for one active listing, rendered as a rounded "pill" chip (74 × 28 CSS px) showing a mode glyph and a price. |
| **Pill marker** | The custom `divIcon` element that constitutes a pin, including its pulse ring, boost badge and (new) stack badge. |
| **Visual centre** | The geometric centre of the rendered pill-marker box, i.e. `iconAnchor = (iconWidth / 2, iconHeight / 2)`; the point that must sit at the centre of the map viewport after a selection settles. |
| **Overlap / stack group** | Two or more listings whose pin container points are within the proximity threshold (5 CSS px) of each other at the current zoom. The input set of the v1.1 *proximity selector*. |
| **Stack group size (N)** | Number of listings in a stack group, including the primary. |
| **Primary pin** | The single pin of a stack group drawn as the visible top marker for that screen position. |
| **Peak Boost** | The paid priority state of a listing, held in `boostedUntil` and exposed on reads as the derived boolean `isBoosted` plus the tier label `boostTier`. "Peak Boost" and "boost" are the same mechanic in this document. |
| **Stack badge** | The `+N` pill drawn on the corner of a primary pin, where `N = stack group size − 1`. |
| **Layered shadow** | Two or three offset translucent pill outlines drawn behind a primary pin to signal depth without moving the pin anchor. |
| **Settle** | The state in which a camera animation has finished and the map has produced no further positional change for at least 250 ms. |
| **Camera transaction** | One logical centring operation: the complete set of map moves issued in response to a single selection event. A conforming implementation issues exactly one animated move per transaction. |
| **Container point** | Leaflet pixel coordinate of a geographic position relative to the map container, at the current zoom (v1.1 term, retained). |
| **Proximity threshold** | `PIN_PROXIMITY_PX = 5`, the single constant that defines overlap (v1.1 FR-PIN-09, retained). |
| **Stack selector** | The floating list of every stall in a stack group, opened by activating a stacked pin (v1.1 "proximity selector", extended by CR-10). |
| **Clipping context** | A CSS ancestor that clips descendants (`overflow: hidden`, `clip-path`). This is what currently truncates the stack selector at the map border. |
| **Safe area** | The viewport inset reported by `env(safe-area-inset-*)`, applied so sheet and selector content is not trapped under a device bar. |
| **Gutter** | The horizontal space between the viewport edge and a section's content box. This release standardises it at 16 px (`px-4`) on viewports below 768 px. |
| **Container contract** | The single width/padding rule set shared by the navbar inner row, the page `<main>`, the filter toolbar, the map, the listing feed and the stall sheet. |
| **Pin-drop picker** | The interactive mini-map in the publish form on which a seller places a pin by tap or drag, with an optional "Use My GPS" shortcut. |
| **Sample photo** | A built-in image reference from a fixed client-side catalogue, selected or cycled in the publish form. No file is read, uploaded or stored. |
| **Prefill Demo** | A control that populates the publish form with a realistic, mode-appropriate demo stall without publishing it. |
| **Item builder** | The repeatable row editor used at Live-stall publication time (item name, price, initial stock). |
| **Passive listing** | A persistent, meetup-based listing carrying exactly one sellable item in this release (v1.0/v1.1 term, constrained here). |
| **Field contract** | The normative listing record shape in Appendix B.1.7 that seed data, publish, edit, item mutation and read responses must all satisfy. |
| **Normaliser** | The single server function that maps any stored or submitted record onto the field contract, including legacy/alias handling. |
| **Contract parity** | The property that a record read by Seller Studio and the same record read by Discover carry identical field names, types and derived values. |
| **Derived field** | A value computed on read and never accepted from a client nor stored independently: `price`, `priceLabel`, `stockStatus`, `isBoosted`, `isStale`, `isFollowed`, `distanceMeters`, `pinStackSize`, `pinStackIndex`. |
| **PDPA** | Personal Data Protection Act (Malaysia). |
| **FR / NFR / CON / TC / CR / UI / SWI** | Functional Requirement / Non-Functional Requirement / Constraint / Test Case / Change Request / User-Interface requirement / Software-Interface requirement identifiers. |

---

### 1.4 References

| ID | Document | Description |
|----|----------|-------------|
| R6 | *Vendor2U_SRS.md* v1.0 (`sourcedoc/srs/`) | Baseline requirements specification. |
| R7 | *Vendor2U_SRS_Update_v1.1.md* (`sourcedoc/srs/`) | Previous update release (CR-01 … CR-06); this document amends it. |
| R13 | **Second review pass — prototype test observations** (Dec 2026) | Source of CR-07 … CR-12: pin stacking, camera settling, mobile alignment, selector clipping, publication-form polish, Studio↔Discover parity. |
| R8 | `README.md` (repository root) | As-built description of implemented modules and run instructions. |
| R9 | `backend/seed.js`, `backend/server.js` | As-built data model, endpoints, derivation and guards cited as evidence in §1.6. |
| R10 | `frontend/src/App.jsx`, `CampusMap.jsx`, `PinOverflowMenu.jsx`, `ListingCard.jsx`, `ListingDetailModal.jsx`, `SellerDashboard.jsx`, `index.css`, `index.html` | As-built UI cited as evidence in §1.6. |
| R14 | `shared/stallUtils.js` | Shared stall derivation helpers used identically by server and client (v1.1 CON-TECH-08); extended by CR-07 and CR-12. |
| R11 | IEEE Std 830 / IEEE 29148 | Structural standard for this specification. |
| R12 | Leaflet 1.9.4 API reference (bundled) | Basis for `latLngToContainerPoint`, `project`/`unproject`, `flyTo`, `setView`, `panBy`, `invalidateSize`, `getSize` and `getZoom`. |

### 1.5 Overview

**Section 1** defines the document, its scope, vocabulary, sources and the six changes with the code evidence that motivates them. **Section 2** describes the product as it stands and as it must become: the prototype's in-memory architecture, the update's functions, its users, constraints and assumptions. **Section 3** is the normative core: external interfaces (screens, endpoints, data), functional requirements organised by module — `FR-PIN`, `FR-MAP`, `FR-LAYOUT`, `FR-PUB`, `FR-ITEM`, `FR-SYNC` — followed by performance, design constraints, system attributes and other requirements. **Section 4** contains the glossary, analysis models (field contract, stack algorithm, camera geometry, layout model, publish-and-sync sequence), the traceability matrix, the MoSCoW summary, the acceptance-test catalogue, implementation and migration notes including the review hints this release corrected, and the revision history.

Requirements are written with **shall** when mandatory, **should** when desirable and **may** when optional. Every functional requirement carries a **MoSCoW** priority (M = Must, S = Should, C = Could, W = Won't) and a **source** reference (R13 for review-driven items, R6/R7/R9/R10/R14 for baseline and as-built dependencies).

---

### 1.6 Change and Defect Register (CR-07 … CR-12)

Each item below was raised in the second review pass (R13) and then **verified against the as-built code** before being turned into a requirement. The **Observed** text cites the current build so the finding is checkable rather than anecdotal; **Required outcome** states the target behaviour §3 specifies; **Superseded rule** names the earlier behaviour that must no longer hold.

| CR | Title | Type | Severity | Requirements | Primary components |
|----|-------|------|----------|--------------|--------------------|
| CR-07 | Overlapping-pin stacking, Peak-Boost priority and `+N` badge | Usability defect | High | FR-PIN-10…16 | `CampusMap.jsx`, `shared/stallUtils.js` |
| CR-08 | Camera settles off-centre after panning | Usability defect | High | FR-MAP-08…14 | `CampusMap.jsx`, `App.jsx` |
| CR-09 | Mobile horizontal alignment and right-edge bleed | Layout defect | Medium | FR-LAYOUT-01…08 | `App.jsx`, `ListingDetailModal.jsx`, `index.css`, `index.html` |
| CR-10 | Stack selector clipped by map border and unscrollable | Usability defect | High | FR-PIN-17…21 | `PinOverflowMenu.jsx`, `CampusMap.jsx` |
| CR-11 | Publication-form polish (pin drop, photo, prefill, item builder, Passive flow) | Enhancement | High | FR-PUB-01…18, FR-ITEM-11…13 | `SellerDashboard.jsx`, `api.js`, new picker components |
| CR-12 | Seller Studio ↔ Discover contract parity and immediate sync | Defect (data contract) | High | FR-SYNC-01…10 | `backend/server.js`, `SellerDashboard.jsx`, `App.jsx`, `shared/stallUtils.js` |

#### 1.6.1 CR-07 — Overlapping-pin stacking, Peak-Boost priority and `+N` badge

- **Observed.** `CampusMap.jsx` creates exactly one marker per listing (L139‑234). A stacked position therefore renders as a single pill: the last marker added in the loop wins the pixel, with only `zIndexOffset` separating boosted (400), selected (450) and normal (100) pins (L185). The `★` boost badge (L152‑154) is the only corner element, so an untouched stack is indistinguishable from a solitary stall. Overlap is computed **only inside the marker click handler** (L188‑212) — nothing is known about grouping at render time, so no aggregate indicator can exist today.
- **Impact.** At Anjung Siswa the demo trio (`lst-1` at `6.0372/116.1173`, `lst-7` at `6.03722/116.11733`, `lst-8` at `6.03718/116.11728`) collapses to one visible pill reading `RM 4` or `RM 6`. Buyers see one stall where three exist, and the boosted stall has no visual precedence over the two it buries.
- **Required outcome.** At render time the map groups pins by screen proximity, elects a single primary pin per group (Peak Boost first, then nearest, then most recently updated), draws a `+N` badge and a layered shadow on that primary pin, and shows the full group in the stack selector ordered Peak Boost first.
- **Superseded rule.** v1.1 assumed one visible pin per screen position and detected overlap only on activation (FR-PIN-01…05 remain in force; FR-PIN-10…16 add the always-on grouping, priority and badge).

#### 1.6.2 CR-08 — Camera settles off-centre after panning

- **Observed.** Selection issues **two** camera operations. `App.jsx:159‑168` scrolls the map into view with `scrollIntoView({ behavior: 'smooth' })` whenever the map is outside the viewport, and `CampusMap.jsx:68‑77` runs `flyTo([lat,lng], max(zoom,17), { duration: 0.6 })` and then, on the first `moveend`, `panBy(isDesktop ? [200,0] : [0, round(innerHeight*0.22)], { animate:true, duration:0.25 })`. The offset is therefore applied *after* the fly finishes, on a container whose on-screen position is still changing because of the smooth page scroll. No `invalidateSize()` call exists anywhere in the app (verified: zero matches in `frontend/src`), so Leaflet keeps the container geometry it measured before the sheet, scroll or layout change. The pill also scales to `scale(1.22)` when selected (L151) while `iconAnchor` stays `[37, 14]`, shifting the rendered centre by 1–3 px.
- **Impact.** The pin lands 10–20 px away from the map's centre exactly as the animation ends — the shift the reviewer described. On a 390 × 780 viewport the second, corrective `panBy` moves the map by roughly 170 px, so the small residual error is the only part the user notices, and it reads as a bug instead of a deliberate offset.
- **Required outcome.** One selection produces one camera transaction that ends on a settled frame whose centre is the pill's visual centre (when no docked panel needs clearance) or a deterministic, documented offset (when one does). No second corrective move, and no post-settle drift beyond 2 px measured 250 ms after the animation ends.
- **Superseded rule.** v1.1 FR-MAP-02/05 permitted a `flyTo` followed by a separate `panBy`; the two-step sequence is replaced by a single compute-then-move rule (FR-MAP-08…11).

#### 1.6.3 CR-09 — Mobile horizontal alignment and right-edge bleed

- **Observed.** Width rules are ad hoc: the navbar inner row is `mx-auto max-w-7xl px-4` (`App.jsx:236`), `<main>` is `mx-auto w-full max-w-7xl px-4` (L366), the filter toolbar is an unconstrained `flex flex-col` card (L370) whose pill row and select row wrap independently (L382‑448), and the map sits in a `grid gap-4 lg:grid-cols-12` cell with a fixed `h-[340px]` (L453‑455). `index.html` and `index.css` contain **no** `overflow-x` or `box-sizing` guard (verified: zero matches), and the mobile tab bar is `fixed bottom-0 left-0 right-0`. Any child that overflows (pulse rings at `inset:-6px`, absolute badges at `right:-7px`, long unbroken titles) therefore widens the document instead of being clipped, which is what renders the map, cards and sheet flush against the right edge while the navbar keeps its 16 px gutter.
- **Impact.** On a phone the vertical edges disagree section by section; wrapped filter pills leave dead space on the right of the card; the sheet and feed look off-centre. Stakeholders read this as unfinished UI.
- **Required outcome.** One container contract: identical left/right gutters for navbar, filter toolbar, map, listing feed and stall sheet; a global horizontal-overflow guard; and filter pills distributed so a wrapped row carries no unbalanced right gap. The document shall not be horizontally scrollable at any width from 320 px to 430 px.
- **Superseded rule.** No v1.0/v1.1 requirement fixed gutter values per section; FR-LAYOUT-01…08 introduce the contract.

#### 1.6.4 CR-10 — Stack selector clipped by the map border and unscrollable

- **Observed.** `PinOverflowMenu` is rendered as a child of the map wrapper `div.relative.h-full.w-full.overflow-hidden.rounded-2xl` (`CampusMap.jsx:244`, menu at L279‑291), so the rounded, `overflow-hidden` map card is its clipping ancestor. Its height cap is a viewport unit — `max-h-[60vh]` (`PinOverflowMenu.jsx:63`) — while the map itself is only `h-[340px]` on mobile, so a three-row card (about 190–230 px plus header) is taller than the remaining space below a mid-map pin and the third row is cut off by the map's bottom border. The only vertical strategy is `nearBottom = anchorPoint.y > containerSize.height * 0.55` (L51‑54), which flips the card but does not guarantee it fits; and because the scrolling element is the card while the pointer sits over a Leaflet map, drag gestures are captured by the map and the list does not scroll on touch devices.
- **Impact.** The reviewer's exact report: "3 STALLS AT THIS LOCATION", the third stall invisible, and no way to reach it except dragging the map — which closes the selector (`moveend` clears the state, `CampusMap.jsx:49`).
- **Required outcome.** The selector renders outside the map's clipping context, is positioned from measured available space inside the visible map area, flips above the pin when the pin is in the lower half, and its list scrolls internally with touch and keyboard, so every stall is reachable without moving the map.
- **Superseded rule.** v1.1 FR-PIN-07 required a "maximum height of 60 vh" and clamping relative to the container size; that viewport-relative cap is replaced by an available-space cap (FR-PIN-17…21).

#### 1.6.5 CR-11 — Publication-form polish

- **Observed.** The publish form (`SellerDashboard.jsx:294‑430`) offers: a title, a category, **one** "Starting Item Price" field (L337‑348), a required "UMS Check-in Landmark" `<select>` bound to `landmarkId` (L350‑365), "Specific Spot / Notes", a duration and a stall-level stock status. There is **no** photo control although the API accepts `imageUrl` (`server.js:560`, defaulted at L635‑639) and no pin placement — coordinates come only from the chosen landmark (`server.js:606‑608`). `handleSubmitForm` sends `price` and `stockStatus` and **never** sends `items`, so the server synthesises a single item named after the title (`server.js:585‑597`): every newly published stall therefore has one item, unlike every seed stall, which has two. Conversely, Seller Studio renders `Stall Items (n/20)` and `+ Add Item` for **every** listing regardless of mode (L502‑521), so a Passive single-item listing shows a 20-slot multi-product editor. Nothing in the form can prefill a realistic demo stall.
- **Impact.** Live sellers cannot describe a multi-product stall at creation time (they must publish, then add items one at a time); Passive sellers see controls that do not match what a passive listing is; every stakeholder demo needs a full stall typed by hand.
- **Required outcome.** The publish surface provides: (a) an interactive mini-map pin picker with "Use My GPS"; (b) a sample-photo picker that previews a built-in image without any upload; (c) a one-click "Prefill Demo" for both modes; (d) a repeatable item builder on the Live form that computes the display price range; (e) a deliberately single-item Passive flow, with Seller Studio hiding the multi-item controls for `PASSIVE` cards.
- **Superseded rule.** v1.1 FR-LIVE/FR-PASS assumed a landmark `<select>` and a single starting price at publication; the mini-map and item builder replace them for new listings, while the landmark list survives as a fallback and as the source of a human-readable location label.

#### 1.6.6 CR-12 — Seller Studio ↔ Discover contract parity and immediate sync

- **Observed (four independent gaps).**
  1. **Edit surface is narrower than the record.** `PUT /api/listings/:id` whitelists `title, description, category, locationName, operatingHours, locationNotes, status, imageUrl` plus `price` (`server.js:948‑954`). It silently ignores `lat`, `lng`, `landmarkId`, `mode`, `expiresAt` and `items`, so "Edit Stall" in Seller Studio cannot move a pin or change the item set, even though the same seller can move a pin through a separate modal (`PATCH /api/listings/:id/location`, L917‑939).
  2. **Two different populations.** Seller Studio reads `GET /api/listings?sellerId=…&includeOwn=true`, whose own-record branch returns everything except `Removed` (`server.js:459‑464`) — including `Expired`, `Hidden`, `Muted` and `Suspended` stalls. Discover filters through `isDiscoverable()` (status `Active` and no blocking moderation state, L325‑330). The two lists are therefore *expected* to differ, and the seller is given no explanation of which of their stalls buyers can actually see.
  3. **Unsafe prop fallback.** `App.jsx:517` passes `sellerListings.length > 0 ? sellerListings : listings`, so a seller with no listings is shown the global Discover feed inside Seller Studio, and stale `sellerListings` can shadow fresher Discover data.
  4. **Mutation responses are discarded.** `SellerDashboard` awaits each call and then relies on `onRefresh()` (an 8 s-cadence poll); the returned, enriched listing is never applied, so the seller's own view can lag its own action and the buyer view lags by up to one poll interval.
  In addition, the review's field list uses `photoUrl` and `isPeakBoost`, which do not exist in the build: the photo is `imageUrl`, and boost state is `boostedUntil`/`boostTier` surfaced as the derived `isBoosted`.
- **Impact.** "It saved but Discover shows something else" — a missing photo, one item instead of a price range, a pin that never moved, a stall the seller believes is live but buyers cannot see. This is exactly the defect the final review check names.
- **Required outcome.** One normative field contract (Appendix B.1.7) satisfied by seed data, publish, edit, item mutation and both read paths; an edit whitelist covering the fields a seller can legitimately change; an explicit, badge-based distinction between "visible to buyers" and "not visible, and why"; and one post-mutation re-fetch that updates Discover immediately.
- **Superseded rule.** v1.1 CON-TECH-08 fixed derivation but not the *read contract*: Discover and Seller Studio were each allowed to shape their own payload. FR-SYNC-01…10 make one shape mandatory and forbid the `sellerListings || listings` fallback.

#### 1.6.7 Review hints reconciled against the as-built build

The review supplied "Recommended implementation" notes and asked that they be verified first. Verification results, which this SRS acts on:

| Hint (R13) | Verified in the build | How this SRS treats it |
|------------|-----------------------|------------------------|
| "Disable `autoPan: false` on popups/tooltips" | The app binds **no** popups (`bindPopup` → zero matches) and only tooltips (`CampusMap.jsx:116, 227`). Leaflet's `Tooltip` has no `autoPan` option; only `Popup` defines it, defaulting to `true` (`leaflet/src/layer/Popup.js:72‑75`). | **Not the cause.** FR-MAP-12 nevertheless forbids `autoPan`/`keepInView` side effects so the rule holds if a popup is added later. |
| "Ensure `flyTo`/`setView` isn't firing twice" | Correct in spirit: `flyTo` **plus** a `moveend`-triggered `panBy` (`CampusMap.jsx:69‑77`), and an independent `scrollIntoView` (`App.jsx:165`). | Adopted and made normative: one camera transaction (FR-MAP-08/09) and a coordinated scroll (FR-MAP-13). |
| "Call `map.invalidateSize()` before panning" | No `invalidateSize()` anywhere in `frontend/src`. | Adopted (FR-MAP-10). |
| "Set a centred `iconAnchor`" | Already `[37, 14]` for a 74 × 28 icon (L179‑180) — geometrically centred — but the selected pin is scaled 1.22 without re-anchoring. | Tightened: the anchor equals the measured box centre and the selected state must not move the visual centre (FR-MAP-11). |
| "`box-sizing: border-box` + `overflow-x: hidden` on `html, body`" | Tailwind preflight already applies `border-box` globally; `overflow-x` is absent. | Adopted as a **backstop only** (FR-LAYOUT-01) with a measurable no-overflow criterion, because hiding overflow would otherwise mask a genuinely too-wide child. |
| "Shared container `w-full max-w-screen-md mx-auto px-4`" | The project already uses `max-w-7xl` (1280 px) for both navbar and `<main>`. | Adopted as a *contract*, expressed against the existing `max-w-7xl` so desktop density is unchanged (FR-LAYOUT-02). |
| "`max-height` + `overflow-y: auto` on the dropdown" | Already `max-h-[60vh] overflow-y-auto` — but the cap is viewport-relative and the card sits inside `overflow-hidden`. | Sharpened: cap by *available space* and escape the clipping context (FR-PIN-17/19). |
| "Keep `photoUrl`, `isPeakBoost` in the field list" | Fields in the build are `imageUrl`, and boost state is `boostedUntil`/`boostTier` surfaced as derived `isBoosted`. | Aliases accepted at the boundary, canonical names kept (FR-SYNC-08, Appendix B.1.7) — duplicating fields would break the "derived, not stored" constraint. |
| "Map camera jumps 10–20 px below the pin" | Reproducible from the two-step camera sequence plus the absent `invalidateSize()` and the 1.22 selected scale. | Registered as a defect with a measurable settle tolerance (FR-MAP-08…11, TC-MAP-06). |

#### 1.6.8 Review suggestions explicitly declined

- **Hiding the misalignment with `overflow-x: hidden` alone.** Clipping is accepted only as a safety net; the requirement is that no element overflows in the first place (FR-LAYOUT-01/02), because a masked overflow returns as a misplaced control the moment a longer label is localised.
- **Clustering stalls into one synthetic "cluster marker" object.** The stack stays a presentation concern over the same `listings` array (FR-PIN-11), so selecting a stack member still yields a normal listing selection and the store never gains a cluster entity.
- **Storing a `stackSize` on the listing record.** Stack membership depends on zoom, so it is computed per frame and returned only as a derived overlay field; persisting it would create contradictory state (CON-TECH-20).

---

## 2. Overall Description

### 2.1 Product Perspective

Vendor2U is a self-contained campus marketplace that replaces ad-hoc WhatsApp/Telegram promotion with a location-aware catalogue of live and passive listings. This release adds no new system boundary: it deepens four existing surfaces (the map's pin rendering, the map camera, the mobile page shell, the publish form) and hardens the data path that already connects the seller surface to the buyer surface.

**2.1.1 System context.** Three actors interact with one application: **Buyer**, **Seller** and **Moderator** (`mod`). The system consumes an external map-tile provider (OpenStreetMap), the browser geolocation API and pre-existing remote sample images; everything else — listings, items, activities, chats, reservations, reports, moderation state — lives inside the application's own in-memory store. Payment and delivery remain outside the boundary.

**2.1.2 As-built architecture (constrains every requirement in §3).**

| Layer | Implementation | Consequence for this release |
|-------|----------------|------------------------------|
| Frontend | React 19 SPA, Vite, Tailwind 3.4, lucide icons, Leaflet 1.9.4; components under `frontend/src/components/` | New pickers are components; tabs remain state in `App.jsx`; no router is introduced |
| Styling | Tailwind utility classes plus `tailwind.config.js` tokens (`canvas #F7F9F8`, `ink #0F241E`, `lagoon` 50–900); `index.css` holds only Leaflet import, pulse keyframes and scrollbar styling | Layout requirements are expressed as utility-class contracts, not a new CSS framework |
| API client | `frontend/src/api.js` — thin `fetch` wrapper adding the bearer token | Every new or extended endpoint gets exactly one method here |
| Backend | Express (`backend/server.js`), stateless HMAC bearer tokens, role carried in the token | Mutation handlers must return the enriched listing so the client can reconcile without a second call |
| Derivation | `shared/stallUtils.js` — `getEffectiveItems()`, `deriveStallStatus()` | CR-07 adds the pin-stack helper here so server and client share one implementation |
| Store | Single `db` object loaded from `backend/data/store.json`, written on each mutation; on Vercel redirected to `os.tmpdir()` | No new collection is required by this release; only the read contract and normaliser change |
| Background work | `runExpiryWorker()` every 15 s (non-serverless only) and lazily on reads | Boost expiry continues to drive `isBoosted`, which is the input to stack priority |
| i18n | `frontend/src/i18n.js` — `en` and `ms` dictionaries | Every new label (`+N`, prefill, photo picker, item builder) must exist in both |
| Map | `CampusMap.jsx` with a single `L.map`, one marker per listing, tooltips only, `PIN_PROXIMITY_PX = 5` | Stacking, badge and camera fixing all live here; no map library is added |

**2.1.3 Target state after this release.**

- `CampusMap` renders **one primary marker per stack group** plus the remaining members as selector-only entries, with a `+N` badge and layered shadow on the primary.
- Selection performs **one** camera transaction that ends on a settled, centred frame.
- The mobile shell exposes a **single container contract** with symmetrical gutters and no horizontal overflow.
- The stack selector renders **outside** the map's clipping context and scrolls within measured space.
- The publish form carries a **pin-drop picker**, a **sample photo** selector, a **Prefill Demo** control and (Live only) an **item builder**.
- `shared/stallUtils.js` exposes `buildPinStackGroups()`; `backend/server.js` exposes `normalizeListing()` as the single read/write shape.
- No new store collection, no new runtime dependency, no change to the token format.

**2.1.4 User interfaces.** Mobile-first responsive web UI. This release changes: the map (stacked pins, badge, camera), the pin selector card, the page shell (gutters, overflow guard, filter toolbar wrapping), the stall sheet's padding, the Seller Studio publish form (both modes, plus a new mini-map and photo picker) and Seller Studio's stall cards (mode-aware item controls, visibility badges).

**2.1.5 Hardware interfaces.** Unchanged plus one addition: browser geolocation is now consumed by the **seller** while publishing ("Use My GPS" in the pin-drop picker), in addition to the existing buyer position. All geometry (pin grouping, badge placement, selector position) is computed in CSS pixels so behaviour is identical across device pixel ratios.

**2.1.6 Software interfaces.** Internal HTTPS/REST only (Appendix F lists endpoints). External: OpenStreetMap raster tiles, Google Fonts, and the existing remote image URLs used by seed data and the new sample-photo catalogue. No payment gateway, no object storage, no image-processing service.

**2.1.7 Communications interfaces.** HTTPS request/response. Near-real-time behaviour remains **polling**: the existing 8 s global listing refresh in `App.jsx` for Discover, and 2–3 s message polling inside the chat console (v1.1, unchanged). This release adds no new polling loop; it reduces the need for one by returning the mutated listing in the mutation response (FR-SYNC-04).

**2.1.8 Memory and operations.** All state stays in process memory. This release adds no unbounded structure: stack groups are computed per render and discarded, sample photos are a fixed client-side array, and prefill writes only into form state. Demo reset (`POST /api/demo/reset`) remains the deterministic recovery path.

**2.1.9 Site adaptation.** The pilot remains single-campus (UMS). The pin-drop picker is bounded to the campus bounding box (`6.0200–6.0600` N, `116.1000–116.1400` E) derived from `UMS_LANDMARKS`, and the nearest-landmark label is computed against that same list, so a dropped pin always resolves to a human-readable campus location such as "Near FKI staircase, blue table".

---

### 2.2 Product Functions

This release adds or reshapes the following functions. Functions not listed here are unchanged from v1.0/v1.1.

- **Pin stacking (CR-07).** The map continuously groups pins that share a screen position, elects one primary pin per group by Peak Boost → nearest → most recently updated, draws a `+N` badge and a layered shadow, and keeps the group's membership visible in the selector.
- **Camera settling (CR-08).** Selecting a listing or a pin produces exactly one camera transaction that lands on the pill marker's visual centre (or a documented offset when the docked sheet would cover it), with no post-animation correction.
- **Layout alignment (CR-09).** The navbar, filter toolbar, map, listing feed and stall sheet share one width/padding contract on mobile, with no horizontal overflow and balanced filter-pill wrapping.
- **Selector containment (CR-10).** The overlapping-stall selector floats above the map's clipping context, flips according to available space, and scrolls internally so every stall is reachable.
- **Publication polish (CR-11).** Sellers drop a pin on a mini-map (or use GPS), pick a built-in sample photo, tap "Prefill Demo" for realistic demo data, build a multi-item Live stall at publication time, and publish a Passive listing as exactly one item.
- **Contract parity and sync (CR-12).** Seller Studio and Discover read the same normalised record shape, and every publish, edit, move, item or delete mutation re-syncs Discover immediately.

### 2.3 User Characteristics

| User class | Description | Technical expertise | Key needs in this release |
|------------|-------------|---------------------|---------------------------|
| **Student Buyer** | UMS students discovering food stalls, pop-up booths and P2P listings. | Comfortable with mobile apps; low tolerance for friction. | See at a glance that a spot holds several stalls; tap and get the one with the best priority; land on a map that is centred on the pin they chose. |
| **Campus Seller** | Student micro-entrepreneurs, pop-up operators, club booths and P2P sellers. | Variable; often first-time sellers. | Publish a believable multi-item stall in under a minute during a demo; place the pin where they actually stand; see exactly what buyers will see. |
| **Moderator (`mod`)** | Pilot operator responsible for listing quality and abuse handling. | Higher; uses a management view. | Unchanged from v1.1; this release must not alter moderation semantics, and the new stack badge must not misreport a hidden or muted stall as visible. |
| **Peer reviewer / assessor** | Evaluates the prototype against this SRS. | High. | Reproduce each of the six findings (including the mobile gutters and the clipped selector) and confirm the specified behaviour with the seeded dataset. |

**Expectation of visual truth (normative context).** The reviewer's six items share one root: the interface was telling the truth to the data model but not to the eye — one pin stood for three stalls, the camera stopped short, edges disagreed, a card was cut off, and a form could not express what a stall actually is. This release therefore treats *what the seller publishes* and *what the buyer sees* as one measurand, specified once in Appendix B.1.7 and tested once per CR.

---

### 2.4 Constraints

Baseline constraints **CON-01 … CON-07** (software-only MVP, no SSM requirement, freemium model, single-campus pilot, PostgreSQL/PostGIS only as a long-term direction, PDPA compliance, bounded development window) and v1.1 constraints **CON-08 … CON-13** (in-memory persistence, `mod` role, polling budget, pixel geometry at current zoom, derived stall status, prototype scope limits) remain in force. The following are added.

- **CON-14 — Single camera transaction.** A selection shall issue at most one animated map move. Multi-step sequences (`flyTo` then `panBy`, `setView` then `flyTo`, or an animation restarted on refresh) are prohibited because each step re-projects the target and produces the residual drift CR-08 reports.
- **CON-15 — No fixed overlay heights inside clipping containers.** Overlay geometry (selector, badge, sheet) shall be derived from measured available space at open time, not from viewport units alone, because the map container is much shorter than the viewport on mobile.
- **CON-16 — One layout contract.** Section widths and gutters come from one shared container rule. A component may not introduce its own `max-w-*` or negative margin to compensate for a sibling's width.
- **CON-17 — Client-side imagery only.** The photo picker selects from a fixed array of pre-existing image URLs. No `File`, `FileReader`, `input[type=file]`, `FormData` upload, `localStorage` binary or object storage may be introduced; nothing new is persisted beyond the existing `imageUrl` string.
- **CON-18 — Shared derivation for stacking.** Stack grouping and priority are implemented once in `shared/stallUtils.js` (or an equivalent shared module) and consumed by the map and by tests; the map shall not re-implement ordering rules.
- **CON-19 — One listing normaliser.** Every read and write path passes through `normalizeListing()`; handlers may not assemble their own listing payloads, and clients may not invent fields absent from Appendix B.1.7.
- **CON-20 — Stack state is derived, never stored.** `pinStackSize` / `pinStackIndex` are computed per render (and optionally echoed by the API) and must never be written to `store.json`, because zoom changes group membership.

### 2.5 Assumptions and Dependencies

**Assumptions:**

- **A11.** The reviewer's "Peak Boost" is the existing paid boost mechanic (`boostedUntil` / `boostTier`, exposed as `isBoosted`); no new priority tier is purchased or simulated by this release.
- **A12.** The 5 px proximity threshold from v1.1 remains the definition of overlap. Because pill markers are 74 px wide, stacks will *look* wider than they *measure*; this is accepted and documented as a risk (Appendix F.3) rather than silently widening the threshold.
- **A13.** Mobile verification uses Chrome DevTools device emulation at 320, 360, 390, 414 and 430 CSS px widths, plus one physical Android device where available; the acceptance criteria are expressed in CSS pixels so emulation is sufficient for pass/fail.
- **A14.** Sample photos are remote image URLs already used or acceptable to the project (Unsplash), so the picker works without storage. If the reviewer requires the demo to run offline, the same catalogue can be pointed at local `/assets` files without changing any requirement.
- **A15.** A Passive listing is single-item **by product definition** in this release; sellers who need several products publish a Live stall. This is a deliberate scope decision recorded in Appendix D.
- **A16.** The demo dataset (five accounts: one buyer, three sellers, one moderator) remains the test vehicle, including the co-located Anjung Siswa trio that exercises stacking.

**Dependencies:**

- **D8.** Leaflet 1.9.4 continues to provide `latLngToContainerPoint`, `project`/`unproject`, `getSize`, `flyTo`, `setView`, `panBy` and `invalidateSize` (R12). Stack grouping and camera targeting depend on container-point accuracy at the current zoom.
- **D9.** The existing bearer-token flow and `sellerId`/`includeOwn` query parameters continue to scope Seller Studio reads, so no new authorisation mechanism is needed.
- **D10.** `shared/stallUtils.js` remains importable by both `backend/server.js` and the frontend bundle (it already is), so the stack helper and derivation stay single-sourced.
- **D11.** The existing 8 s `refreshAll` in `App.jsx` stays as the safety net for Discover freshness; the new immediate re-fetch after a mutation is additive and must not create a second timer.
- **D12.** Motion preferences: any camera animation must respect `prefers-reduced-motion: reduce`, in which case a non-animated jump to the settled target is acceptable and shall still be a single transaction.

---

## 3. Specific Requirements

### 3.1 External Interface Requirements

#### 3.1.1 User Interfaces

Baseline UI requirements **UI-01 … UI-06** and v1.1 requirements **UI-07 … UI-20** remain in force. The following are added.

| ID | Requirement | Traces to |
|----|-------------|-----------|
| UI-21 | A pin that represents a stack of two or more stalls shall display a `+N` badge on its corner, where `N` is the number of additional stalls, in the form `<price label> ★ +N` when the primary pin is boosted and `<price label> +N` otherwise. | FR-PIN-12 |
| UI-22 | The primary pin of a stack shall render a layered shadow of two to three offset pill outlines behind the chip, visually distinguishing it from a solitary pin without changing the pin's anchor point. | FR-PIN-13 |
| UI-23 | The stack selector shall render outside the map card's clipping context, shall never be truncated by a rounded border, and shall present a visible scroll affordance (shadow or fade) whenever its content exceeds the available height. | FR-PIN-17, FR-PIN-19 |
| UI-24 | On viewports below 768 px the navbar inner row, the filter toolbar, the map card, the listing cards and the stall sheet shall share identical left and right gutters of 16 px; the filter pills shall fill their row without leaving an unbalanced gap on the right. | FR-LAYOUT-02…05 |
| UI-25 | The publish form shall contain, above its fields, a "Prefill Demo" control; a pin-drop mini-map with a draggable pin, a "Use My GPS" button and a read-only resolved location label; and a "Select Sample Photo" control with a thumbnail preview and a clear/remove action. | FR-PUB-01, FR-PUB-06, FR-PUB-09 |
| UI-26 | On the Live publish form the single "Starting Item Price" input shall be replaced by a repeatable item builder of rows containing item name, price and initial stock, with `+ Add Another Item` and a per-row remove control, plus a live preview of the computed price range. | FR-PUB-13…16 |
| UI-27 | On the Passive publish form the same area shall collect exactly one item (name, price, stock) with no add/remove controls, and shall present the meetup spot, notes, description and photo. | FR-PUB-04, FR-ITEM-11 |
| UI-28 | In Seller Studio, `PASSIVE` stall cards shall hide the `STALL ITEMS (n/20)` header and the `+ Add Item` control, and shall instead show a single-item stock stepper (`− / +`) with an availability toggle; `LIVE` cards keep the existing item editor. | FR-ITEM-12 |
| UI-29 | Each Seller Studio stall card shall display a visibility badge stating whether the stall is currently visible to buyers, and if not, why (`Draft`, `Expired`, `Hidden`, `Muted`, `Suspended`, `Removed`). | FR-SYNC-06 |
| UI-30 | Every error, empty and loading state introduced by this release shall be dismissible or self-resolving within 4 s, and shall reuse the existing toast pattern rather than a new notification surface. | UI-18, NFR-USA-05 |
| UI-31 | Every user-facing string introduced by this release (badge, prefill labels, photo picker, item builder, visibility badges, location resolution) shall exist in both the `en` and `ms` dictionaries of `frontend/src/i18n.js`. | NFR-USA-07 |

#### 3.1.2 Hardware Interfaces

- **HWI-05.** The publish form shall request the seller's position through the browser geolocation API when "Use My GPS" is activated, using the existing permission prompt; a denial shall leave the pin where the seller placed it and shall display a non-blocking message rather than clearing the form.
- **HWI-06.** Pin grouping, badge placement, selector positioning and camera centring shall be computed in CSS pixels from Leaflet container coordinates, so results are independent of device pixel ratio and of the device's physical size.
- **HWI-07.** The stack selector and any drag interaction on the mini-map shall remain usable with a finger: selector rows at least 40 px tall and the mini-map drag target at least 44 × 44 px.

#### 3.1.3 Software Interfaces

The frontend communicates with the backend through the existing authenticated JSON/REST channel (`frontend/src/api.js`). Each row below is an endpoint this release requires or extends; **all authenticated endpoints expect `Authorization: Bearer <token>`**.

| ID | Method & path | Purpose | Access rule |
|----|---------------|---------|-------------|
| SWI-21 | `POST /api/listings` (extended body) | Publish a stall with `items[]`, explicit `lat`/`lng`, `landmarkId`, `imageUrl`, `locationNotes` and `durationMinutes` in one atomic request | Authenticated seller; existing 8-stall cap and suspension guard unchanged |
| SWI-22 | `PUT /api/listings/:id` (extended whitelist) | Edit title, description, category, `lat`, `lng`, `landmarkId`, `locationName`, `locationNotes`, `operatingHours`, `imageUrl`, `status` | Listing owner only |
| SWI-23 | `PATCH /api/listings/:id/location` | Move the pin to explicit coordinates (exists today; output now passes through the same normaliser) | Listing owner only |
| SWI-24 | `GET /api/listings/:id` | Read one listing in canonical shape for post-mutation reconciliation | Owner, or any authenticated user for a discoverable listing |
| SWI-25 | `GET /api/listings` (contract) | Every element, whether from the discoverable set or the `includeOwn` set, shall carry the Appendix B.1.7 fields with identical names and types | Public / scoped as today |

**Error contract (extended).** Authentication failures return **401**; ownership failures **403**; validation failures **400** with a human-readable `error`; missing entities **404**; the seller listing limit **429**. New rules:

| Condition | Behaviour |
|-----------|-----------|
| `items[]` at publish with more than 20 entries, or any entry failing item validation | `400` naming the offending row index; nothing is written |
| `lat`/`lng` outside the UMS bounding box (2.1.9) | `400` "Pin must be inside the UMS campus area." |
| `lat`/`lng` non-numeric or `NaN` | `400` "Pin coordinates are invalid." |
| Edit request containing a derived field (`price`, `priceLabel`, `stockStatus`, `isBoosted`, `pinStackSize`, `pinStackIndex`) | Field ignored; the response carries the recomputed truth (CON-20) |
| `mode` changed on edit | `400` "Stall mode cannot be changed after publishing." |
| `imageUrl` that is not `http(s)` or a root-relative path | `400` "Photo reference is invalid." |

**Backward compatibility.** v1.1 endpoints remain valid. A v1.1-shaped publish (no `items`, only `price` + `stockStatus`) shall still succeed and keep producing a synthesised single item exactly as today, so older clients and existing seeded data continue to render.

#### 3.1.4 Communications Interfaces

- **CMI-06.** No new protocol, host or polling loop shall be introduced. Stack computation, badge rendering, prefill and photo selection are client-side only; the only new network traffic is the post-mutation re-fetch of listings, which shall coalesce with the existing refresh cycle rather than run on its own timer.
- **CMI-07.** Tile loading, image loading and the 8 s refresh shall continue while the stack selector is open; the selector shall not block the map's network activity.
- **CMI-08.** The "Use My GPS" call shall use a 6 s timeout and shall never block form submission: a seller may publish with a dropped pin while geolocation is pending.

#### 3.1.5 Data Interfaces

The canonical listing record, its accepted aliases and the derived overlay fields are defined in **Appendix B.1.7** and are normative. Clients shall not assume fields that table does not declare, and shall tolerate unknown extra fields. Seed data, publish, edit, item mutation and both read paths shall satisfy the same contract (FR-SYNC-01).

---

### 3.2 Functional Requirements

Functional requirements are organised by module, each with a unique identifier, a statement using **shall**, a MoSCoW priority and a source. Where a requirement needs processing rules or error behaviour, these follow the table for that module.

#### 3.2.1 Pin Stacking, Peak-Boost Priority and `+N` Badge (FR-PIN) — CR-07

These requirements extend v1.1 FR-PIN-01…09, which remain in force. FR-PIN-04 (selector ordering) is retained verbatim as the ordering rule this module now also applies at render time.

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-PIN-10 | The map shall compute stack groups on every render of the pin layer, using the existing `PIN_PROXIMITY_PX = 5` container-point rule, and shall do so before any marker is drawn. | M | R13 |
| FR-PIN-11 | Each stack group shall elect exactly one **primary pin**, and only the primary shall be drawn as a marker at that screen position; the remaining members shall be reachable through the stack selector. Grouping is a presentation concern: it shall not alter the `listings` array and shall not create new entities. | M | R13 |
| FR-PIN-12 | Where a group contains two or more stalls, the primary pin shall display a `+N` badge with `N = group size − 1`. Where `N = 0`, no badge shall be rendered. | M | R13 |
| FR-PIN-13 | The primary pin of a group with `N ≥ 1` shall render a layered shadow of two or three offset pill outlines behind the chip, and shall retain the existing pulse ring and boost `★` badge. | S | R13 |
| FR-PIN-14 | Primary-pin election shall follow one deterministic order: (1) Peak Boost active, (2) longer remaining boost time, (3) smaller `distanceMeters` when available, (4) most recent `lastUpdatedAt`, (5) lexicographic `id`. Election shall not depend on array order or marker creation order. | M | R13 |
| FR-PIN-15 | Activating any pin that belongs to a group of two or more shall open the stack selector ordered by the election rule with the primary first; activating a singleton pin shall continue to open the stall sheet directly (v1.1 FR-PIN-02). | M | R13 |
| FR-PIN-16 | Group membership and badge counts shall be recomputed when listings refresh, when the selection changes and when the map's centre or zoom changes; a badge shall never survive the removal of the stall it counted (auto-expiry, moderation or deletion). | M | R13 |

**FR-PIN processing rules (CR-07).**

1. Grouping input is every listing currently rendered on the map (the filtered `listings` prop), each mapped through `map.latLngToContainerPoint([lat, lng])` at the current zoom.
2. Two pins are in the same group when the Euclidean distance between their container points is `≤ PIN_PROXIMITY_PX`. The threshold is never widened, and a pin joins the group of the first accepted primary whose anchor is within threshold.
3. The implementation shall expose one shared function — `buildPinStackGroups(listings, toPoint, threshold)` returning `[{ primary, members, size }]` — used by both the render path and the click path, so the badge count and the selector list can never disagree (CON-18).
4. Derived overlay values `pinStackSize` and `pinStackIndex` are computed for rendering and are never persisted (CON-20).
5. The primary pin keeps the existing label content (mode glyph plus `RM <min derived price>`); the badge is additive. `iconSize` shall reserve a fixed 22 px allowance for the badge so that a stacked pin's anchor stays the visual centre of the whole pill (FR-MAP-11).
6. A stack of stalls that are not all discoverable shall count only discoverable stalls; moderation states remain authoritative (v1.1 FR-MOD-06…09).

**FR-PIN error handling (CR-07).**

| Condition | Behaviour |
|-----------|-----------|
| A listing lacks `lat`/`lng` | That listing is excluded from grouping and from the pin layer (existing behaviour), and is not counted in any badge |
| Two listings share identical coordinates and neither is boosted | Election falls through to distance, then `lastUpdatedAt`, then `id`; the result is stable across refreshes |
| Listings refresh while a badge is displayed | Badge count is recomputed in the same commit that replaces the pin layer; no intermediate frame may show a stale `+N` |
| Zoom changes such that a group splits | The split happens on the next render; the selector, if open, is closed by the existing `moveend`/`zoomend` rule (v1.1 FR-PIN-06) |

#### 3.2.2 Camera Settling and Exact Centring (FR-MAP) — CR-08

These requirements extend v1.1 FR-MAP-01…07. FR-MAP-02 (`flyTo`) and FR-MAP-05 (occlusion offset) are retained as *goals*; the mechanism they describe is replaced by FR-MAP-08…11.

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-MAP-08 | A selection shall produce exactly one camera transaction: one animated move per selection event, with no follow-up `panBy`, `setView` or second `flyTo` after the move completes. | M | R13 |
| FR-MAP-09 | The final view shall be computed **before** moving: the target latitude/longitude and zoom shall be derived from the stall pin, the desired clearance for the docked sheet or side panel, and the container size measured at that moment; the map shall then move once to that target. | M | R13 |
| FR-MAP-10 | The map shall call `invalidateSize()` before computing the target whenever container geometry may have changed since the previous interaction — specifically after the page has scrolled the map into view, after the stall sheet opens or changes height, after a breakpoint change, and on window resize/orientation change. | M | R13 |
| FR-MAP-11 | After the transaction settles, the pinned coordinate's container point shall coincide with the intended point within **±2 CSS px**: the centre of the map viewport when no panel requires clearance, or the documented centre-plus-offset when one does. The pill's `iconAnchor` shall equal the visual centre of the marker box including any stack-badge allowance, and the selected-state scale shall not move that centre. | M | R13 |
| FR-MAP-12 | Any popup introduced in future shall set `autoPan: false`; tooltips shall not be re-bound with options that can move the map. No overlay shall cause an implicit pan that competes with FR-MAP-08. | S | R13 |
| FR-MAP-13 | The scroll that brings the map into view and the camera transaction shall be coordinated so that only one layout change happens: the implementation shall either scroll first and then move the camera after the scroll settles, or move the camera without any smooth scroll. Two competing smooth animations are prohibited. | M | R13 |
| FR-MAP-14 | If the user pans or zooms during the animation, the remaining animation shall be abandoned without a corrective move; the map shall keep the user's final view and the selection state shall not be reset. | S | R13 |

**FR-MAP processing rules (CR-08).**

1. Order of operations for a selection: `invalidateSize()` → read `getSize()` → compute clearance offset from the live sheet/panel state → convert the offset into a latitude/longitude delta at the target zoom (`map.unproject(map.project(latlng, zoom).add(offsetPx), zoom)`) → issue a single `flyTo(targetLatLng, targetZoom, { duration })`.
2. The clearance offset is expressed in the same units as the docked surface: on viewports below 1024 px the mobile sheet occupies at most 55 vh, so the target pin is placed at `0.5 − 0.22` of the container height (`about 28%` from the top); at 1024 px and above the desktop panel is 400 px wide, so the target pin is placed 200 px right of the container centre.
3. `duration` shall not exceed 700 ms; when `prefers-reduced-motion: reduce` is set the move shall use `{ animate: false }` and remain a single transaction (D12).
4. The `moveend` handler may clear the selector (v1.1 FR-PIN-06) but shall not issue map movement.
5. The selected pin's `scale(1.22)` shall be applied with `transform-origin: center` and the marker's `iconSize`/`iconAnchor` shall be sized for the **scaled** box, or the scale shall be dropped in favour of a ring/outline, so that the visual centre is invariant.

**FR-MAP error handling (CR-08).**

| Condition | Behaviour |
|-----------|-----------|
| Selected listing has no coordinates | No camera move is attempted; the selection opens the sheet only, and no error toast is required |
| Selection repeats for the same listing | The transaction is skipped if the pin is already within tolerance and the sheet is open, preventing a re-centring animation on every refresh |
| Map container is `display:none` or zero-sized | The move is deferred until the container reports a non-zero size; the previous view is preserved |
| Selection arrives while the tab is hidden | The move is applied without animation on the next visible frame, still as one transaction |

#### 3.2.3 Mobile Layout Alignment (FR-LAYOUT) — CR-09

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-LAYOUT-01 | The document shall not scroll horizontally at any viewport width from 320 px to 430 px: `document.documentElement.scrollWidth ≤ clientWidth` on every screen (Discover, Seller Studio, Inbox, Activity, Moderation) and with the stall sheet open. `overflow-x: hidden` on `html, body` may be applied only as a backstop, never as the fix. | M | R13 |
| FR-LAYOUT-02 | The navbar inner row, the page `<main>`, the filter toolbar, the map card, the listing feed and the stall sheet shall share one container contract: the same horizontal padding, the same maximum width and the same left/right insets, measurable as equal pixel gutters at 320/360/390/414/430 px. | M | R13 |
| FR-LAYOUT-03 | Below 768 px the map card shall respect the same gutters as the cards beneath it; it may not extend to the viewport edge unless every sibling section does the same. | M | R13 |
| FR-LAYOUT-04 | The stall sheet's content shall carry symmetrical horizontal padding of 16 px, and its inner surfaces (item rows, action buttons, notes) shall never touch the right edge more closely than the left. | M | R13 |
| FR-LAYOUT-05 | The filter toolbar's mode pills shall distribute across the available width so that a wrapped row leaves no unbalanced right gap; when pills wrap to a second row, each row shall be filled from the same starting edge with consistent gaps. | M | R13 |
| FR-LAYOUT-06 | Every decorative or interactive extension of a pin (pulse ring, boost badge, stack badge, tooltip) shall be clipped by the map card and shall never contribute to the document's scroll width. | M | R13 |
| FR-LAYOUT-07 | The mobile bottom tab bar shall remain full-bleed, shall not overlap sheet content, and shall account for the safe-area inset so the last row of any scrollable surface stays reachable. | S | R13 |
| FR-LAYOUT-08 | Section spacing below 768 px shall follow one vertical rhythm (16 px between cards, 12 px inside them) so that the horizontal alignment fix is not undone by inconsistent vertical spacing. | C | R13 |

**FR-LAYOUT processing rules (CR-09).**

1. The container contract is expressed once (a shared wrapper class or component) and consumed by the navbar inner row, `<main>`, the filter toolbar, the map wrapper, the feed column and the sheet. The existing `max-w-7xl` maximum width is retained so desktop density does not change; the mobile behaviour is governed by `w-full` plus the 16 px gutter (Appendix B.4).
2. The overflow guard is applied to `html, body` **and** to the layout wrapper, so a future over-wide child is clipped at the wrapper rather than shifting the whole document; the acceptance criterion in FR-LAYOUT-01 is still measured with the guard temporarily disabled, to prove that nothing overflows natively.
3. Any element wider than its container (a long unbroken stall title, a monospace price row, a horizontal chip strip) shall constrain itself with `min-w-0`/`truncate`/`overflow-x-auto` instead of relying on the guard.
4. Filter pills use the existing `flex-wrap` row plus `gap`; the row shall be `w-full` so wrapping distributes evenly, and the select group shall be allowed to grow to full width rather than shrink to intrinsic width.
5. The map card keeps its rounded corners and internal clipping, but its clipping applies to the map's own children only — the stack selector renders outside it (FR-PIN-17).

**FR-LAYOUT error handling (CR-09).**

| Condition | Behaviour |
|-----------|-----------|
| A localised label (Bahasa Melayu) is longer than its container | The label wraps or truncates inside its own box; the section gutter shall not change |
| The stall sheet is open when the viewport is rotated | The sheet re-measures, keeps 16 px gutters and remains within the viewport height |
| Browser zoom at 200% on a 390 px viewport (effective 195 px) | Vertical scrolling is preserved, horizontal scrolling stays absent, and the map card keeps its gutters |

#### 3.2.4 Stack Selector Containment and Scrolling (FR-PIN) — CR-10

These requirements extend v1.1 FR-PIN-02…08 and replace the "60 vh maximum height" clause of v1.1 FR-PIN-07.

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-PIN-17 | The stack selector shall be rendered in a layer that is **not** clipped by the map card's `overflow: hidden` — a portal into the page layer, or a sibling of the map card positioned in the same visual coordinate space. It shall never be truncated by the map's rounded border. | M | R13 |
| FR-PIN-18 | The selector's position shall be computed from measured available space: let `spaceBelow` be the distance from the activation point to the bottom of the map card, and `spaceAbove` the distance to its top. The selector shall open downward when `spaceBelow` is sufficient for the card's natural height and upward otherwise, and shall be horizontally clamped so it stays inside the map card's visible width. | M | R13 |
| FR-PIN-19 | The selector's list container shall carry a `max-height` equal to the measured available space minus its own header and padding, and `overflow-y: auto`; the card itself shall never exceed the map card's visible box. A three-stall selector inside a 340 px map shall therefore be fully scrollable and never clipped. | M | R13 |
| FR-PIN-20 | While the pointer or a touch is inside the selector, map drag shall be disabled (`map.dragging.disable()` on open, re-enabled on close) so that a scrolling gesture moves the list, not the map; the selector shall also respond to keyboard scrolling and shall scroll a row into view when focus moves to it. | M | R13 |
| FR-PIN-21 | The selector shall honour the safe-area insets and shall close on `Escape`, on the close control, on a tap outside it, on `moveend`/`zoomend` and on selecting a row — with the existing behaviour preserved for each (v1.1 FR-PIN-05/06). | S | R13 |

**FR-PIN processing rules (CR-10).**

1. Position is computed once at open time from the activation point plus the current map card rect; the selector is then anchored, not re-positioned on every frame, so it cannot chase the pointer.
2. `spaceBelow`/`spaceAbove` are measured against the map card's border box, not the viewport, because the map card is what the user perceives as the container.
3. The natural height of the card is measured before clamping (e.g. with a layout read on the rendered list), so a two-stall selector is never needlessly limited to the three-stall cap.
4. Scrolling the list shall not bubble to the page and shall not trigger the map's `moveend`, therefore the selector is not closed by scrolling.
5. The map card's `overflow: hidden` stays for tiles and markers; only the selector is hoisted out of it. Removing the map's own clipping is prohibited because it would allow tiles to bleed over the rounded corners (FR-LAYOUT-06).

**FR-PIN error handling (CR-10).**

| Condition | Behaviour |
|-----------|-----------|
| Available space is smaller than one row plus header | The selector opens to the larger side, shows one row and scrolls; it never collapses to zero height or renders off-card |
| Group members change while open (a stall expires) | The list re-renders with the surviving members; if only one remains, the selector closes and that stall's sheet opens (v1.1 FR-PIN-05 behaviour retained) |
| The viewport is resized while open | The selector closes; the next activation recomputes space |
| The map card scrolls out of view while open | The selector closes rather than remaining pinned to a stale coordinate |

#### 3.2.5 Publication Form: Pin Drop, Sample Photo, Prefill, Live Item Builder (FR-PUB) — CR-11

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-PUB-01 | The Live and Passive publish forms shall include an interactive mini-map (at least 180 px tall, same tile source) on which the seller can tap to place a pin and drag the pin to adjust it, replacing the landmark dropdown as the primary way to set `lat`/`lng`. | M | R13 |
| FR-PUB-02 | The mini-map shall expose a "Use My GPS" control that places the pin at the seller's current position, uses a 6 s timeout and reports failure non-blockingly (HWI-05, CMI-08). | M | R13 |
| FR-PUB-03 | On every pin placement the form shall compute and display the nearest UMS landmark from `UMS_LANDMARKS` as a read-only label (for example "Near FKI · 40 m"), and shall store that landmark's `id` in `landmarkId` so existing landmark-based behaviour keeps working. | M | R13 |
| FR-PUB-04 | "Specific Spot / Notes" shall remain available on both forms and shall be the field that carries human detail ("Near FKI staircase, blue table"); it shall not be replaced by the resolved landmark label. | M | R13 |
| FR-PUB-05 | A pin placed outside the UMS bounding box (2.1.9) shall be rejected before submission with an inline message; a form with no pin shall fall back to the currently selected landmark's coordinates and shall state that it did so. | M | R13 |
| FR-PUB-06 | The form shall offer a "Select Sample Photo" control that cycles a fixed client-side catalogue of at least six images, grouped by intent (food, drinks, secondhand/craft), and writes the chosen URL to `imageUrl`. No file picker, upload or storage shall be involved (CON-17). | M | R13 |
| FR-PUB-07 | The chosen sample photo shall be previewed as a thumbnail immediately in the form, with a visible clear/remove action and an accessible label naming the sample; a cleared photo shall fall back to the server default for the listing's mode. | M | R13 |
| FR-PUB-08 | The photo control shall never block submission: if the catalogue image fails to load, the form shall still publish with the server default and shall not surface a blocking error. | S | R13 |
| FR-PUB-09 | Both publish forms shall place a "Prefill Demo" control at their top, visually secondary to the primary submit action. | M | R13 |
| FR-PUB-10 | "Prefill Demo" shall populate the open form with a complete, mode-appropriate demo stall: title, category, description, pin coordinates inside Anjung Siswa (or another named campus landmark), resolved landmark label, spot notes, sample photo, operating hours/duration (Live) or meetup slot (Passive), and items with prices and stock. | M | R13 |
| FR-PUB-11 | Prefill shall be non-destructive and idempotent: it never publishes, never triggers a network write, and re-invoking it fills the same demo data (a second variant may be used, but repeated presses shall not produce partially merged state). | M | R13 |
| FR-PUB-12 | Prefilled data shall remain fully editable, and submitting a prefilled form shall publish through the same validation and the same endpoint as a manually entered stall — prefill is not a special publish path. | M | R13 |
| FR-PUB-13 | On the Live publish form, the single "Starting Item Price" input shall be replaced by an item builder that starts with one row and allows appending rows up to the existing 20-item cap. | M | R13 |
| FR-PUB-14 | Each item row shall collect item name (2–60 characters), price (greater than zero, two decimals) and initial stock (integer 0–999), validated with the same rules the server applies to `POST /api/listings/:id/items`. | M | R13 |
| FR-PUB-15 | The builder shall allow removing any row while at least one row remains; removing the last remaining row shall be prevented with an inline explanation rather than a silent failure. | S | R13 |
| FR-PUB-16 | The form shall display the computed price range of the current rows (for example "RM 5.50 – RM 6.00") using the same derivation as `deriveStallStatus()`, updating as prices change, and shall warn when two rows share a name. | M | R13 |
| FR-PUB-17 | Submitting the Live form shall send `items[]` in the single `POST /api/listings` request, so the published stall has all of its items at once; a validation failure shall abort the publish with nothing written. | M | R13 |
| FR-PUB-18 | The Passive publish form shall collect exactly one item (name, price, stock) with no builder controls, and shall send it as a single-element `items[]` so the Passive record still satisfies the field contract. | M | R13 |

**FR-PUB processing rules (CR-11) — form controls.**

1. The mini-map shall be created lazily when the form opens, destroyed on close, and shall not reuse the Discover map instance — two Leaflet instances must not share a container.
2. The pin marker on the mini-map shall be the same pill family as the Discover pin so the seller previews what buyers will see; the marker shall be draggable and shall snap to no grid.
3. Reverse-label resolution computes Haversine distance against `UMS_LANDMARKS` (the same formula already used server-side) and rounds to the nearest 10 m for display.
4. The sample-photo catalogue is a module-level constant (`{ id, label, tags, url }[]`), so both forms and the prefill share one source and the SRS's parity rule (Appendix B.1.7) can be tested against it.
5. `imageUrl` written by the picker must be a full `https` URL or a root-relative path (3.1.3 error contract).

**FR-PUB processing rules (CR-11) — prefill and item builder.**

1. Prefill payloads are defined in Appendix B.6 and are mode-specific; the Live variant must be publishable with a price range (at least two rows with different prices) so the range display can be demonstrated.
2. Prefill sets form state only. It must not call `api.createListing`, must not mark the stall as "demo" in the record, and must leave `sellerId` authoritative from the token.
3. The item builder is local state until submit; no partial items are written before the publish request, which is why the server receives the whole array in one call (FR-PUB-17).
4. Price range display uses `deriveStallStatus()` over the draft rows so the number shown at publish time equals the number Discover will show (Annex B.1.7, CON-19).
5. On the Passive form the single item's name defaults to the listing title when left blank, matching the v1.1 server behaviour for a listing published without `items` — but the client shall send the explicit array so the record is contract-compliant.

**FR-PUB error handling (CR-11).**

| Condition | Behaviour |
|-----------|-----------|
| No pin placed and no landmark chosen | Publish uses the default landmark coordinates and states the fallback in the success toast |
| Pin outside campus bounds | Inline error under the mini-map; submit disabled until corrected |
| A row's price is zero, negative or non-numeric | Inline row error; submit disabled; the server would also reject it with `400` |
| A row's stock exceeds 999 | Inline row error; the row keeps the typed value for correction |
| 21st row requested | `+ Add Another Item` is disabled with the cap explained |
| Photo catalogue fails to load | The control still sets the URL; the preview shows a neutral placeholder; publish proceeds (FR-PUB-08) |
| Prefill pressed while the seller has typed data | Prefill overwrites the form after an explicit confirmation is declined/accepted; it never merges partially |

#### 3.2.6 Passive Single-Item Flow (FR-ITEM) — CR-11 (e)

These requirements extend v1.1 FR-ITEM-01…10. FR-ITEM-01 (an `items[]` array on every stall) is unchanged; what changes is that a Passive listing carries exactly **one** element in this release, and the seller surface stops offering multi-item controls for it.

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-ITEM-11 | The Passive publish form shall produce a listing whose `items` array contains exactly one element; the server shall reject a Passive publish carrying more than one item with `400` ("A passive listing carries a single item."). | M | R13 |
| FR-ITEM-12 | In Seller Studio, a `PASSIVE` stall card shall not render the `STALL ITEMS (n/20)` header nor the `+ Add Item` control. It shall render the single item's name and price with `− / +` stock controls, an availability toggle and the existing status controls (Boost, Edit Stall, Delete). `LIVE` cards shall keep the current multi-item editor unchanged. | M | R13 |
| FR-ITEM-13 | Stock and availability changes made through the Passive card shall apply to that listing's single item through the existing item endpoints (`PATCH /api/listings/:id/items/:itemId/stock`, `PATCH /api/listings/:id/items/:itemId`), so `deriveStallStatus()` continues to compute `stockStatus` and `priceLabel` with no special-casing. | M | R13 |

**FR-ITEM processing rules (CR-11 e).**

1. "Passive" is a product definition, not a data constraint: the record still uses `items[]`, so nothing downstream (reservation, chat item context, Discover rendering) needs a Passive branch.
2. A legacy Passive listing that already carries two or more items (created before this release) shall keep rendering through the generic single-item view by showing the **first** item's stepper and a "Manage items" link that switches the card to the full editor; no data is destroyed.
3. Mode-specific rendering is decided by `listing.mode`, never by item count, so a Live stall with one item keeps its builder affordance.
4. The card's stock stepper is disabled while the stall is `Suspended` or `Removed`, matching existing LIVE behaviour.

#### 3.2.7 Seller Studio ↔ Discover Contract Parity and Immediate Sync (FR-SYNC) — CR-12

| ID | Requirement | Priority | Source |
|----|-------------|----------|--------|
| FR-SYNC-01 | The system shall define one canonical listing record (Appendix B.1.7) and shall ensure that seed data, publish, edit, location change, item mutation and both read paths (`GET /api/listings` discoverable set and `includeOwn` set) all return that record with identical field names, types and derived values. | M | R13 |
| FR-SYNC-02 | All listing reads and writes shall pass through a single `normalizeListing()` normaliser; no handler shall construct its own listing payload. | M | R13 |
| FR-SYNC-03 | `PUT /api/listings/:id` shall accept and persist the fields a seller can legitimately change, including `lat`, `lng`, `landmarkId` and `imageUrl`, in addition to the v1.1 whitelist; derived fields shall be ignored and `mode` shall be immutable. | M | R13 |
| FR-SYNC-04 | Every mutating listing endpoint shall return the enriched listing it produced, and the client shall apply that payload to local state immediately, then re-fetch the discoverable list — so the seller's own view updates within the same interaction and Discover updates without waiting for the 8 s poll. | M | R13 |
| FR-SYNC-05 | The Seller Studio data source shall be the seller's own listings only. The `sellerListings.length > 0 ? sellerListings : listings` fallback shall be removed, and an empty result shall render the existing empty state instead of the global feed. | M | R13 |
| FR-SYNC-06 | Seller Studio shall distinguish "visible to buyers" from "not visible" per stall, with a badge and a short reason, using the same discoverability predicate the server uses (`isDiscoverable`). | M | R13 |
| FR-SYNC-07 | Publish, edit, pin move, item add/edit/delete, stock change, boost, moderation change and delete shall each be reflected on Discover within **300 ms** of the mutation response (map pin position/label, feed card, photo, price range, items and badges), or within one refresh cycle where the change is publication-wide. | M | R13 |
| FR-SYNC-08 | Legacy and alias fields shall be accepted at the boundary and mapped by the normaliser: `photoUrl` → `imageUrl`; `isPeakBoost` (boolean) → `isBoosted`; client-supplied `stockStatus`/`price` shall never override derived values. Unknown extra fields shall be preserved but never relied upon. | S | R13 |
| FR-SYNC-09 | The seed dataset shall satisfy the same contract, so a reset dataset and a freshly published stall are indistinguishable in shape; a parity check (Appendix B.1.7 key set) shall pass for every listing in the store. | M | R13 |
| FR-SYNC-10 | Deleting a stall shall remove its pin and its feed card on Discover immediately, and shall clear any selection or open sheet that referenced it, with the existing "no longer available" toast (v1.1 behaviour retained). | M | R13 |

**FR-SYNC processing rules (CR-12).**

1. Normalisation runs on the way **out** only: stored records may keep legacy fields, and the normaliser fills defaults (`imageUrl`, `locationNotes`, `items`, `moderation`, `durationMinutes`, `expiresAt`) so a reader never sees `undefined`.
2. Derived values are computed **after** normalisation, in this order: `items` (via `getEffectiveItems`) → `stockStatus`/`price`/`priceLabel` (via `deriveStallStatus`) → `isBoosted` → `isStale` → `distanceMeters` → `isFollowed` → `pinStackSize` (client only). A normalised record with items therefore always implies a correct label.
3. Because Seller Studio needs stalls that Discover hides, the `includeOwn` branch is preserved but must return the same shape plus `moderation.state` and `status`, so the client can render FR-SYNC-06 without inferring anything.
4. The client reconciles by `id`: a mutation response replaces the matching element in `listings` and in `sellerListings`, then `fetchListings()` re-runs. No stale element may survive, and no duplicate timer may be created (CMI-06).
5. Cross-view parity is tested by comparing the key sets returned by `GET /api/listings` and by `GET /api/listings?sellerId=…&includeOwn=true` for the same record; differences must be limited to distance/follow fields, which depend on the caller.
6. A stall edited while a buyer holds it selected shall keep the selection: the sheet re-renders from the new record, and only deletion clears it (FR-SYNC-10).

**FR-SYNC error handling (CR-12).**

| Condition | Behaviour |
|-----------|-----------|
| Mutation succeeds but the follow-up re-fetch fails | The returned listing is still applied locally; one non-blocking toast states the feed may be stale, and the 8 s poll repairs it |
| `PUT` includes a field the owner may not change (`sellerId`, `id`, `createdAt`) | Field ignored, request succeeds, response shows the authoritative values |
| `PUT` attempts to change `mode` | `400` "Stall mode cannot be changed after publishing." (3.1.3) |
| A listing is deleted by moderation while open in Seller Studio | The card disappears on the next refresh and the selection clears with the existing toast |
| Seed record has a legacy shape (no `items`, no `moderation`) | The normaliser synthesises one item and an `Active` moderation block, so parity still holds (v1.1 FR-ITEM-10 retained) |

---

### 3.3 Performance Requirements

| ID | Requirement | Traces to |
|----|-------------|-----------|
| NFR-PERF-12 | Stack grouping and badge computation shall complete in **≤ 16 ms** for up to 100 visible pins at the current zoom, so it can run inside a render frame. | FR-PIN-10/16 |
| NFR-PERF-13 | A selection shall reach a settled frame within **700 ms** of the tap, and the pinned coordinate's container point shall not change by more than **2 px** during the 500 ms following the settle. | FR-MAP-08/11 |
| NFR-PERF-14 | After a mutation response, Discover shall reflect the change within **300 ms** (immediate path) and never later than one 8 s refresh cycle in the worst case. | FR-SYNC-04/07 |
| NFR-PERF-15 | "Prefill Demo", the sample-photo cycle and the mini-map pin placement shall each complete in **≤ 100 ms** with no network request except tile and image fetches. | FR-PUB-06/09 |
| NFR-PERF-16 | Opening the stack selector shall render within **100 ms** of activation and shall not trigger a map move. | FR-PIN-17/18 |

### 3.4 Design Constraints

Baseline CON-TECH-01…06 and v1.1 CON-TECH-07…13 remain in force. The technical titles of the new constraints stated in §2.4 are: **CON-TECH-14** single camera transaction, **CON-TECH-15** available-space overlay geometry, **CON-TECH-16** one layout contract, **CON-TECH-17** client-side imagery only, **CON-TECH-18** shared stack derivation, **CON-TECH-19** single listing normaliser, **CON-TECH-20** stack state derived and never stored.

### 3.5 Software System Attributes

**Reliability**

- **NFR-REL-07.** A publish request carrying an item-builder payload shall be atomic: either the listing and all of its items are written, or nothing is written. A partially created stall shall never be observable through `GET /api/listings`.
- **NFR-REL-08.** Prefill and photo selection shall be idempotent and side-effect free: repeating them never creates records, notifications or activity entries.
- **NFR-REL-09.** Local reconciliation after a mutation shall never create duplicate cards or pins; a record is identified by `id` in both Discover and Seller Studio.

**Security**

- **NFR-SEC-10.** The photo picker shall introduce no upload path, no file parsing and no new storage, so the attack surface of the publish endpoint is unchanged (CON-17). Pin coordinates shall be validated against the campus bounding box (2.1.9) before being stored.
- **NFR-SEC-11.** `GET /api/listings/:id` shall not disclose a stall the caller may not see: a non-discoverable listing is returned only to its owner or a moderator.

**Usability**

- **NFR-USA-06.** The mobile shell shall present no horizontal scrolling and no content flush to the right edge at 320–430 px, and every new control shall meet a 40 × 40 px minimum touch target (44 × 44 px for drag handles).
- **NFR-USA-07.** Every new label, badge, hint and error introduced by this release shall exist in both `en` and `ms`; a missing key shall fall back to English rather than render the raw key.
- **NFR-USA-08.** The stack badge shall be announced to assistive technology as "N more stalls at this location" via `aria-label`, in addition to its visual form.

**Maintainability**

- **NFR-MAINT-04.** Stack grouping, priority ordering and badge counting shall exist in exactly one shared function, consumed by the map and by the acceptance tests (CON-18).
- **NFR-MAINT-05.** Listing-shape knowledge shall exist in exactly one normaliser plus one field table (Appendix B.1.7); adding a field shall require touching those two places only (CON-19).

**Portability**

- **NFR-PORT-04.** No new runtime dependency shall be added; the release uses React 19, Leaflet 1.9.4, Tailwind 3.4 and lucide icons already present in `frontend/package.json`.
- **NFR-PORT-05.** Layout, stacking and selector behaviour shall be driven by CSS breakpoints and measured geometry, never by user-agent detection.

### 3.6 Other Requirements

- **DB-03.** No new collection or table shall be introduced. `pinStackSize`/`pinStackIndex` are derived (CON-20), and any store written by this release shall remain loadable by the v1.1 code path after normalisation.
- **OPS-03.** `POST /api/demo/reset` shall remain the deterministic recovery action and shall restore a dataset that satisfies the new contract; the demo checklist in Appendix E.7 shall be executable after a reset with no manual data entry.
- **LOC-03.** Bahasa Melayu parity is required for all new strings (NFR-USA-07); the resolved-location label ("Near FKI · 40 m") shall localise its separator and unit.
- **DOC-02.** The root `README.md` module list and `sourcedoc/srs/README.md` index shall be updated to name this release (`FR-LAYOUT`, `FR-PUB`, `FR-SYNC`) and to map CR-07…CR-12 to the implemented files.

---

## 4. Appendices

### Appendix A — Glossary

Terms defined in §1.3 are not repeated in full; this appendix lists the vocabulary a reviewer needs while reading the requirements and tests.

| Term | Short definition |
|------|------------------|
| **Stack group** | Set of listings whose pin container points lie within 5 px of each other at the current zoom. |
| **Primary pin** | The one marker drawn for a stack group; elected by Peak Boost → boost time → distance → recency → `id`. |
| **Stack badge** | The `+N` chip on the primary pin, `N = size − 1`; absent when `N = 0`. |
| **Layered shadow** | Two or three offset pill outlines behind the primary pin that signal depth. |
| **Camera transaction** | One selection's complete map movement; exactly one animated move. |
| **Settle / settled frame** | No map positional change for 250 ms after the animation ends. |
| **Visual-centre tolerance** | ±2 CSS px between the intended point and the pin's container point after settling. |
| **Clipping context** | The `overflow: hidden` map card that currently truncates the selector. |
| **Available-space cap** | A `max-height` derived from the map card's remaining space, not from `vh`. |
| **Container contract** | The shared width/padding rule set for navbar, main, toolbar, map, feed and sheet. |
| **Gutter** | 16 px horizontal inset on mobile viewports. |
| **Pin-drop picker** | The mini-map in the publish form where the seller places the pin by tap, drag or GPS. |
| **Sample photo** | A fixed catalogue image used in place of a real upload. |
| **Prefill Demo** | One control that fills the form with a complete demo stall without publishing. |
| **Item builder** | Repeatable Live-stall rows (name, price, initial stock) submitted in one publish request. |
| **Single-item Passive** | A Passive listing whose `items` array holds exactly one element. |
| **Field contract** | The normative record shape in Appendix B.1.7. |
| **Normaliser** | `normalizeListing()` — the only place that shapes a listing for output. |
| **Contract parity** | Seller Studio and Discover return identical field names, types and derived values. |
| **Alias** | A legacy or review-supplied field name mapped onto a canonical one (`photoUrl`, `isPeakBoost`). |
| **Visibility badge** | Seller Studio label stating whether buyers can currently see the stall, and why not. |

---

### Appendix B — Analysis Models

The models in B.2–B.6 are new to this release. B.1 continues the data-shape series begun in v1.1 (B.1.1–B.1.6 defined activity, item, chat, moderation and audit shapes); B.1.7 is the listing record that binds every surface, and B.1.8 lists the aliases accepted at the boundary.

#### B.1.7 Canonical listing record (normative)

Every listing returned by the API — from seed, publish, edit, item mutation, Discover read or `includeOwn` read — shall carry these fields.

| Field | Type | Written by | Notes |
|-------|------|-----------|-------|
| `id` | string `lst-<8hex>` | server | Immutable; seed uses `lst-1…n` |
| `sellerId` | string | server (token) | Never accepted from a client edit |
| `sellerName`, `sellerPhone`, `sellerWhatsapp`, `sellerHandle` | string | server (user snapshot) | Denormalised at publish time |
| `mode` | `"live"` \| `"passive"` | publish | Immutable after publish (3.1.3) |
| `category` | string (from `CATEGORIES`) | publish/edit | Case-insensitive filter match |
| `title` | string 3–80 | publish/edit | Trimmed |
| `description` | string 0–500 | publish/edit | May be empty |
| `lat`, `lng` | number | publish / edit / location change / pin drop | Validated against the campus bounding box (2.1.9) |
| `landmarkId` | string \| null | publish / edit / pin-drop resolution | From `UMS_LANDMARKS`; `null` when coordinates fall outside every landmark radius |
| `locationName` | string | publish/edit | Human label, e.g. "Near FKI" |
| `locationNotes` | string | publish/edit | "Near FKI staircase, blue table" |
| `operatingHours` | string | publish/edit | Display only |
| `durationMinutes` | number \| null | publish | Live only; clamped 30–720 |
| `expiresAt` | ISO string \| null | server | Live: `now + duration`; Passive: `now + 14 days` |
| `status` | `Active` \| `Reserved` \| `Expired` \| `Removed` | server | Lifecycle; moderation state is separate |
| `createdAt`, `lastUpdatedAt` | ISO string | server | `lastUpdatedAt` advances on every mutation |
| `boostedUntil` | ISO string \| null | boost endpoint | Source of truth for Peak Boost |
| `boostTier` | string \| null | boost endpoint | `"RM 1 Peak (1h)"` / `"RM 2 Peak (3h)"` |
| `imageUrl` | string (https or root-relative) | publish / edit / photo picker | Alias `photoUrl` accepted (B.1.8); server default by mode when empty |
| `followers` | string[] | follow endpoint | Buyer ids |
| `items[]` | `{ id, name, price, stock, isAvailable }[]` | publish / edit / item endpoints | 1–20 entries; Passive exactly 1; ids `itm-<8hex>` |
| `moderation` | `{ state, reason, suspendedUntil, flagged, flagClearedAt, updatedAt, updatedBy }` | server / moderation | `state` ∈ `Active`, `Hidden`, `Suspended`, `Muted`, `Removed` |
| `price` | number | **derived** | Minimum item price (`deriveStallStatus`) |
| `priceLabel` | string | **derived** | `RM 5.50` or `RM 5.50 – RM 6.00` |
| `stockStatus` | `Available` \| `Low Stock` \| `Sold Out` | **derived** | From item stock (`deriveStallStatus`) |
| `isBoosted` | boolean | **derived** | `boostedUntil > now`; alias `isPeakBoost` accepted |
| `isStale` | boolean | **derived** | Live + Active + older than 45 min + no recent flag clear |
| `isFollowed` | boolean | **derived** | Per caller |
| `distanceMeters` | number \| null | **derived** | Per caller coordinates |
| `pinStackSize` | number | **derived (client)** | Members in the pin's stack group at the current zoom |
| `pinStackIndex` | number | **derived (client)** | `0` for the primary pin |

**Parity rule.** For the same record, the key set from `GET /api/listings` and from `GET /api/listings?sellerId=…&includeOwn=true` shall be identical; only `distanceMeters`, `isFollowed` and the `pinStack*` overlay may legitimately vary, because they depend on the caller or on the current view.

#### B.1.8 Accepted aliases (boundary only)

| Incoming | Canonical | Handling |
|----------|-----------|----------|
| `photoUrl` | `imageUrl` | Mapped by the normaliser; the canonical name is returned |
| `isPeakBoost` | `isBoosted` | Accepted on write only when `boostedUntil` is also supplied; otherwise ignored (derived wins) |
| `stockStatus`, `price`, `priceLabel` | — | Ignored on write; recomputed and returned |
| `stallTitle`, `name` | `title` | Accepted on publish for convenience, then dropped |
| `note`, `notes` | `locationNotes` | Accepted on publish/edit |
| `items[].qty` | `items[].stock` | Accepted on publish, mapped before validation |

#### B.2 Pin stacking algorithm (FR-PIN-10…16)

```text
buildPinStackGroups(listings, toPoint, threshold = PIN_PROXIMITY_PX):
  points = [{ listing, p: toPoint([listing.lat, listing.lng]) } for listings with coordinates]

  sort points by comparePriority(a, b):            # deterministic, order-independent
      1. a.listing.isBoosted  != b.listing.isBoosted   -> boosted first
      2. remainingBoostMs(a)  != remainingBoostMs(b)   -> longer first
      3. a.listing.distanceMeters vs b.listing.distanceMeters (when both non-null)
      4. a.listing.lastUpdatedAt descending
      5. a.listing.id ascending

  groups = []
  for each point p in sorted order:
      host = first group whose primary point distance to p.p is <= threshold
      if host exists: host.members.push(p)
      else          : groups.push({ primary: p, members: [p] })

  for each group: group.size = group.members.length
  return groups                                   # primary = members[0] = elected pin
```

**Rules.** (1) The elected pin is `members[0]` because the sort already encodes priority. (2) Only the primary is drawn as a marker; all members remain in `members` for the selector. (3) The badge value is `group.size − 1`. (4) The click path calls the same function and takes `group.members`, so the selector list and the badge count cannot disagree (CON-18). (5) Complexity is O(n²) in the worst case; with the 100-pin budget (NFR-PERF-12) this stays inside one frame.

#### B.3 Camera transaction geometry (FR-MAP-08…11)

```text
onSelect(listing):
  map.invalidateSize()                              # FR-MAP-10
  size   = map.getSize()                             # measured AFTER scroll/layout
  zoom   = max(map.getZoom(), 17)
  centre = map.project([listing.lat, listing.lng], zoom)

  offsetPx = desktop   ? [ -200, 0 ]                 # 400 px panel on the right
           : sheetOpen ? [ 0, -round(size.y * 0.22) ]  # keep pin above 55vh sheet
           :             [ 0, 0 ]                    # no panel -> exact centre

  target = map.unproject(centre.add(offsetPx), zoom)
  map.flyTo(target, zoom, { duration: min(700, 600) })   # ONE transaction
```

Verification: after `moveend` + 250 ms, `map.latLngToContainerPoint([lat,lng])` shall equal `size/2 + offsetPx` within 2 px (NFR-PERF-13). With no panel open the expected value is exactly the viewport centre.

#### B.4 Mobile layout model (FR-LAYOUT-02…05)

```text
viewport 390 px, gutter 16 px
<---------------------------- 390 ---------------------------->
| 16 |                                                   | 16 |
|    |  navbar inner row (max-w-7xl, px-4)               |    |
|    |  filter toolbar card  (same wrapper)              |    |
|    |  map card            (same wrapper, h-[340px])     |    |
|    |  listing card        (same wrapper)               |    |
|    |  stall sheet content (same wrapper, px-4)         |    |
|    |  width available for content = 390 - 32 = 358 px  |    |
```

**Rules.** (1) One wrapper owns `w-full max-w-7xl mx-auto px-4`; children may not re-declare width or padding horizontally. (2) `html, body { overflow-x: hidden }` is a backstop only; acceptance measures `scrollWidth` with the rule disabled. (3) Filter pill row is `w-full` with `gap-1.5`; selects live in a `w-full sm:w-auto` group so a wrapped row does not leave a right-hand gap. (4) The map card keeps `overscroll` and clipping for its own children; the stack selector is portalled out (FR-PIN-17). (5) The bottom tab bar is `fixed inset-x-0 bottom-0` with `pb-[env(safe-area-inset-bottom)]`.

#### B.5 Publish-and-sync sequence (CR-11 → CR-12)

```text
Seller                         Client state                 Server
------                         ------------                 ------
tap "Prefill Demo"  ---------> form = demoPayload()          (no request)
tap "Select Sample Photo" ---> imageUrl = samples[i].url     (no request)
tap mini-map / drag pin -----> lat,lng = ...; landmark = nearest(...)
tap "Publish"       ---------> POST /api/listings {items[], lat, lng, imageUrl, ...}
                                                            normalizeListing()
                                                            validate (422/400 paths)
                                                            unshift + recordActivity + save
                               <--------- 201 { listing }   enrichListing()
apply mutation payload ------> replace in listings/sellerListings   [FR-SYNC-04]
trigger refreshAll() --------> GET /api/listings (Discover) + own listings
                               <--------- listings[]
map pin / card / price range / badge reflect the new stall   [FR-SYNC-07 ≤300 ms]
```

#### B.6 Prefill payloads (FR-PUB-10)

| Field | Live variant | Passive variant |
|-------|--------------|-----------------|
| `title` | "Pandan Kaya Waffle & Iced Milo Demo" | "Pre-loved Graphic Calculator (Demo)" |
| `category` | `Food Stall` | `Second-hand` |
| `description` | "Fresh waffles and iced Milo, ready for the lunch rush." | "Casio fx-570, lightly used, all keys working." |
| `lat`, `lng` | Anjung Siswa courtyard (`6.03722`, `116.11733`) | FKI foyer (`6.0338`, `116.1207`) |
| `landmarkId` | `anjung` | `fki` |
| `locationNotes` | "Blue table beside the ATM, under the walkway" | "Meet at the FKI lobby bench" |
| `imageUrl` | sample `food-01` | sample `secondhand-01` |
| `durationMinutes` | `180` | `null` |
| `items[]` | `[{name: "Pandan Kaya Waffle", price: 5.5, stock: 12}, {name: "Iced Milo", price: 6.0, stock: 8}]` | `[{name: "Casio fx-570 Calculator", price: 45.0, stock: 1}]` |
| Expected `priceLabel` | `RM 5.50 – RM 6.00` | `RM 45.00` |
| Expected `stockStatus` | `Available` | `Low Stock` |

---

### Appendix C — Requirements Traceability Matrix

#### C.1 Change request → requirement → component → test

| Requirement | CR | Priority | Implementation target | Test |
|-------------|----|----------|-----------------------|------|
| FR-PIN-10 | CR-07 | M | `buildPinStackGroups()` (shared) + pin layer render | TC-PIN-07 |
| FR-PIN-11 | CR-07 | M | `CampusMap.jsx` primary-only markers | TC-PIN-07 |
| FR-PIN-12 | CR-07 | M | pin HTML badge `+N` | TC-PIN-07 |
| FR-PIN-13 | CR-07 | S | layered pill outlines | TC-PIN-07 |
| FR-PIN-14 | CR-07 | M | comparator in shared helper | TC-PIN-08 |
| FR-PIN-15 | CR-07 | M | marker click → selector branch | TC-PIN-09 |
| FR-PIN-16 | CR-07 | M | render/refresh dependencies | TC-PIN-07, TC-SYNC-05 |
| FR-PIN-17 | CR-10 | M | selector portal/layer | TC-PIN-10 |
| FR-PIN-18 | CR-10 | M | available-space positioning | TC-PIN-11 |
| FR-PIN-19 | CR-10 | M | list `max-height` + `overflow-y` | TC-PIN-10, TC-PIN-11 |
| FR-PIN-20 | CR-10 | M | `map.dragging` toggle + keyboard scroll | TC-PIN-12, TC-PIN-13 |
| FR-PIN-21 | CR-10 | S | safe area + dismissal rules | TC-PIN-13 |
| FR-MAP-08 | CR-08 | M | single transaction in selection effect | TC-MAP-07 |
| FR-MAP-09 | CR-08 | M | precomputed target (`project`/`unproject`) | TC-MAP-06 |
| FR-MAP-10 | CR-08 | M | `invalidateSize()` call sites | TC-MAP-08 |
| FR-MAP-11 | CR-08 | M | `iconSize`/`iconAnchor` + selected scale | TC-MAP-06 |
| FR-MAP-12 | CR-08 | S | popup/tooltip options audit | TC-MAP-07 |
| FR-MAP-13 | CR-08 | M | scroll/camera coordination | TC-MAP-07 |
| FR-MAP-14 | CR-08 | S | interrupt handler | TC-MAP-09 |
| FR-LAYOUT-01 | CR-09 | M | `index.css`, `index.html`, layout wrapper | TC-LAYOUT-01 |
| FR-LAYOUT-02 | CR-09 | M | shared container wrapper | TC-LAYOUT-02 |
| FR-LAYOUT-03 | CR-09 | M | map card wrapper | TC-LAYOUT-02 |
| FR-LAYOUT-04 | CR-09 | M | `ListingDetailModal.jsx` padding | TC-LAYOUT-04 |
| FR-LAYOUT-05 | CR-09 | M | filter toolbar pill/select rows | TC-LAYOUT-03 |
| FR-LAYOUT-06 | CR-09 | M | pin extension clipping | TC-LAYOUT-01 |
| FR-LAYOUT-07 | CR-09 | S | tab bar safe area | TC-LAYOUT-05 |
| FR-LAYOUT-08 | CR-09 | C | spacing tokens | TC-LAYOUT-02 |
| FR-PUB-01 | CR-11 | M | new pin-drop mini-map component | TC-PUB-01 |
| FR-PUB-02 | CR-11 | M | `Use My GPS` + geolocation | TC-PUB-02 |
| FR-PUB-03 | CR-11 | M | nearest-landmark resolver | TC-PUB-01 |
| FR-PUB-04 | CR-11 | M | form field retention | TC-PUB-01 |
| FR-PUB-05 | CR-11 | M | bounds validation + fallback | TC-PUB-03 |
| FR-PUB-06 | CR-11 | M | sample-photo catalogue + cycle | TC-PUB-04 |
| FR-PUB-07 | CR-11 | M | preview thumbnail + clear | TC-PUB-04 |
| FR-PUB-08 | CR-11 | S | image error tolerance | TC-PUB-04 |
| FR-PUB-09 | CR-11 | M | `Prefill Demo` control | TC-PUB-05 |
| FR-PUB-10 | CR-11 | M | mode-specific payloads (B.6) | TC-PUB-05 |
| FR-PUB-11 | CR-11 | M | idempotent form-state fill | TC-PUB-06 |
| FR-PUB-12 | CR-11 | M | same publish path | TC-PUB-06 |
| FR-PUB-13 | CR-11 | M | item builder rows | TC-PUB-07 |
| FR-PUB-14 | CR-11 | M | row validation | TC-PUB-08 |
| FR-PUB-15 | CR-11 | S | last-row guard | TC-PUB-08 |
| FR-PUB-16 | CR-11 | M | live price range via shared derivation | TC-PUB-07 |
| FR-PUB-17 | CR-11 | M | `items[]` in `POST /api/listings` | TC-PUB-07, TC-SYNC-02 |
| FR-PUB-18 | CR-11 | M | single-element `items[]` | TC-PUB-09 |
| FR-ITEM-11 | CR-11 | M | server Passive guard | TC-PUB-09 |
| FR-ITEM-12 | CR-11 | M | `SellerDashboard.jsx` mode branch | TC-PUB-09 |
| FR-ITEM-13 | CR-11 | M | existing item endpoints | TC-SYNC-04 |
| FR-SYNC-01 | CR-12 | M | `normalizeListing()` + B.1.7 | TC-SYNC-01 |
| FR-SYNC-02 | CR-12 | M | single normaliser usage | TC-SYNC-01 |
| FR-SYNC-03 | CR-12 | M | `PUT /api/listings/:id` whitelist | TC-SYNC-03 |
| FR-SYNC-04 | CR-12 | M | mutation response application | TC-SYNC-02 |
| FR-SYNC-05 | CR-12 | M | `App.jsx` prop source | TC-SYNC-08 |
| FR-SYNC-06 | CR-12 | M | visibility badge | TC-SYNC-06 |
| FR-SYNC-07 | CR-12 | M | immediate re-fetch | TC-SYNC-02…05 |
| FR-SYNC-08 | CR-12 | S | alias mapping | TC-SYNC-07 |
| FR-SYNC-09 | CR-12 | M | `seed.js` parity | TC-SYNC-01 |
| FR-SYNC-10 | CR-12 | M | delete + selection clear | TC-SYNC-05 |

#### C.2 Non-functional traceability

| Requirement | Supports | Verified by |
|-------------|----------|-------------|
| NFR-PERF-12, NFR-PERF-16 | CR-07/CR-10 responsiveness | TC-PIN-07, TC-PIN-10 |
| NFR-PERF-13 | CR-08 settle accuracy | TC-MAP-06 |
| NFR-PERF-14 | CR-12 immediate sync | TC-SYNC-02 |
| NFR-PERF-15 | CR-11 prefill/photo responsiveness | TC-PUB-04, TC-PUB-05 |
| NFR-REL-07, NFR-REL-08, NFR-REL-09 | CR-11/CR-12 atomicity and determinism | TC-PUB-07, TC-PUB-06, TC-SYNC-02 |
| NFR-SEC-10, NFR-SEC-11 | CR-11/CR-12 minimal surface | TC-PUB-04, TC-SYNC-06 |
| NFR-USA-06, NFR-USA-08 | CR-09/CR-07 accessibility and fit | TC-LAYOUT-01, TC-PIN-07 |
| NFR-USA-07, LOC-03 | All new UI | TC-PUB-05, manual bilingual review |
| NFR-MAINT-04, NFR-MAINT-05, DOC-02 | All | Code review against CON-18/19 |
| NFR-PORT-04, NFR-PORT-05 | All | Dependency diff + breakpoint test |

---

### Appendix D — MoSCoW Prioritisation Summary

| Priority | Requirements |
|----------|--------------|
| **Must Have (M)** | Stack grouping, primary election, `+N` badge, deterministic priority order, stack-aware tap routing and group recomputation (FR-PIN-10, 11, 12, 14, 15, 16) · selector escaping the clipping context, available-space positioning, internal scroll and drag isolation (FR-PIN-17…20) · single camera transaction, precomputed target, `invalidateSize`, ±2 px centring and coordinated scroll (FR-MAP-08…11, 13) · no horizontal overflow, shared container contract, map gutters, sheet padding, filter-pill balance and pin-extension clipping (FR-LAYOUT-01…06) · pin-drop picker, GPS, resolved landmark, notes retention, bounds validation, sample photo, prefill, Live item builder, single-item Passive (FR-PUB-01…07, 09…14, 16…18, FR-ITEM-11…13) · canonical record, single normaliser, edit whitelist, immediate reconciliation, own-listings-only Studio, visibility badge, 300 ms sync, seed parity and delete propagation (FR-SYNC-01…07, 09, 10) |
| **Should Have (S)** | Layered stack shadow (FR-PIN-13) · safe-area and dismissal rules (FR-PIN-21) · `autoPan:false` guard and interrupt handling (FR-MAP-12, 14) · safe-area tab bar (FR-LAYOUT-07) · image-error tolerance and last-row guard (FR-PUB-08, 15) · alias mapping (FR-SYNC-08) |
| **Could Have (C)** | One vertical spacing token set (FR-LAYOUT-08) · a second prefill variant per mode · animated badge appearance · a "demo data" marker on prefilled records |
| **Won't Have this release (W)** | Real file upload or object storage; server-side clustering entities; persisted stack sizes; changing `mode` after publish; multi-item Passive listings; overflow workarounds that merely hide the defect; new runtime dependencies; WebSocket transport |

**D.1 Prioritisation rationale.**

1. **The stack indicator is Must because the map currently lies.** One visible pill standing for three stalls is a correctness defect in a location product, so grouping, election and the badge are Must; the depth ornament (layered shadow) is Should.
2. **Camera accuracy is Must and measured.** The requirement is expressed as a number (±2 px after settle) because "smooth" is unverifiable; the transaction shape (one move) is the mechanism, the tolerance is the contract.
3. **Layout is Must but not stylistic.** No-overflow and equal gutters are checkable; the extra vertical rhythm is Could because it does not affect the reported defect.
4. **Publication polish is Must where it unblocks the demo, Should where it is comfort.** Pin drop, sample photo, prefill and the item builder are the difference between a demo that works and one that does not; image-error tolerance and the last-row guard only smooth edge cases.
5. **Parity is the release's spine.** CR-12 is not "nice to have": without it every other fix can be undone by a record that Discover renders differently. It is therefore almost entirely Must, with alias tolerance left as Should because aliases only matter to legacy callers.
6. **Single-item Passive is a deliberate scope decision (A15).** The review asked to hide multi-item affordances on Passive cards; this release goes further and makes the Passive record single-item at the API, so the UI cannot drift from the data later.

---

### Appendix E — Acceptance Test Catalogue

Every test assumes a freshly reset demo dataset (`POST /api/demo/reset`) and the demo accounts from `GET /api/auth/demo-accounts`. Tests are written so a reviewer without build access can execute them through the UI; the bracketed requirement is the pass criterion.

**E.1 Pin stacking, priority and badge (CR-07)**

| ID | Requirement | Given / When / Then |
|----|-------------|---------------------|
| TC-PIN-07 | FR-PIN-10, 11, 12, 13, 16; NFR-PERF-12 | **Given** the seeded Anjung Siswa trio at zoom 16 · **When** the map renders · **Then** exactly one marker is drawn at that position, it shows a `+2` badge beside the price label with a layered shadow behind it, and grouping completes inside one frame (≤ 16 ms in the Performance panel) |
| TC-PIN-08 | FR-PIN-14 | **Given** the trio where only `lst-1` is boosted · **When** the pin is inspected · **Then** the primary pill shows `lst-1`'s price and `★`; **when** that boost is removed, the primary becomes the nearest stall, then the most recently updated, and the choice is identical across three refreshes |
| TC-PIN-09 | FR-PIN-15 | **Given** a stacked pin · **When** it is tapped · **Then** the selector lists all three stalls with the boosted one first; **given** a singleton pin, tapping opens the stall sheet directly and no badge is displayed |
| TC-PIN-10 | FR-PIN-17, 19; NFR-PERF-16 | **Given** a 390 px viewport with the 340 px map · **When** the stacked pin is tapped · **Then** the selector is fully visible (not clipped by the map's rounded border), opens within 100 ms, and all three rows are reachable by scrolling inside the card |
| TC-PIN-11 | FR-PIN-18, 19 | **Given** a stacked pin in the lower third of the map · **When** it is tapped · **Then** the selector opens upward, its height never exceeds the map card's visible box, and its bottom edge stays inside the card |
| TC-PIN-12 | FR-PIN-20 | **Given** the selector open on a touch device · **When** the list is swiped · **Then** the list scrolls, the map does not move and the selector stays open |
| TC-PIN-13 | FR-PIN-20, 21; NFR-USA-08 | **Given** keyboard-only use · **When** the selector is navigated with arrow keys and Tab · **Then** each row scrolls into view when focused, `Escape` and the close control close it, and the badge is announced as "2 more stalls at this location" |

**E.2 Camera settling (CR-08)**

| ID | Requirement | Given / When / Then |
|----|-------------|---------------------|
| TC-MAP-06 | FR-MAP-09, 11; NFR-PERF-13 | **Given** any listed stall · **When** its card is tapped · **Then** 250 ms after the animation ends the pin's container point equals the intended point (viewport centre with no panel, centre plus the documented offset with the sheet open) within ±2 px |
| TC-MAP-07 | FR-MAP-08, 12, 13 | **Given** the page scrolled to the bottom of the feed on a phone · **When** a card is tapped · **Then** the map scrolls into view and performs exactly one animated move — one `movestart`/`moveend` pair, and no `panBy` after `moveend` |
| TC-MAP-08 | FR-MAP-10 | **Given** the stall sheet opened, then closed, then a second listing selected · **When** each selection runs · **Then** `invalidateSize()` is invoked before the target is computed and the pin still lands within ±2 px |
| TC-MAP-09 | FR-MAP-14 | **Given** a selection animation in progress · **When** the reviewer drags the map · **Then** the animation stops, no corrective move follows and the selected stall's sheet stays open |

**E.3 Mobile layout alignment (CR-09)**

| ID | Requirement | Given / When / Then |
|----|-------------|---------------------|
| TC-LAYOUT-01 | FR-LAYOUT-01, 06; NFR-USA-06 | **Given** the overflow backstop is temporarily disabled in DevTools · **When** every tab is visited at 320, 360, 390, 414 and 430 px · **Then** `document.documentElement.scrollWidth === clientWidth` on each screen and with the sheet open, and no pin extension contributes width |
| TC-LAYOUT-02 | FR-LAYOUT-02, 03, 08 | **Given** a 390 px viewport · **When** the navbar, filter card, map card, first listing card and sheet are measured · **Then** each reports a 16 px left inset and a 16 px right inset (identical computed padding), and the map card is not flush to the right edge |
| TC-LAYOUT-03 | FR-LAYOUT-05 | **Given** a 320 px viewport where the mode pills wrap · **When** the filter toolbar renders · **Then** each row starts at the same left edge, gaps are equal, and no dead space appears on the right of the card |
| TC-LAYOUT-04 | FR-LAYOUT-04 | **Given** the stall sheet open on a phone · **When** its content and action rows are measured · **Then** the right padding equals the left (16 px) and no inner surface touches the viewport edge |
| TC-LAYOUT-05 | FR-LAYOUT-07 | **Given** a device with a bottom safe area · **When** the sheet is scrolled to its end · **Then** the last row is reachable above the tab bar and the tab bar does not overlap sheet content |

**E.4 Publication form (CR-11)**

| ID | Requirement | Given / When / Then |
|----|-------------|---------------------|
| TC-PUB-01 | FR-PUB-01, 03, 04 | **Given** the Live publish form · **When** the reviewer taps the mini-map · **Then** a pin appears at the tapped coordinate, the read-only label states the nearest landmark with a distance, `landmarkId` reflects that landmark, and the "Specific Spot / Notes" field still accepts "Near FKI staircase, blue table" |
| TC-PUB-02 | FR-PUB-02 | **Given** geolocation permission granted · **When** "Use My GPS" is pressed · **Then** the pin moves to the reported position within 6 s; **given** permission denied, the pin stays where it was and a non-blocking message explains the fallback |
| TC-PUB-03 | FR-PUB-05 | **Given** the pin dragged outside the campus bounding box · **When** the seller attempts to publish · **Then** an inline error forbids submission; **given** no pin at all, publishing uses the selected landmark and the success toast states the fallback |
| TC-PUB-04 | FR-PUB-06, 07, 08; NFR-PERF-15; NFR-SEC-10 | **Given** the publish form · **When** "Select Sample Photo" is pressed repeatedly · **Then** the catalogue cycles through at least six labelled samples, the thumbnail updates immediately (≤ 100 ms), clear removes the preview, no file dialog opens, and no upload request appears in the network panel |
| TC-PUB-05 | FR-PUB-09, 10; NFR-USA-07 | **Given** each publish mode · **When** "Prefill Demo" is pressed · **Then** the form is filled per Appendix B.6 (title, category, pin, notes, photo, items/prices), the Live variant previews `RM 5.50 – RM 6.00`, and every new label renders in both EN and MS |
| TC-PUB-06 | FR-PUB-11, 12; NFR-REL-08 | **Given** a prefilled form the reviewer then edits · **When** "Prefill Demo" is pressed again and the form is submitted · **Then** no publish occurred on prefill, the second prefill reproduces the same values, and submission publishes through the standard endpoint with the edited values |
| TC-PUB-07 | FR-PUB-13, 16, 17; NFR-REL-07 | **Given** the Live form · **When** two rows ("Pandan Kaya Waffle" RM 5.50 ×12, "Iced Milo" RM 6.00 ×8) are submitted · **Then** one `POST /api/listings` carries both items, the created stall shows `RM 5.50 – RM 6.00` on Discover, and a rejected row leaves no stall behind |
| TC-PUB-08 | FR-PUB-14, 15 | **Given** a row with price `0`, stock `1000`, or a 1-character name · **When** submit is attempted · **Then** the offending row is flagged inline, submission is blocked, and removing the last remaining row is prevented with an explanation |
| TC-PUB-09 | FR-PUB-18; FR-ITEM-11, 12 | **Given** the Passive form · **When** it is submitted and the new card inspected in Seller Studio · **Then** the record has exactly one item, the card shows no `STALL ITEMS (n/20)` header and no `+ Add Item`, only a stock stepper and availability toggle, and a second Passive item sent by API is rejected with `400` |

**E.5 Seller Studio ↔ Discover parity and sync (CR-12)**

| ID | Requirement | Given / When / Then |
|----|-------------|---------------------|
| TC-SYNC-01 | FR-SYNC-01, 02, 09 | **Given** a fresh reset · **When** the key set of every seeded listing is compared with the key set returned for a freshly published stall, and with the `includeOwn` read for the same record · **Then** the sets are identical apart from `distanceMeters`, `isFollowed` and `pinStack*`, and every record carries `imageUrl`, `priceLabel`, `stockStatus`, `isBoosted`, `items[]`, `moderation` and `expiresAt` |
| TC-SYNC-02 | FR-SYNC-04, 07; NFR-PERF-14 | **Given** a seller publishes a prefilled Live stall · **When** the reviewer immediately switches to Discover · **Then** the new pin (with its `+N` membership if co-located), feed card, photo and price range are present within 300 ms of the response, without waiting for the 8 s poll |
| TC-SYNC-03 | FR-SYNC-03, 07 | **Given** an existing stall · **When** the seller edits the title and moves it to another campus point in the same edit · **Then** both the title and the pin position change on Discover, and no `PATCH /location` round-trip is required |
| TC-SYNC-04 | FR-SYNC-07; FR-ITEM-13 | **Given** a Live stall with two items · **When** the seller adds an item and decrements another item's stock · **Then** Discover shows three item rows, the recomputed price range, the new `stockStatus`, and the pin label updates if the minimum price changed |
| TC-SYNC-05 | FR-SYNC-10; FR-PIN-16 | **Given** the stall is selected on the map · **When** the seller deletes it · **Then** the pin, the badge contribution and the feed card disappear immediately, the sheet closes and the "no longer available" toast appears |
| TC-SYNC-06 | FR-SYNC-06; NFR-SEC-11; UI-29 | **Given** a stall the moderator has hidden and another that expired · **When** the seller opens Seller Studio · **Then** both appear with `Hidden`/`Expired` badges, neither appears on Discover, and a request for the hidden stall's `GET /api/listings/:id` by another user returns `404` |
| TC-SYNC-07 | FR-SYNC-08 | **Given** a publish request that sends `photoUrl` and `isPeakBoost` instead of the canonical names · **When** it completes · **Then** the response contains `imageUrl` with the same value, `isBoosted` reflects `boostedUntil` only, and no duplicate alias field is stored |
| TC-SYNC-08 | FR-SYNC-05 | **Given** a seller account with zero listings · **When** Seller Studio is opened · **Then** the empty state is shown — never the global Discover feed — and creating one stall populates only that seller's cards |

**E.6 Regression guard**

The release changes the pin layer, the map camera, the page shell, the publish form and the read contract. The following must still pass after the update: baseline discovery, search, category filter and radius filter; per-item selection and reservation create/accept/decline/fulfil; chat open/send/poll and unread badges; moderation hide/restore/suspend/mute/clear-flag with audit entries; boost purchase and expiry; activity-log scoping; English/Bahasa Melayu toggle; `npm run build` completing without errors; `POST /api/demo/reset` restoring the documented dataset.

**E.7 Demo checklist (five minutes, one device, one projector)**

| Step | Action | Expected |
|------|--------|----------|
| 1 | Reset demo data, open Discover at 390 px width | No horizontal scroll; navbar, filter card, map and cards share equal gutters |
| 2 | Zoom to Anjung Siswa | One pin with `+2` and a layered shadow; primary shows the boosted stall |
| 3 | Tap the pin, scroll the selector | All three stalls visible and reachable; card is not clipped by the map border |
| 4 | Choose a row | Sheet opens; the map settles with the pin centred (or offset above the sheet) and does not drift afterwards |
| 5 | Seller Studio → "Check In & Go Live" → "Prefill Demo" | Complete stall appears: pin on the mini-map, resolved landmark, sample photo, two priced items |
| 6 | Publish, then switch to Discover | The new stall is on the map and in the feed with its photo, `RM 5.50 – RM 6.00` range and correct stock badge — within 300 ms |
| 7 | Edit the stall's title and pin, save | Discover reflects both changes immediately; Seller Studio shows a visibility badge matching Discover |
| 8 | Publish a Passive listing, open its Studio card | Exactly one item, stock stepper only, no `STALL ITEMS (n/20)` and no `+ Add Item` |

---

### Appendix F — Implementation Mapping, Migration Notes and Corrected Hints

#### F.1 Expected implementation map (prototype)

This table is guidance for the development team, not a design mandate: any implementation that satisfies §3 is acceptable. Paths follow the existing conventions of `frontend/src/components/` and the endpoint groups in `backend/server.js`.

| Area | File | Responsibility | Requirements |
|------|------|----------------|--------------|
| Stack derivation | `shared/stallUtils.js` | `buildPinStackGroups()`, priority comparator, badge count | FR-PIN-10, 14, 16; CON-18 |
| Pin rendering | `frontend/src/components/CampusMap.jsx` | Grouped markers, badge HTML, layered shadow, stack-aware click | FR-PIN-11…13, 15 |
| Camera | `frontend/src/components/CampusMap.jsx`, `frontend/src/App.jsx` | Single transaction, `invalidateSize`, coordinated scroll, interrupt | FR-MAP-08…14 |
| Selector | `frontend/src/components/PinOverflowMenu.jsx` (+ portal host) | Escape clipping, available-space cap, internal scroll, drag isolation | FR-PIN-17…21 |
| Page shell | `frontend/src/App.jsx`, `frontend/src/index.css`, `frontend/index.html` | Container contract, overflow backstop, filter-pill wrapping, safe area | FR-LAYOUT-01…08 |
| Stall sheet | `frontend/src/components/ListingDetailModal.jsx` | Symmetric 16 px padding, safe-area reachability | FR-LAYOUT-04, 07 |
| Pin-drop picker | new `frontend/src/components/PinDropMap.jsx` | Mini-map, draggable pill, GPS, nearest-landmark resolution | FR-PUB-01…05 |
| Photo picker | new `frontend/src/data/samplePhotos.js` + form control | Fixed catalogue, cycle, preview, clear | FR-PUB-06…08; CON-17 |
| Prefill | `frontend/src/components/SellerDashboard.jsx` | Mode-specific demo payloads, idempotent fill | FR-PUB-09…12 |
| Item builder | `frontend/src/components/SellerDashboard.jsx` | Repeatable rows, validation, live price range, single submit | FR-PUB-13…18 |
| Passive card | `frontend/src/components/SellerDashboard.jsx` | Mode-aware item section, single-item stepper, visibility badge | FR-ITEM-11…13, FR-SYNC-06 |
| Contract | `backend/server.js` (`normalizeListing`, `enrichListing`) | One output shape, alias mapping, derived order | FR-SYNC-01, 02, 08, 09 |
| Edit route | `backend/server.js` (`PUT /api/listings/:id`) | Extended whitelist, `mode` immutability, derived-field rejection | FR-SYNC-03 |
| Publish route | `backend/server.js` (`POST /api/listings`) | `items[]` + explicit coordinates, Passive single-item guard, atomic write | FR-PUB-17, 18; FR-ITEM-11; NFR-REL-07 |
| Reconciliation | `frontend/src/App.jsx`, `frontend/src/api.js` | Apply mutation response, single re-fetch, remove unsafe prop fallback | FR-SYNC-04, 05 |
| Strings | `frontend/src/i18n.js` | EN/MS entries for every new label | UI-31, NFR-USA-07 |

#### F.2 Migration checklist

1. **Reshape on read, not in storage.** Introduce `normalizeListing()` and route every listing response through it; do not rewrite existing store records. A legacy record (no `items`, no `imageUrl`, no `moderation`) must still normalise (FR-SYNC-02, FR-ITEM-10).
2. **Extend, never replace, the edit whitelist.** Add `lat`, `lng`, `landmarkId`, `imageUrl` to `PUT /api/listings/:id`; keep `mode`, `sellerId`, `id` and derived fields out of it (FR-SYNC-03).
3. **Grant the publish route the item array.** `POST /api/listings` already accepts `items[]`; the gap is client-side. Send the array from both forms and stop relying on the server's `price` + `stockStatus` synthesis (FR-PUB-17/18).
4. **One stack function, two call sites.** Compute groups once for rendering and reuse the same result on click; do not implement ordering twice (CON-18).
5. **Move the selector out of the map card.** Add a portal host at the app-shell level; keep the map's own clipping for tiles and markers (FR-PIN-17).
6. **Replace the camera sequence, do not patch it.** Remove the `moveend` → `panBy` step and the `scrollIntoView` race in the same change, or the drift will persist (FR-MAP-08/13).
7. **Apply the layout contract once.** Introduce one wrapper and delete per-section width/padding experiments; add the overflow backstop last and verify overflow with it disabled (FR-LAYOUT-01/02).
8. **Reset the demo.** After upgrading, run `POST /api/demo/reset` (or delete `backend/data/store.json`) so the seeded trio and the new fields are present.
9. **Copy first.** Add every new string to both dictionaries before merging (UI-31, NFR-USA-07).

#### F.3 Risks

| Risk / question | Impact | Mitigation recorded in this SRS |
|-----------------|--------|---------------------------------|
| Pill markers are 74 px wide but overlap is measured on 5 px anchors, so a "stack" may look like a single pill even when the badge says otherwise | Reviewer may expect grouping for visually overlapping-but-not-anchor-overlapping pins | Threshold stays `PIN_PROXIMITY_PX = 5` (A12); the badge is what communicates the stack, and widening the constant is a one-line change (v1.1 FR-PIN-09) |
| Folding the clearance offset into the target means the pin is *not* at the viewport centre when the sheet is open | A reviewer measuring "centre" literally could mark TC-MAP-06 as failed | FR-MAP-11 defines the intended point as centre **or** centre-plus-documented-offset; TC-MAP-06 states both cases, and Appendix B.3 gives the exact arithmetic |
| Moving the selector out of the map card creates a second positioning system | Text/scale mismatch between the selector and the map on zoom or scroll | Position is computed once per open, from the map card's rect (FR-PIN-18); resize/scroll closes it (FR-PIN-21) |
| `overflow-x: hidden` could mask a genuine overflow | Defect returns as soon as a longer BM label ships | Acceptance measures `scrollWidth` with the rule disabled (TC-LAYOUT-01); CON-TECH-16 forbids per-component width hacks |
| Sample photos depend on remote URLs | Demo fails offline or if an image is removed | FR-PUB-08 requires non-blocking behaviour; A14 records the local `/assets` swap without requirement change |
| Single-item Passive is a product restriction | A seller may want two passive items | A15 and Appendix D record the decision; the Live stall is the multi-item path, and the API rejects extra Passive items explicitly |
| Immediate re-fetch could double request volume | Serverless invocation cost | One coalesced re-fetch per mutation, no new timer (CMI-06, D11) |
| Legacy store written by v1.1 lacks `imageUrl`/`items` for some records | Blank photo or item list after upgrade | Normaliser fills defaults (FR-SYNC-02, F.2.1); `POST /api/demo/reset` restores the canonical seed |
| Alias mapping (`photoUrl`, `isPeakBoost`) could be mistaken for canonical fields | Future code may read the alias directly | B.1.8 declares aliases as boundary-only and FR-SYNC-08 forbids storing them |

#### F.4 Open questions for the reviewer

1. Should the stack badge be shown on a **singleton** pin as `+0`? This SRS says no (FR-PIN-12); if the reviewer prefers an always-on indicator, only the badge condition changes.
2. Should a Passive listing ever be allowed a second item? FR-ITEM-11 says no; the requirement is written so the rule can be relaxed to "≤ 3 items" without touching the Studio rendering rules.
3. Should the camera offset be user-visible as a setting (for example "keep pin above the sheet" on/off)? Deferred; the offset is currently derived from sheet state only.

---

### Appendix G — Revision History and Sign-off

| Version | Date | Author | Summary |
|---------|------|--------|---------|
| 1.0 | 12 Jul 2026 | Project Team | Baseline MVP specification (R1–R5). |
| 1.1 | 10 Dec 2026 | Project Team | Peer-review remediation CR-01…CR-06: activity log, moderation controls, itemised stalls, in-app chat, map focus, overlapping-pin selector. |
| 1.2 | 10 Dec 2026 | Project Team | Test-observation remediation CR-07…CR-12: pin stacking with Peak-Boost priority and `+N` badge (FR-PIN-10…16); single settling camera transaction with ±2 px centring (FR-MAP-08…14); unified mobile layout contract (FR-LAYOUT-01…08); unclipped, scrollable stack selector (FR-PIN-17…21); publication-form polish with pin drop, sample photo, prefill, Live item builder and single-item Passive flow (FR-PUB-01…18, FR-ITEM-11…13); Seller Studio ↔ Discover field contract and immediate sync (FR-SYNC-01…10). Adds UI-21…31, HWI-05…07, SWI-21…25, CMI-06…08, NFR-PERF-12…16, CON-14…CON-20 (CON-TECH-14…20), NFR-REL-07…09, NFR-SEC-10/11, NFR-USA-06…08, NFR-MAINT-04/05, NFR-PORT-04/05, DB-03, OPS-03, LOC-03, DOC-02, appendices A–F, and §1.6.7 recording the review hints verified against the as-built build. |

**Document sign-off.**

| Role | Name | Status |
|------|------|--------|
| Requirements owner | Project Team | Draft issued for review |
| Peer reviewer | Second review pass (R13) | Pending re-review against Appendix E |
| Course assessor | KT34302 | Pending |

---

*End of Software Requirements Specification — Vendor2U (V2U) Update Release v1.2.*
