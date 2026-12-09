# Vendor2U — SRS Folder

This folder contains the formal **Software Requirements Specification (SRS)** for **Vendor2U (V2U)**, a location-based campus marketplace for university students, piloted at Universiti Malaysia Sabah (UMS).

## Contents

| File | Purpose |
|------|---------|
| [`Vendor2U_SRS.md`](./Vendor2U_SRS.md) | The complete IEEE 830 / IEEE 29148-structured SRS (all sections + appendices inline). Baseline **v1.0** — single source of truth for the MVP as first specified. |
| [`Vendor2U_SRS_Update_v1.1.md`](./Vendor2U_SRS_Update_v1.1.md) | **Update Release v1.1** — the complete specification for the six peer-review remediation items (CR-01 … CR-06): activity log and seller seed data, expanded moderation controls and role visibility, itemised stalls, in-app chat, listing-to-map focus, and the 5 px overlapping-pin selector. Amends v1.0; no v1.0 requirement is withdrawn. |

**Reading order for reviewers:** open the v1.1 update document first (§1.6 lists each review finding with the code evidence that motivated it, and Appendix E gives the acceptance tests), then consult v1.0 for the baseline requirements the update builds on.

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

## Requirement ID conventions

- `FR-<MODULE>-NN` — functional requirements (modules: AUTH, LIVE, PASS, DISC, STOCK, COMM, PRE, BOOST, MOD, NOTIF)
- **v1.1 update modules:** `FR-ACT` (activity log & audit), `FR-ITEM` (itemised stalls), `FR-CHAT` (in-app chat), `FR-MAP` (listing-to-map focus & docked stall menu), `FR-PIN` (overlapping-pin selector), `FR-SEED` (demonstration data). Moderation continues the existing series at `FR-MOD-04`.
- `NFR-<ATTR>-NN` — non-functional requirements (PERF, REL, AVAIL, SEC, USA, MAINT, PORT, SCALE)
- `CON-*` / `CON-TECH-*` — constraints
- `TC-<AREA>-NN` — acceptance test cases (v1.1 Appendix E)
- `CR-NN` — change requests from the peer review (v1.1 §1.6)
- Priority: **M** (Must), **S** (Should), **C** (Could), **W** (Won't) per MoSCoW

## Rendering notes

- Mermaid state diagrams require a Mermaid-capable viewer (e.g., VS Code Markdown Preview with a Mermaid extension, GitHub). A plain-text fallback description is included.

**Document versions:** update release **1.1** (10 Dec 2026) · baseline **1.0** (12 Jul 2026) · **Status:** Draft for Review · **Standard:** IEEE 830 / IEEE 29148
