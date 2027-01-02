# C-OS LifeTrace AI™ – build record

LifeTrace gives every piece of work, asset and location a digital passport that links to its evidence, documents, materials, inspections, approvals and later history. It is built on the platform's existing shared services, not as a separate module or database.

Status: ✅ live and tested · 🟡 partly there · 🔜 planned. Nothing is marked ✅ until a test in `tests/ci_tests.txt` proves it.

## Phase 1 – audit of what already exists (2 January 2027)

| Need | What the platform already has | Where | Reuse |
|---|---|---|---|
| Locations | Project location tree: site, building, floor, zone, room, external area, plant room; codes, bulk add, linked-item counts | `c.locs`, `lcAll`, `lcTree`, view *Buildings, floors & rooms* | ✅ extend with configurable hierarchies (highway, rail, bridge, tunnel, marine, utilities, energy, custom) |
| Links between any two items | One shared link store of item pairs with who and when; link panel, drag-to-link, 3-level trace | `c.links`, `lkAdd`, `lkOf`, `lkTrace` | ✅ this is the passport's relationship engine |
| Search | One index across records, registers, files, drawings, locations | `gsIndex` | ✅ passports and chainage locations must be added to it |
| Registers | 64 configurable registers: assets (FM), work orders, ITP, testing, commissioning, material approvals, goods received, DLP defects, NCRs, snags, permits, RAMS and more | `REG`, `Store.reg` | ✅ work activities, assets and inspections live here |
| QR codes | QR generation and A4 posters; scan routes for forms, drawings, records, registers, people and assets | `qrData`, `qrSheet`, `handleHash` (`#asset-…`, `#id-…`) | ✅ add a stable passport route; payload carries only an id |
| NFC | Web NFC reading for people cards | `NFC_OK`, `nfcFromRecords` | 🟡 people only – extend to passports |
| Evidence | Photos, files, C-OS Drive with versions, regional storage, search inside documents | `files`, `fUpload`, `/api/ftext` | ✅ |
| Offline | Every change saved on the device first (IndexedDB outbox), then synced | `IDB`, `outSave` | ✅ |
| Audit | Server audit log of actions | `audit()` in `_worker.js` | 🟡 passport history must be kept per passport and never overwritten |
| Tenant isolation | Each organisation's data is separate; project-limited people; server permission checks | `accFilter`, `rank`, `accWrite` | ✅ |
| Digital passport | Not present. "Passport" exists only as the Worker Passport (training cards) and the Business Passport (accreditations) | – | 🔜 Phase 4 |

Conclusion: no new database or module is needed. A passport is a thin record over what exists: it names its subject (a work activity, asset or location), and everything else comes from the shared link store, registers, files and audit log.

## Phases

| # | Phase | Status |
|---|---|---|
| 1 | Existing system audit | ✅ this document |
| 2 | Shared location model – configurable hierarchies | ✅ see below (`ltloc_test`) |
| 3 | Universal work activity model | ✅ see below (`ltwork_test`) |
| 4 | Shared digital passport engine | ✅ see below (`ltpass_test`) |
| 5 | QR and NFC engine | ✅ see below (`ltqr_test`) |
| 6 | Employee workflow | 🔜 next |
| 7 | Supervisor workflow | 🔜 |
| 8 | Client portal | 🔜 |
| 9 | Document and media integration | 🔜 |
| 10 | HSEQ and QA/QC integration | 🔜 |
| 11 | Engineering and BIM integration | 🔜 |
| 12 | Procurement and materials integration | 🔜 |
| 13 | Handover and maintenance integration | 🔜 |
| 14 | AI automation (never invents evidence, inspections, certificates or approvals) | 🔜 |
| 15 | Offline synchronisation | 🔜 |
| 16 | Security and tenant isolation | 🔜 |
| 17 | Long-term archive and recovery | 🔜 |
| 18 | Performance testing | 🔜 |
| 19 | Staging deployment | 🔜 |
| 20 | Production verification | 🔜 |

## Phase 2 – shared location model ✅

Menu: **Project Management › Buildings & locations**.

- Each project picks a structure: building project, highway, railway, bridge, tunnel, marine / port, utilities, energy / plant, or the company's own. The next level down is offered automatically (road → section → chainage → lane → work area, and so on). Any type can still be chosen at any level, so no project is forced into plots, buildings or floors.
- 22 new location types, plus the company's own types (emoji and name) and its own top-to-bottom order.
- Roads, railways, tunnels, networks and their sections can carry a chainage range (metres or 1+250). "Find by chainage" and search both find every location containing a chainage, deepest first.
- Stored in the existing project location tree; the shared link store, search and link panel work unchanged.
- Test `ltloc_test`: building quick build unchanged; highway structure; road 0+000–5+000 → section 1+000–2+000 → point 1+250.5; chainage look-up; bad chainage refused; search by chainage; company types and order; everything kept after a reload from the server.
- Not yet: the asset and work-activity levels below a location (phases 3–4); chainage on drawings and maps.

## Phase 3 – universal work activity ✅

Menu: **Registers › LifeTrace › Work activities** (reference WA-001, WA-002…).

- One register for any work in any trade: 16 activity types from new work, installation, inspection, testing and commissioning to maintenance, repair, replacement, refurbishment, survey, temporary works, demolition, remediation, decommissioning and design. Category and trade are free text, so no trade is hard-coded.
- Fields: scope, location, work package, responsible organisation and person, assigned workers, start and completion dates, planned / reactive / emergency, repeat interval, parent activity, notes and photo. Status runs Planned → Assigned → In progress → Submitted → Returned → Accepted → Closed (or Cancelled).
- Saving links the activity automatically in the shared link store: to the location it names (by name, path, code, or the deepest location containing a chainage such as "Ch 1+250"), and to its parent activity.
- Recurring work: closing a weekly, monthly, quarterly, six-monthly or yearly activity plans the next one with shifted dates (31 Jan → 28 Feb), linked to the one before it and to the same location. Saving it again does not plan a second repeat.
- Reuses the register engine, so activities are searchable, reportable, permission-controlled, on the calendar, usable offline and have QR labels.
- More links (assets, drawings, documents, materials, inspections, approvals) use the existing link panel now and become passport sections in phase 4.
- Test `ltwork_test`.

## Phase 4 – shared digital passport engine ✅

Menu: **Quality & QA/QC › LifeTrace passports**, and a **🧬 Passport** button in the 🔗 Links panel of any work activity, register item or location.

- One passport service for every subject. The type comes from the subject: work activity, inspection, testing, commissioning, maintenance, repair, replacement or decommissioning (from the activity type); asset, material, equipment and other register passports; location, site, plot and building passports.
- Built from the shared link store: linked items are sorted into Engineering, Work history, Evidence, Quality, HSEQ, Procurement, Handover, Lifecycle, Locations and Other. Sections with nothing in them are hidden.
- A location passport also gathers everything linked to the places inside it (a building shows the work linked to its plant room), and says where each item was found.
- Identification shows the reference, register, status, project and every filled field. The audit shows creation, the passport number, each link with who and when, and every status change.
- Passport numbers (PP-000001…) are issued once and never reused.
- Register items now keep an append-only status history (up to 500 entries).
- Search the LifeTrace page by name, reference, location, chainage or asset number.
- Test `ltpass_test`.
- Not yet: QR/NFC labels for passports (phase 5); printing a passport to PDF.

## Phase 5 – QR and NFC ✅

Where: the **▦ Label** card inside every passport that has a number, and **📷 Scan a label** / **🖨 Print all labels** on the LifeTrace passports page.

- A label carries only the app address and the passport number (`#pp-PP-000001`). It holds no names, addresses or content, and whoever scans it still needs access to the company's data.
- A label can be replaced: the new label is version 2, and the old label is refused with "replaced – use the newer label". A label can be withdrawn and restored.
- Every scan is logged on the passport with who, when, and whether it opened or was refused. The page shows total and refused scans.
- 📷 Scan a label reads a photo of the code in the app. A phone camera opening the link lands on the passport and clears the address bar.
- 🖨 Print all labels makes one A4 PDF, 18 labels a page, each with QR, number, name and passport type.
- 📶 Write NFC tag, on phones with Web NFC (Android Chrome), writes the same address to a tag.
- Labels resolve from the passport list already on the device, so they work offline once the app has synced.
- Test `ltqr_test`: a real round trip (QR image → decode → passport), replace, withdraw, restore, unknown codes, the scan log, the NFC write (simulated), the PDF, and the deep link.
- Not yet: reading NFC passport tags inside the app (phones open the link in the browser instead); scan analytics by location or time.
