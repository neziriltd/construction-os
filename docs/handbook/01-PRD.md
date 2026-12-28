# 1. Product requirements (PRD)

## Problem
Construction teams run sites from a dozen disconnected tools – spreadsheets, paper forms, PDF markups, CAD, email. Records get lost, nothing links, and managers re-type the same facts. Small and mid-size contractors cannot afford enterprise suites.

## Product
**Construction-OS™** – one cloud operating system for the built environment: HSEQ, QA/QC, permits, documents, commercial, planning, engineering (CAD, PDF, calculations, BIM) and AI, on any device, online or offline.

## Users
| User | Needs |
|---|---|
| Site manager / supervisor | Daily diary, permits, inspections, snags, RAMS, briefings – fast on a phone, with no signal |
| Project / construction manager | Progress, approvals, lookaheads, reports, sign-off evidence |
| Engineers and designers | CAD, PDF take-off, calculations, models, clash detection, schedules |
| Commercial / QS | Quantities, valuations, variations, invoices |
| HSEQ lead | Templates, audits, incidents, training, permits, legal registers |
| Owner / administrator | Plans, logins, licences, approvals, retention, updates |

## Requirements that never bend
1. **Security first** – priorities in [`CLAUDE.md`](../../CLAUDE.md).
2. **Every object is linked** – no record stands alone; everything is searchable, reportable and readable by AI.
3. **Customer-neutral** – no customer, company or person is hard-coded.
4. **Original content** – third-party products are benchmarks only.
5. **Honest status** – nothing is called built until it is tested.
6. **Mobile first and offline.**

## What “done” means for a feature
It is registered in the menus, search and help; it uses the shared services; it has a test in `tests/ci_tests.txt`; every check is green on staging; it is live on both sites; the register says ✅.

## Scope and progress
- Products and their status: [`README.md`](../../README.md) and [`docs/FEATURE_REGISTER.md`](../FEATURE_REGISTER.md).
- Engineering capabilities (CAD, PDF, Architecture, Structural, Civil, MEP, BIM, AI): [`docs/ENGINEERING.md`](../ENGINEERING.md).
- Order of work: [`docs/15-roadmap.md`](../15-roadmap.md).
