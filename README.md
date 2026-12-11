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
| C-OS BIM™ / Digital Twin™ | Model viewing, CDE, blueprint, VR | 🟡 Partial |
| C-OS CRM™ | Customers, website, adverts | 🟡 Partial |
| C-OS AI™ | AI assistant, AI writer, AI review, AI translation, AI workflows | ✅ Live (needs `ANTHROPIC_API_KEY`) |
| C-OS Knowledge™ | Legislation, standards, SDS, lessons learned – the source AI writes from | 🔜 Planned (parts live inside HSEQ) |
| C-OS Document Intelligence™ | Auto-read, categorise, extract, link and route every upload | 🔜 Planned |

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

### Plans and licensing
Each customer runs on their own deployment. The plan is set by the provider in the customer's Pages project – the customer's administrator can see it but not change it.

| Variable | Example | Meaning |
|---|---|---|
| `COS_PLAN` | `trial` | `trial`, `personal`, `sole`, `small`, `medium`, `large`, `xl`, `enterprise`, `government`. Not set = founder edition (no limits) |
| `COS_ADDONS` | `qaqc,storage10,seats10` | Extra products and packs (repeat a pack to add more) |
| `COS_PAID_UNTIL` | `2027-12-31` | After this date plus 7 days' grace the company becomes read-only. Nothing is deleted |
| `COS_TRIAL_END` | `2027-01-31` | Optional; otherwise 30 days from first use |
| `COS_SEATS`, `COS_STORAGE_TB` | `unlimited` | Overrides for custom deals |
| `COS_SALES_EMAIL` | – | Where customers' upgrade requests go |

Storage, logins and renewal are enforced by the server. See [docs/16-plans-and-billing.md](docs/16-plans-and-billing.md).

---
© 2026 Saimir Neziri. All rights reserved – see LICENSE.txt. Proprietary software: viewing this code does not give any right to copy or reuse it.
