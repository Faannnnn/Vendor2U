# Vendor2U — SRS Folder

This folder contains the formal **Software Requirements Specification (SRS)** for **Vendor2U (V2U)**, a location-based campus marketplace for university students, piloted at Universiti Malaysia Sabah (UMS).

## Contents

| File | Purpose |
|------|---------|
| [`Vendor2U_SRS.md`](./Vendor2U_SRS.md) | The complete IEEE 830 / IEEE 29148-structured SRS (all sections + appendices inline). Baseline **v1.0** — single source of truth for the MVP as first specified. |
| [`Vendor2U_SRS_Update_v1.1.md`](./Vendor2U_SRS_Update_v1.1.md) | **Update Release v1.1** — the complete specification for the six peer-review remediation items (CR-01 … CR-06): activity log and seller seed data, expanded moderation controls and role visibility, itemised stalls, in-app chat, listing-to-map focus, and the 5 px overlapping-pin selector. Amends v1.0; no v1.0 requirement is withdrawn. |
| [`Vendor2U_SRS_Update_v1.2.md`](./Vendor2U_SRS_Update_v1.2.md) | **Update Release v1.2** — the complete specification for the six test-observation items (CR-07 … CR-12): stacked pins with Peak-Boost priority and a `+N` badge, a single settling camera transaction, unified mobile gutters, an unclipped scrollable stack selector, publication-form polish (pin drop, sample photo, prefill, Live item builder, single-item Passive) and Seller Studio ↔ Discover field parity with immediate sync. Amends v1.0 and v1.1; no earlier requirement is withdrawn. |

**Reading order for reviewers:** open the **v1.2** update document first (§1.6 lists each review finding with the code evidence that motivated it, §1.6.7 records which review hints the as-built code contradicted, and Appendix E gives the acceptance tests a reviewer can run through the UI), then v1.1 for the previous remediation round, then v1.0 for the baseline requirements the updates build on.

## How this SRS was derived

The SRS consolidates the four source documents in the parent `sourcedoc` folder, giving priority to the **newest validated information**:

| Source | Role |
|--------|------|
| `Vendor2U - KT34302 MVP DESIGN AND DEVELOPMENT.docx` | **Newest** — problem statement, target users, MoSCoW prioritisation (Task 1 validation). |
| `Vendor2u (1).txt` | Pivot summary (PetakTen → Vendor2U), business model, problems/solutions, competitors, SDGs. |
| `Project Concept Document (1).odt` | Vendor2U concept — Live/Passive modes, classification, security/trust, technical considerations. |
| `Project Concept Document (3).docx` | Earlier concept (working name PopSpot); superseded but retains supporting detail. |

**Naming is standardised to Vendor2U** throughout; historical names (PopSpot, PetakTen) appear only in the glossary/revision history.

## SRS structure at a glance

1. **Introduction** — purpose, scope, definitions, references, overview
2. **Overall Description** — product perspective, functions, user characteristics, constraints, assumptions
3. **Specific Requirements** — external interfaces; functional requirements (`FR-*` by module, each with MoSCoW priority + source); performance (`NFR-PERF-*`); design constraints (`CON-TECH-*`); system attributes (`NFR-REL/AVAIL/SEC/MAINT/PORT/SCALE`); other requirements
4. **Appendices** — A. Glossary · B. Analysis Models (use cases + listing state diagrams) · C. Requirements Traceability Matrix · D. MoSCoW Summary + reconciliation · E. Revision History

**v1.1 update release** follows the same structure, scoped to the six change requests: §1.6 is a CR → evidence → requirement register; §3.2 adds the modules `FR-ACT`, `FR-MOD-04…13`, `FR-ITEM`, `FR-CHAT`, `FR-MAP`, `FR-PIN` and `FR-SEED`; Appendix B adds the new data shapes, state models, interaction sequences and layout models; Appendix C traces CR → FR → component → test; Appendix E is the acceptance-test catalogue a reviewer can execute through the UI.

**v1.2 update release** follows the same structure, scoped to the six test-observation items: §1.6 is again a CR → evidence → requirement register, and **§1.6.7** records each "recommended implementation" hint checked against the built code (including one that did not apply: Leaflet tooltips have no `autoPan`); §3.2 continues `FR-PIN` (stacking + selector), `FR-MAP` (camera) and `FR-ITEM` (passive single item) and opens `FR-LAYOUT`, `FR-PUB` and `FR-SYNC`; Appendix B.1.7 is the canonical listing record that Seller Studio and Discover must both satisfy; Appendix B.2–B.6 give the stack algorithm, camera geometry, mobile gutter model, publish/sync sequence and prefill payloads; Appendix E ends with a five-minute demo checklist.

## Requirement ID conventions

- `FR-<MODULE>-NN` — functional requirements (modules: AUTH, LIVE, PASS, DISC, STOCK, COMM, PRE, BOOST, MOD, NOTIF)
- **v1.1 update modules:** `FR-ACT` (activity log & audit), `FR-ITEM` (itemised stalls), `FR-CHAT` (in-app chat), `FR-MAP` (listing-to-map focus & docked stall menu), `FR-PIN` (overlapping-pin selector), `FR-SEED` (demonstration data). Moderation continues the existing series at `FR-MOD-04`.
- **v1.2 update modules:** `FR-LAYOUT` (mobile gutter/overflow contract), `FR-PUB` (publication form: pin drop, sample photo, prefill, item builder), `FR-SYNC` (Seller Studio ↔ Discover field contract and immediate sync). `FR-PIN` continues at `FR-PIN-10` (stacking) and `FR-PIN-17` (selector containment); `FR-MAP` continues at `FR-MAP-08`; `FR-ITEM` continues at `FR-ITEM-11` (passive single item).
- `NFR-<ATTR>-NN` — non-functional requirements (PERF, REL, AVAIL, SEC, USA, MAINT, PORT, SCALE)
- `CON-*` / `CON-TECH-*` — constraints
- `TC-<AREA>-NN` — acceptance test cases (v1.1 and v1.2 Appendix E; v1.2 continues the `TC-PIN` and `TC-MAP` series and adds `TC-LAYOUT`, `TC-PUB`, `TC-SYNC`)
- `CR-NN` — change requests from the peer review (v1.1 §1.6 = CR-01…CR-06; v1.2 §1.6 = CR-07…CR-12)
- Priority: **M** (Must), **S** (Should), **C** (Could), **W** (Won't) per MoSCoW

## Rendering notes

- Mermaid state diagrams require a Mermaid-capable viewer (e.g., VS Code Markdown Preview with a Mermaid extension, GitHub). A plain-text fallback description is included.

**Document versions:** update release **1.2** (10 Dec 2026) · update release **1.1** (10 Dec 2026) · baseline **1.0** (12 Jul 2026) · **Status:** Draft for Review · **Standard:** IEEE 830 / IEEE 29148
