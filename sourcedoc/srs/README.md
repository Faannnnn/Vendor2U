# Vendor2U — SRS Folder

This folder contains the formal **Software Requirements Specification (SRS)** for **Vendor2U (V2U)**, a location-based campus marketplace for university students, piloted at Universiti Malaysia Sabah (UMS).

## Contents

| File | Purpose |
|------|---------|
| [`Vendor2U_SRS.md`](./Vendor2U_SRS.md) | The complete IEEE 830 / IEEE 29148-structured SRS (all sections + appendices inline). Single source of truth. |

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

## Requirement ID conventions

- `FR-<MODULE>-NN` — functional requirements (modules: AUTH, LIVE, PASS, DISC, STOCK, COMM, PRE, BOOST, MOD, NOTIF)
- `NFR-<ATTR>-NN` — non-functional requirements (PERF, REL, AVAIL, SEC, MAINT, PORT, SCALE)
- `CON-*` / `CON-TECH-*` — constraints
- Priority: **M** (Must), **S** (Should), **C** (Could), **W** (Won't) per MoSCoW

## Rendering notes

- Mermaid state diagrams require a Mermaid-capable viewer (e.g., VS Code Markdown Preview with a Mermaid extension, GitHub). A plain-text fallback description is included.

**Document version:** 1.0 · **Status:** Draft for Review · **Standard:** IEEE 830 / IEEE 29148
