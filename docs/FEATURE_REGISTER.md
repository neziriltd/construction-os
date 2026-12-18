# Construction-OS™ – Master Feature Register

This register is the permanent record of what is built, what is partial and what is still to do.
It follows the owner's Final Master Implementation Directive (December 2026) and the earlier
"Master Development Continuation & Missing Features Specification".

**Rules**
- ✅ **Live** – built, covered by an automated test, deployed and checked on both websites.
- 🟡 **Partial** – some of it works; the gap is written next to it.
- 🔜 **To do** – not built yet. It is a task with acceptance criteria in the backlog below.
- ⛔ **Blocked** – needs something only the owner can do (a key, an account, an approval).
- A button on screen is not a feature. Nothing is marked ✅ until it is tested and deployed.

**How releases go out** – every change runs the 12 regression checks locally (`tests/run.sh`), is pushed to
`staging`, GitHub Actions runs the same checks and only then publishes to `main`, which both
Cloudflare Pages sites build from. Each site is checked separately after every release.

Last updated: 18 December 2026 (commit after `f5d9918`).

---

## 1. Shared platform services

| Service | Status | Evidence / gap |
|---|---|---|
| Company accounts, logins, roles, permissions | ✅ | `_worker.js` `rank()`, `accWrite()`; tests `acc_api`, `web_roles` |
| One person in several companies with one login | 🔜 | Each company is its own site today. Task **P-01** |
| Project, record and field permissions | 🟡 | Project and role rules exist; sensitive-field rules partial. Task **P-02** |
| Universal search | ✅ | Search finds every registered view and record; `nav_test` |
| Workflow engine and approvals | ✅ | Server workflow engine; approvals screen; `core_test` |
| Notifications and e-mail alerts | ✅ | Notices; e-mail needs `RESEND_API_KEY` + `MAIL_FROM` (⛔ owner) |
| Sharing, secure links, QR codes | ✅ | Universal share menu, `/s/` links with expiry |
| Conversion (Word, Excel, PowerPoint, PDF) | ✅ | Drive conversions |
| Reporting and dashboards | ✅ | Insights, registers to Excel |
| Templates | ✅ | 670+ templates, document library |
| Audit history | ✅ | Server `audit()` on every admin action; record history on registers |
| AI with provider backup | 🟡 | Built; **AI key is switched off on both Cloudflare projects** (⛔ owner) |
| Third-party connections (Microsoft 365, Google, OneDrive) | 🟡 | Sign-in and OneDrive import built; need the owner's app codes (⛔) |
| Offline outbox (changes saved on the device first, then synced) | ✅ | IndexedDB `outbox`, sync status, `core_test` |
| Conflict handling on sync | 🟡 | Server detects version conflicts; side-by-side keep-both screen is task **O-02** |
| Knowledge base with sources | ✅ | C-OS Knowledge, 203+ references used by AI with citations |
| Performance monitoring | 🟡 | Sentry-lite errors; no timing dashboard yet. Task **U-02** |

## 2. C-OS UltraFast™ and Self-Healing™

| Item | Status | Gap / task |
|---|---|---|
| Network-first app shell, offline cache | ✅ | `sw.js` |
| Lazy-loaded libraries (PDF, 3D, Excel, ZIP) | ✅ | `loadLib()` loads only when used |
| Upload retries with back-off | ✅ | `cos-server.js` `upOne()` – 4 tries |
| Large uploads in parts, resume after drop | ✅ | 48 MB parts, `/api/blob/join`, up to 20 GB; `up_test` |
| Baseline timing measurements | 🔜 | Task **U-01** |
| Virtualised long lists | 🔜 | Task **U-03** |
| Health check endpoint and failed-job queue | 🔜 | Task **S-01** |

## 3. C-OS Drive™

| Item | Status | Gap / task |
|---|---|---|
| Company and project drives, folders, versions | ✅ | |
| Bulk upload, folder upload with sub-folders, drag and drop | ✅ | `up_test` |
| ZIP unpack into folders (nested) | ✅ | `up_test` |
| Very large files, resumable | ✅ | Needs R2 for best speed (⛔ owner: enable R2) |
| Select many, ZIP & share many, archive / restore | ✅ | Drive part 2 |
| Secure links, QR codes | ✅ | |
| Document Intelligence (classify, extract dates, refs) | ✅ | |
| OCR of scanned pages | 🟡 | Drawing reader reads text layers; scanned pages need OCR. Task **D-01** |
| Check-in / check-out and file locking | 🟡 | Locking exists on records; Drive check-out screen is task **D-02** |
| Legal hold and retention rules | 🔜 | Task **D-03** |
| Personal drive | 🔜 | Task **D-04** |

## 4. C-OS CAD™

| Item | Status | Gap / task |
|---|---|---|
| Line, polyline, circle, arc, rectangle, polygon, ellipse, text, dimensions, hatch, blocks, layers, snaps, units | ✅ | `cad2_test` |
| Move, copy, rotate, scale, mirror, offset, array, trim, extend, corner | ✅ | `cad2_test` |
| Spline, stretch, fillet with radius, chamfer, break, join, explode, align | ✅ | `cad3_test` – geometry checked, typed aliases, DXF arc, reopens identical |
| DXF import / export | ✅ | Hatch exported as lines |
| Plan to 3D (walls, slabs, chambers) | ✅ | `b3_test` |
| Layouts, plotting, sheets, xrefs, parametric, 3D solids | 🔜 | Tasks **C-02 … C-05** |
| DWG | ⛔ | Proprietary format; needs a licensed converter. Recorded, not claimed |

## 5. PDF & mark-up

| Item | Status | Gap / task |
|---|---|---|
| Mark-up tools (pen, highlight, shapes, cloud, callout, text, stamps, count, measures) | ✅ | |
| Delete any mark-up (eraser, Move-mode tap, delete all, undo) | ✅ | `dvdel_test` |
| Measurements: length, area, perimeter, radius, angle, volume, count | ✅ | |
| Revision compare, mark-ups list with status and replies | ✅ | |
| Slope, wall area, cut-outs, custom formulas | 🔜 | Task **M-01** |
| AI symbol recognition / repeated-object count | 🟡 | Count by text works; image symbol detection is task **M-02** |

## 6. BIM, civil and plant

| Item | Status | Gap / task |
|---|---|---|
| IFC, GLB, OBJ, STL viewer; display modes; standard views; tree; sections; explode; measure; notes; walk-through | ✅ | `b3_test` |
| Export STL / OBJ / GLB | ✅ | |
| Plant in 3D with slew and reach rings, logistics planner | ✅ | |
| Ground models for machine control (LandXML / 3D DXF) | ✅ | Take-off block |
| View cube | 🔜 | Task **B-01** |
| Clash detection between models, BCF, COBie, 4D/5D | 🔜 | Tasks **B-02 … B-05** |

## 7. Take-off and procurement

| Item | Status | Gap / task |
|---|---|---|
| Measured and AI take-off with rates, BoQ to Excel | ✅ | |
| Purchase orders, deliveries, goods received | 🟡 | Exist as registers / procurement screens |
| Take-off → requisition → approval → PO link | 🔜 | Task **T-01** (never auto-purchases) |
| Inventory | 🔜 | Task **T-02** |

## 8. C-OS Docs Review™ and Handover AI™

| Item | Status | Gap / task |
|---|---|---|
| Drop files / folders / ZIPs of any type; packs per folder | ✅ | `dr_test` |
| Instant contents check, scanned pages, duplicates, expired dates | ✅ | `dr_test` |
| AI review per pack, status, observations with evidence and two-party actions | ✅ | Needs AI key on the websites (⛔ owner) |
| Common observations and designer points | ✅ | |
| Word, Excel, PDF exports | ✅ | |
| Register with the 14-step status engine; "Approved" only by a manager | ✅ | |
| Response letter approved by a manager before issue | ✅ | |
| Required-documents register per work package and side-by-side comparison | 🔜 | Task **H-01** (next after CAD) |
| Contractor upload link straight into a review | 🔜 | Task **H-02** (uses the existing outside-link portal) |
| Handover sheets for any job | ✅ | 17 sheets |

## 9. HSEQ, knowledge, marketplace and business modules

| Module | Status |
|---|---|
| HSEQ (RAMS builder 93+ activities, COSHH, permits, inspections, audits, toolbox talks, incidents) | ✅ |
| QA/QC (inspections, ITPs, snagging, NCRs) | ✅ |
| Workforce (timesheets, leave, training, clock-in, lone worker) | ✅ |
| Commercial, Planning, Procurement & Marketplace, Facilities & Assets, CRM | 🟡 – see README |
| Sales, lettings, stage gates, funders | 🟡 – registers only |
| Marketplace payments, shipping, multi-currency checkout | 🔜 – Task **K-01**; card payments for plans are live via Stripe (needs keys) |

---

## Backlog (in order)

| Task | What | Acceptance criteria |
|---|---|---|
| **H-01** | Required-documents register and side-by-side handover comparison | Define required list per package (sector packs + own); match received reviews; registers for accepted, rejected, missing, actions; Excel/Word/PDF; test with a seeded missing file |
| **H-02** | Contractor submission link into Docs Review | Outside company uploads without login; files land on the review; resubmission compared to previous revision; test |
| **B-01** | BIM view cube | Clicking a face / edge / corner sets the view; stays in sync while orbiting; test |
| **O-02** | Conflict screen | Two offline edits of the same record keep both versions and let the user choose; nothing overwritten silently; test |
| **D-01** | OCR for scanned PDFs / photos | Scanned page becomes searchable text; Docs Review reads it; test with a scanned page |
| **D-02** | Drive check-out / check-in | A checked-out file can't be overwritten by others; check-in adds a version; test |
| **D-03** | Retention and legal hold | Files on hold can't be deleted; retention rules shown; test |
| **T-01** | Take-off to requisition, approval, PO | Requisition needs approval before a PO is created; test |
| **M-01** | Slope, wall area, cut-outs, custom formulas | Values match hand calculation on a test drawing |
| **U-01** | Speed baseline | Start-up time and key screens measured and recorded in this file |
| **S-01** | Health endpoint and failed-job queue | `/api/health` reports DB, storage, AI; failed jobs listed and retryable |
| **P-01** | One login for several companies | Switch company without signing out; data stays separate; test of tenant isolation |

## Owner actions (⛔)
1. Switch the AI key back on for both Cloudflare Pages projects.
2. Enable R2 and bind `DRIVE` and `BACKUP` buckets (faster large files, off-site backups).
3. Add `RESEND_API_KEY` and `MAIL_FROM` for e-mail.
4. Add Microsoft / Google app codes for sign-in and OneDrive.
