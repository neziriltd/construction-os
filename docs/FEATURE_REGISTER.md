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

**How releases go out** – every change runs a secret scan and 23 automated checks (12 regression + 11 feature tests) locally (`tests/run.sh`), is pushed to
`staging`, GitHub Actions runs the same checks and only then publishes to `main`, which both
Cloudflare Pages sites build from. Each site is checked separately after every release.

Last updated: 19 December 2026. Security: `tests/secrets.sh` scans every commit for keys and tokens (no findings); Semgrep and HawkScan need the owner to sign in / add a key (⛔).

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
| Conflict handling on sync | ✅ | Each change carries the version it was edited from (kept in the offline outbox); the server refuses to overwrite a newer version; “Sync conflicts” compares side by side: keep mine, keep theirs, keep both; `cf_test` |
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
| OCR of scanned pages and photos | ✅ | Read on the device (Tesseract, English), offline once loaded; Drive “Read text (OCR)”, text index after upload, search inside files; Docs Review reads scanned pages before the AI review; `ocr_test` |
| Check-in / check-out and file locking | ✅ | Check out, check in with a new version, release; admin release; enforced by the server; `lk_test` |
| Legal hold and retention rules | ✅ | Legal hold per file or whole folder, keep-until dates, hold log; only managers change them; no deletion or version removal; enforced by the server; `lk_test` |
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
| PDF Tools hub: merge, split, extract, remove, organise, rotate, page numbers, watermark, crop, add text, sign, redact (real removal), fill forms, compare, PDF→Excel / PowerPoint / Markdown, scan to PDF, repair, AI summary, AI translate | ✅ | On the device, save to Drive; `pt_test` |
| PDF password protect / unlock, PDF/A archive | 🔜 | Task **K-02** (needs an encryption library check) |

## 6. BIM, civil and plant

| Item | Status | Gap / task |
|---|---|---|
| IFC, GLB, OBJ, STL viewer; display modes; standard views; tree; sections; explode; measure; notes; walk-through | ✅ | `b3_test` |
| Export STL / OBJ / GLB | ✅ | |
| Plant in 3D with slew and reach rings, logistics planner | ✅ | |
| Ground models for machine control (LandXML / 3D DXF) | ✅ | Take-off block |
| View cube | ✅ | Faces, 12 edges, 8 corners and ⌂ fit; turns with the model while orbiting; `vc_test` |
| Clash detection between models, BCF, COBie, 4D/5D | 🔜 | Tasks **B-02 … B-05** |

## 7. Take-off and procurement

| Item | Status | Gap / task |
|---|---|---|
| Measured and AI take-off with rates, BoQ to Excel | ✅ | |
| Purchase orders, deliveries, goods received | ✅ | Goods received in parts, delivery records, PO closes when complete; `tp_test` |
| Take-off → requisition → approval → PO link | ✅ | Waste allowance, drawing-by-drawing trace, manager approval and PO approval enforced by the server, cost committed on approval and actual on delivery; never auto-purchases; `tp_test` |
| Inventory | 🟡 | Stock is updated from goods received; issuing stock to work areas is task **T-02** |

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
| Required-documents register per work package and side-by-side comparison | ✅ | Handover AI: 10 ready lists or your own; Required / Received / Status / Missing / Action / Due / Reviewer; registers to Excel, Word, PDF; raise actions; `ho_test` |
| Contractor upload link straight into a review | ✅ | Outside link on the review → status Resubmitted → new AI review checks each earlier observation; earlier review kept; `ho_test` |
| Handover sheets for any job | ✅ | 17 sheets |

## 9. HSEQ, knowledge, marketplace and business modules

| Module | Status |
|---|---|
| HSEQ (RAMS builder 93+ activities, COSHH, permits, inspections, audits, toolbox talks, incidents) | ✅ |
| QA/QC (inspections, ITPs, snagging, NCRs) | ✅ |
| Workforce (timesheets, leave, training, clock-in, lone worker) | ✅ |
| Commercial, Planning, Procurement & Marketplace, Facilities & Assets, CRM | 🟡 – see README |
| Sales, lettings, stage gates, funders | 🟡 – registers only |
| C-OS Billing & Subscriptions (plans, checkout, renewals, upgrade/downgrade with proration, cancel/resume, invoices with VAT, CSV statements, failed-payment recovery, 3-D Secure, refunds, chargebacks, fraud warnings, revenue per currency) | ✅ – tested with 52 checks against a Stripe stand-in (`tests/bill_test.js`); goes live when the owner adds Stripe keys. See `docs/AUDIT.md` |
| Apple Pay, Google Pay, Bacs/SEPA/ACH Direct Debit, PayPal, Klarna | 🟡 – offered by Stripe's hosted page once switched on in Stripe; not testable without the owner's Stripe account |
| Duplicate audit (files, views, menus, registers, routes, tables, subscriptions, payment events) | ✅ – `tests/dupes.js` + `tests/dupes_ui.js` in CI; 0 duplicates found |
| Marketplace payments, supplier commission, payouts, shipping | 🔜 – Task **K-01**; needs a Stripe Connect platform account |
| GoCardless, Clearpay, Open Banking, per-seat / usage billing, credit notes | 🔜 – Task **K-03** |

---

## Backlog (in order)

| Task | What | Acceptance criteria |
|---|---|---|
| **K-02** | PDF password protection, unlock and PDF/A | Protected file opens only with the password; PDF/A passes a validator |
| **T-02** | Issue stock to work areas | Issued quantity reduces stock and is costed to the area; re-order alert at the minimum level; test |
| **M-01** | Slope, wall area, cut-outs, custom formulas | Values match hand calculation on a test drawing |
| **U-01** | Speed baseline | Start-up time and key screens measured and recorded in this file |
| **S-01** | Health endpoint and failed-job queue | `/api/health` reports DB, storage, AI; failed jobs listed and retryable |
| **P-01** | One login for several companies | Switch company without signing out; data stays separate; test of tenant isolation |

## Owner actions (⛔)
1. Switch the AI key back on for both Cloudflare Pages projects.
2. Enable R2 and bind `DRIVE` and `BACKUP` buckets (faster large files, off-site backups).
3. Add `RESEND_API_KEY` and `MAIL_FROM` for e-mail.
4. Add Microsoft / Google app codes for sign-in and OneDrive.
