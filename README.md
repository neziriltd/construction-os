# Construction-OS™

**The Operating System For The Built World™**

Construction-OS is a cloud-native, AI-powered construction operating system that unifies document control, health and safety, quality, commercial management, planning, procurement, workforce, facilities and asset management, BIM and compliance in one connected platform.

> Construction-OS is not a project management system. It is an integrated operating system for the built environment, designed to support every phase of the asset lifecycle – from land acquisition and design, through construction, operation and maintenance, to refurbishment and demolition.

**One database. One workflow engine. One AI engine. One system of record.**

## Who it is for
Developers · asset owners · architects · engineers · principal designers · principal contractors · subcontractors · suppliers · facilities management providers · infrastructure organisations · public sector bodies – from a sole trader to a government programme.

## Sectors
Buildings · infrastructure · roads · rail · airports · ports · utilities · energy · water · tunnels · marine · remediation · demolition · facilities management.

## Products
| Product | What it does | Status |
|---|---|---|
| C-OS Drive™ | Files, folders, versions, sharing links, Word/Excel/PowerPoint/PDF editing and conversion | ✅ Live |
| C-OS HSEQ™ | 670+ templates, 41 document families, RAMS builder (93 activities), COSHH (57 substances), 45 regulations, AI document generator, document control | ✅ Live |
| C-OS QA/QC™ | Inspections, ITPs, snagging, NCRs, quality dashboard | ✅ Live |
| C-OS Workforce™ | Timesheets, leave, training matrix, courses, clock-in, lone worker, site ID | ✅ Live |
| C-OS Commercial™ | Cost & budget, invoices, earned value, take-offs, e-auctions | 🟡 Partial |
| C-OS Planning™ | Programme, RACI | 🟡 Partial |
| C-OS Procurement & Marketplace™ | Customer & supplier portal, supplier sign-up, shop | 🟡 Partial |
| C-OS Facilities & Assets™ | Planned maintenance, NFC tags, locations | 🟡 Partial |
| C-OS BIM™ / Digital Twin™ | IFC, GLB, OBJ, STL viewer: display modes, 10 views, model tree & find, notes, section planes / box / picked face, explode, measure (distance, angle, coordinates, face area, gap, area / volume / centre of gravity), colour, move, walk-through with minimap, STL / OBJ / GLB export; COBie workbook from IFC (Contact, Facility, Floor, Space, Type, Component, Attribute, with checks); BCF 2.1 issue export and import; CDE; VR walkthroughs | ✅ Live (live digital-twin sensors 🔜) |
| C-OS Engineering | One menu section with exactly 8 apps – CAD AI, PDF & Bluebeam AI, Architecture AI, Structural AI, Civil & Infrastructure AI, MEP AI, 3D & BIM AI, Engineering AI. Each opens the tools that already exist and lists every capability with an honest status; engineering feature register with search and CSV ([docs/ENGINEERING.md](docs/ENGINEERING.md), 517 capabilities: 154 live, 114 partly there, 249 planned) | ✅ Live (register); apps 🟡 partial |
| Structural calculations | Beam bending, shear and deflection (7 standard cases); EN 1990 load combinations with UK National Annex; RC beam/slab bending reinforcement (EC2); bar spacing and lightest BS 4483 mesh; bar bending schedule (BS 8666 shapes 00, 11, 21); steel I-section properties, class, bending and shear resistance (EC3); RC shear and links, short column axial resistance, anchorage and lap lengths (EC2); steel column buckling (EC3); snow load (EN 1991-1-3 UK NA). Checked against hand calculations and published section tables; preliminary checks only | ✅ Live |
| Civil calculations | Setting out by bearing and distance (join and polar); level book by rise and fall with arithmetic check and misclosure; cut and fill from a grid of levels; volumes between cross-sections; horizontal curve and vertical curve setting out; pipe-full capacity by Colebrook-White; soakaway depth and half-emptying time (BRE 365 method); attenuation storage (modified rational method); open-channel flow and part-full pipe flow (Manning). Checked against hand calculations; preliminary checks only | ✅ Live |
| MEP calculations | Design current from load (single and three phase); cable voltage drop against BS 7671 limits (from the cable's mV/A/m); room heat loss (fabric and ventilation); lighting by the lumen method; duct size and air changes; water pipe size and pressure loss (Darcy-Weisbach, Colebrook-White); pump power and motor size; hot water heat-up time with the 60 °C check; earth fault loop impedance against the maximum for B/C/D breakers; power factor correction; sensible cooling load and supply air. Checked against hand calculations; preliminary checks only | ✅ Live |
| Geotechnical calculations | Bearing resistance to EC7 Annex D (drained and undrained, with DA1-C2 factors); gravity retaining wall overturning, sliding and bearing pressure; infinite slope stability with groundwater; consolidation settlement (mv or Cc); bored pile in clay (α method). Checked against hand calculations and EC7 tabulated factors; preliminary checks only | ✅ Live |
| C-OS CAD™ | 2D drafting in real millimetres – layers, snaps, typed lengths, dimensions, rotate, scale, mirror, offset, array, trim, extend, spline, stretch, fillet with radius, chamfer, break, join, explode, align, corner, hatch, polygon, ellipse, area, blocks, templates, AI sketch; plan to 3D (walls, slabs, chambers); DXF import/export for AutoCAD; scaled PDF with title block; ⌨ Commands palette with 100 desktop-CAD command names (points, construction lines, revision clouds, divide/measure, angular/radius dimensions, leaders, layer commands, walls with MLINE, baseline and chained dimensions, centre lines, tables, data extraction to CSV, save selection as DXF, audit, named views, boundary, region, gradient fill, polar tracking, block attributes and block count, room schedule from named outlines, door/window/block schedules with attributes and CSV) | ✅ Live |
| Drawing reader | Reads title block, rooms, tags, levels and scale from PDF drawings; with AI also issues, quantities and RFIs | ✅ Live |
| Sign in with Microsoft / Google | Single sign-on for the platform, set up by administrators in the app | ✅ Live (needs your app codes) |
| Automatic user set-up (SCIM 2.0) | Microsoft Entra ID, Google or Okta add, update and suspend logins; counts towards the plan | ✅ Live (needs a token from User Management) |
| Card payments (Stripe) | Customers pay monthly or yearly in their own currency; plan and paid-until update by themselves; card portal | ✅ Live (needs STRIPE_SECRET_KEY + STRIPE_WEBHOOK_SECRET) |
| Provider Console & /admin console | Provider’s prices, customers, support inbox and payments kept apart from customer companies | ✅ Live |
| Check-ups | Switches for system health, site safety, approvals, login security, plus smart daily check-ups | ✅ Live |
| 24/7 support | AI first, then chat, phone, WhatsApp, email or video with the provider’s team | ✅ Live (add your phone & email in Support details) |
| AI providers with backup | Claude, ChatGPT and Gemini in the order administrators choose; the next answers if one is down | ✅ Live (needs at least one AI key) |
| Email alerts | Approval requests, daily check-up summary, welcome emails; company and personal switches | ✅ Live (needs RESEND_API_KEY + MAIL_FROM, or a connected mailbox) |
| Off-site backups | Full copy every day to R2, kept 30 days, download any day | ✅ Live (needs an R2 bucket bound as BACKUP or DRIVE) |
| Checks before going live | GitHub runs all 12 regression checks on every change and only then publishes to main | ✅ Live |
| Handover sheets | 17 internal and external handover sheets (trade to trade, shift, staff, plant, temporary works, keys, practical completion, subcontractor, homeowner, adoption and more) with Yes/No/N/A checks, photos, video, links, QR codes, both signatures, outstanding items to actions, and an areas board | ✅ Live |
| Drawing mark-up (Bluebeam-style) | Line, ellipse, callout, hyperlink, radius, perimeter, polylength, angle, volume, polygon, notes, attachments; tool chest; layers; markups list with status and replies (Excel / CSV); compare revisions; cut-outs in measured areas; measurement legend on the drawing; page bookmarks written into the exported PDF; markups saved in the PDF by other software (Bluebeam, Adobe and others) become editable and erasable; ⬜ Whiteout to cover and write over the original drawing; 📄 Show as received; ✏ Edit drawing content – the page's own lines, curves and words (and your markups) open in C-OS CAD as objects you can select, move, delete or rewrite, at the drawing's scale (PDFIMPORT command; scanned pages have no lines to convert) | ✅ Live |
| C-OS Docs Review | Drop files, folders or ZIPs (nested) of any type; packs grouped by folder; instant contents check (In pack / Gap, scanned pages, duplicates, expired dates); AI review per pack with suggested status, Query / Gap notes, observations with evidence and actions for both parties; common observations and designer points; project requirements as criteria; Word / Excel / PDF export; Docs Review register with 14-step status engine; response letter approved by a manager before issue. Every mark-up can now be deleted (eraser, Move-mode tap, delete-all, Undo) | ✅ Live (AI needs the AI key switched on) |
| C-OS Drive uploads | Folder upload with sub-folders (button or drag and drop), unpack ZIPs (nested) into folders, files up to 20 GB sent in parts with retries and resume after a dropped connection, progress bar, and a clear list of any file not stored | ✅ Live |
| Handover AI | Required-documents register per work package (10 ready lists or your own), side-by-side Required vs Received with status, missing information, corrective action, due date and reviewer; accepted, rejected, missing and outstanding registers to Excel, Word and PDF; raise actions; contractor upload link with an AI check that earlier observations were corrected | ✅ Live (AI needs the AI key) |
| OCR & searchable text | Scanned PDF pages and photos read on the device (works offline once loaded); C-OS Drive search finds words inside files; Docs Review reads scanned pages before the AI review | ✅ Live (English) |
| PDF Tools | Merge, split, extract, remove, organise, rotate, page numbers, watermark, crop, add text, sign, redact (hidden text really removed), fill forms, compare two PDFs, PDF to Excel / PowerPoint / Markdown, scan photos to PDF, repair, AI summary and translation – all on the device, saved to C-OS Drive. Password protection and PDF/A not built yet | ✅ Live (AI tools need the AI key) |
| Billing & subscriptions | Pay by card on Stripe's secure page (Apple Pay, Google Pay, Direct Debit, PayPal and Klarna where switched on in Stripe), plans activate only when Stripe confirms, upgrade or downgrade with the difference worked out, cancel and restart, invoices with VAT and PDF, CSV statements, failed payments retried, bank confirmation (3-D Secure) prompts, owner refunds, chargebacks and fraud warnings, money per currency. Every Stripe event is handled once. | ✅ (needs the owner's Stripe keys to take real payments) |
| Drawing markups | 👆 Select any markup to move, recolour, edit, copy, hide or delete it; 🗂 Markups lists every markup on a page or the whole drawing with bulk delete; ↶ Undo and ↷ Redo, also for older markups | ✅ |
| CAD discipline tools | 🏛 DOOR, WINDOW, STAIR, ROOMTAG; 🔩 ISO BOLT, NUT, WASHER and TOLERANCE frames; ⚡ ELSYM symbol library, WIRENUM, cable schedule; 🌀 DUCT and PIPE double lines with sizes, line numbers and schedules, VALVE, FLANGE, LINELIST; 🖼 RASTERTRACE pictures to outlines; ✍ DO draws from plain-English instructions (rule-based) | ✅ |
| Drawing search, links and history | 🔍 Find words on a drawing and highlight every hit; hyperlinks stay clickable in the exported PDF; @mentions in markup comments send a notice; per-markup history with a deletion log; wall area (length × height − openings); tool chest of saved markups; overlay another drawing in red; edit existing text in place (exported PDFs are flattened); PDF Tools Insert pages (blank pages, other PDFs, pictures) | ✅ |
| Drawing screen on phones | The drawing header wraps so every button (✏ Edit, 🔎 Read, Take-off & 3D, PDF) is reachable; the quick-access toolbar has its own row and never covers the drawing; ✏ Edit to CAD keeps each markup's colour, fills and text borders | ✅ |
| Revision compare with clouds | 🆚 Compare a drawing with an older revision picture by picture: every change gets a revision cloud on its own layer (red added, blue removed, purple changed), the older sheet is lined up automatically, and a list zooms to each change. PDF Tools › Compare also returns the newer PDF with the changes clouded and a Clouds sheet in the spreadsheet. Rule-based, not AI | ✅ |
| PDF Tools batch | 📚 Batch runs one job on many files at once – PDFs, Word, Excel, PowerPoint or pictures: convert each to PDF, convert and combine into one PDF, smaller PDFs, page numbers, watermark, rotate, PDF to pictures, Word, Excel or Markdown, repair. Files that are not PDFs are converted first; results download one by one or as one zip; any file that fails is named | ✅ |
| PDF/A archive | 🗄 PDF/A-2b archive copies in PDF Tools and Batch: XMP metadata, an sRGB colour profile written by C-OS, a file ID; scripts, attachments and hidden annotations removed. Text is kept when every font is embedded; otherwise (or with CMYK colour) each page becomes a high-resolution picture and the reason is shown. Copies made from six kinds of sample PDF pass the veraPDF validator (run `VERAPDF_LIB=<folder of veraPDF jars> node tests/pdfa_test.js`) | ✅ |
| Certificate signatures | 🔏 Digitally sign PDFs with a certificate (PKCS#7 detached, SHA-256, RSA – the kind Adobe Acrobat and Bluebeam show): import your .p12 / .pfx or create a personal certificate on the device. The signing key stays in the browser's key store and cannot be exported. Signatures are appended as incremental updates, so earlier signatures stay valid and several people can sign in turn; a visible signature block shows name, date and reason. 🛡 Check signatures lists who signed, when, why and whether the document changed since. Signed files pass the pyHanko validator (`PYHANKO=1 node tests/dsig_test.js`). node-forge is used under BSD-3-Clause | ✅ |
| Symbol recognition | 🔣 Find symbols on a drawing: drag a box round one symbol (gully, manhole, valve, socket…) and C-OS finds the same shape everywhere on the page, also where lines run through it, and optionally turned 90° / 180° / 270°. Hits are previewed; Place adds numbered count marks on a layer, so they total in Σ. Strict / Normal / Loose matching. Rule-based shape matching, not AI | ✅ |
| Drawing check | 🧐 Rule-based review of a drawing's own text: missing title-block fields (and filling the drawing record from it), dimension chains that do not add up to the overall, references to notes / details / sections not on the sheet, the scale on the sheet against the measuring scale, and possible scope gaps for drainage, RC, foundation, plan and steel drawings. Each point can be shown and turned into a cloud markup with its comment. Not AI – a person checks each point | ✅ |
| CAD check, SVG & constraints | 🩺 CHECK finds zero-length and duplicate objects, nearly closed outlines, small gaps, overlapping and nearly square lines, tiny text, objects on layer 0 and empty layers, and suggests a fix for each (all safe fixes in one undo step; rule-based, not AI); SVGIN imports SVG drawings at a chosen scale; CONSTRAINT keeps lines horizontal, vertical, parallel, perpendicular, equal, joined or fixed and drives them by length and angle | ✅ |
| CAD coordinates, maps & survey | 🌍 UCS (named user coordinate systems – typed points, @relative and @polar follow them); GEOREF puts a drawing on a national grid (base point, rotation, scale or two-point calibration); COORDCONV between WGS84, OSTN15 (Great Britain) and 100+ national and UTM grids; GEOMAP shows the drawing on a live map; GEOIMPORT GeoJSON and Shapefile, GEOEXPORT GeoJSON; SURVEYIN point files with levels and line coding; SURVEYOUT setting-out tables | ✅ |
| CAD 3D modelling | 🧊 MODEL3D workspace inside C-OS CAD: EXTRUDE, REVOLVE, SWEEP, LOFT from 2D shapes; BOX, CYLINDER, SPHERE, CONE; surfaces (PLANESURF, EXTSURF, RULESURF); UNION / SUBTRACT / INTERSECT; 3DMOVE / 3DROTATE / 3DSCALE / MIRROR3D; 10 materials with density; MASSPROP volume, area, mass and centroid; SECTIONPLANE plan and vertical cuts into the drawing; RENDER image; MESHSMOOTH; STL / OBJ / GLB import and export; STEP, IGES and BREP import (OpenCascade, LGPL, loaded only when used). Solids are saved with the drawing | ✅ |
| CAD revisions, compare & references | 🔖 REVISION issues P01, P02… or C01 with notes and updates title blocks; issued revisions never change – restoring one issues a new revision; COMPARE makes a colour-coded drawing of what was added, removed or kept against a revision, an earlier version or another drawing; XREF attaches other drawings on locked layers, updates them when they change, binds or detaches them; RECOVER opens version history | ✅ |
| CAD layouts & sheets | 📄 LAYOUT: A4–A0 paper layouts saved with the drawing, with a title block and any number of viewports – each with its own scale, centre and frozen layers, clipped exactly; live preview; PUBLISH several layouts as one PDF; SHEETSET groups layouts from several drawings in order and publishes them as one PDF; deleted layouts can be restored | ✅ |
| CAD scripts & macros | 📜 SCRIPT runs .scr / .txt command scripts (AutoCAD spellings accepted) with variables, {arithmetic} and repeat loops for parametric drawings; every run previewed and approved, and a company can allow only administrator-approved scripts; MACRO records what you type and click; library scripts get their own command names; one Undo takes a whole run back; SUGGEST and did-you-mean for commands | ✅ |
| Naming & numbering | 🏷 One naming engine for C-OS Drive: Original filename, Company standard, ISO 19650 project convention or your own; company, project and client templates; fields for project, company, originator, building, zone, level, location, type, discipline, sequence, revision, status, date. Numbers given on upload or by hand, next free sequence found automatically, duplicates flagged (Drive and the ISO 19650 register), new versions move the revision on with a history, original filename and internal ID kept, handover and archive names, document register CSV, bulk numbering | ✅ |
| Quick access toolbar | Top left of every page: Undo, Redo, Back, Forward (pages only – never undoes work), Save, Save a copy, Version history & restore (documents, sheets, slides, CAD, drawing revisions), Recycle Bin, Home, Recent files, Search commands (Ctrl+Shift+P) and AI. Undo/Redo follow the app you are in and undo deletions anywhere. Choose and order the buttons; company default (admins, can be locked); Restore original | ✅ |
| Take-off on drawings | 📦 Take-off on the drawing toolbar and at the top of the Drawings page (items, AI take-off, bill of quantities, 3D) | ✅ |
| 3D model list | ⋯ on each model: open, rename, download, remove from the list (file kept) or delete | ✅ |
| PDF Tools additions | PDF to Word, PDF to pictures, create a new PDF, measure & take off a PDF, share any result (share menu, link, WhatsApp, email, Teams), pass a result to another tool | ✅ |
| Tutorials | 🎬 Narrated video for every main feature with real screenshots, in any language (voice of the device; text translated by the AI and kept on the device); 🎬 How to on each screen; download as video | ✅ (other languages need the AI key) |
| Countries, standards & units | Each project's country, region, local authority, address, coordinates, coordinate system (EPSG), time zone, languages, currency, units and the rules that apply (design standards, building, fire, environment, health and safety, planning, accessibility, approvals, licensing), with who checked them; starting points by country for 100+ countries (never a ruling); exact unit converter; WGS 84 ⇄ UTM; CAD command register; file-format matrix; UK-only templates flagged on projects abroad. See `docs/GLOBAL.md` | ✅ |
| GPS ⇄ OS National Grid | Ordnance Survey's OSTN15/OSGM15 transformation for Great Britain: latitude/longitude (ETRS89) to easting, northing, ODN height and grid reference, and back. Matches all 80 OS test conversions to 1 mm. Data loads only when used ([docs/THIRD_PARTY.md](docs/THIRD_PARTY.md)) | ✅ Live |
| Take-off, AI take-off & 3D ground models | Measured take-off against a rates library, bill of quantities to Excel, count by text, AI take-off (review before adding), spot levels, site grid, existing / proposed / build-up surfaces, cut & fill, LandXML and 3D DXF for excavator and dozer GPS (Trimble, Leica, Topcon) | ✅ Live (AI take-off needs an AI key; models must be checked by an engineer or surveyor before machine use) |
| Plant in 3D | 15 machines and logistics items (excavators, mini digger, dozer, tractor, roller, dumper, loader, tipper, telehandler, mobile and tower crane, piling rig, grader, cabin, fencing) on any model or an empty site, with tail-swing and exclusion-zone rings | ✅ Live (typical sizes – planning only) |
| Sales, lettings, stage gates & funders | Plot & unit sales, tenancies & rent roll, project stage gates, funder & investor drawdowns – as registers | 🟡 Partial (registers; no dashboards yet) |
| C-OS CRM™ | Customers, website, adverts | 🟡 Partial |
| C-OS AI™ | AI assistant, AI writer, AI review, AI translation, AI workflows | ✅ Live (needs `ANTHROPIC_API_KEY`) |
| C-OS Knowledge™ | 203+ laws, schemes, safe methods, substances, company standards and lessons learned – AI writes from them with references | ✅ Live |
| C-OS Document Intelligence™ | Every upload read, sorted into 20 types, references / dates / expiry / amounts / drawing numbers pulled out, one-tap reminders and actions | ✅ Live |

Status is kept honest: ✅ live and tested, 🟡 working but not complete, 🔜 designed, not built. See [docs/15-roadmap.md](docs/15-roadmap.md).

## Core services
Universal search · universal workflow engine · universal permissions · universal sharing · universal templates · universal reporting · universal notifications · AI agent framework · knowledge graph · API gateway. See [SYSTEM_ARCHITECTURE.md](SYSTEM_ARCHITECTURE.md).

## Repository map
| Path | Contents |
|---|---|
| `index.html` | The web app (single-file build) |
| `_worker.js` | The server: API, logins, workflow engine, storage, plans – runs on Cloudflare Pages Functions |
| `sw.js`, `manifest.webmanifest`, `install.js` | Offline and install-as-app support |
| `CLAUDE.md` | Rules for AI-assisted development |
| `SYSTEM_ARCHITECTURE.md`, `DATABASE_SCHEMA.md` | Architecture and data model |
| `docs/` | Platform documentation, one file per area |
| `specifications/` | Product specifications |
| `templates/` | Template library structure |
| `knowledge-base/` | C-OS Knowledge™ structure |

## Deploying (Cloudflare Pages)
Every push to `main` is published automatically.

1. **Pages settings:** framework preset *None*, build command *(empty)*, build output directory `/`.
2. **Bindings:** add a **D1 database** named `DB` (required) and an **R2 bucket** named `DRIVE` (recommended – file storage with no size cap).
3. **Secrets (optional):** `SETUP_CODE`, `ANTHROPIC_API_KEY`, `AI_MODEL`, `STRIPE_SECRET_KEY`.

### Plans, prices and licensing
**The provider** (the deployment with no plan settings – the founder edition) edits everything in the app under **💳 Plan & billing → Prices & plans**: plans, prices, storage, logins, products, add-ons, all world currencies with live exchange rates, market offers by country and date, and each customer's licence – with an agreed monthly price per add-on or product for that customer, and the total they pay. Engineering add-ons (DWG/DGN, solid modelling, structural analysis, building performance, fluid and flood modelling, rendering, point clouds, scripts, discipline CAD packs) come with recommended prices, marked planned and switched off: a planned add-on is never shown to customers or charged until it is built and switched on. Only owners and administrators can open it.

**Each customer** runs their own deployment with two settings:

| Variable | Value |
|---|---|
| `COS_PROVIDER_URL` | The provider's site address |
| `COS_LICENSE_KEY` | The key shown once when the provider creates the customer |

The customer's site reads its plan from the provider every hour and keeps working on the last copy if the provider can't be reached. Their owners and administrators see their plan, choose their currency, switch products off and send requests to the provider. They can't change their own limits or prices.

Manual set-up without a provider still works: `COS_PLAN`, `COS_ADDONS`, `COS_PAID_UNTIL`, `COS_TRIAL_END`, `COS_SEATS`, `COS_STORAGE_TB`, `COS_SALES_EMAIL`.

Storage, logins and renewal are enforced by the server. See [docs/16-plans-and-billing.md](docs/16-plans-and-billing.md).

---
© 2026 Saimir Neziri. All rights reserved – see LICENSE.txt. Proprietary software: viewing this code does not give any right to copy or reuse it.
