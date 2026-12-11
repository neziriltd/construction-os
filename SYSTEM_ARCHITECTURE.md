# System architecture

## 1. As built today
| Layer | Technology | Notes |
|---|---|---|
| Client | One progressive web app (`index.html`) | Works on phone, tablet and desktop; installable; offline via service worker and on-device storage with a sync queue |
| Edge server | Cloudflare Pages Functions (`_worker.js`) | API, logins, sessions, rate limits, security headers, workflow engine, plans |
| Database | Cloudflare D1 (SQLite) | Documents store plus the core relational model (see `DATABASE_SCHEMA.md`) |
| File storage | Cloudflare R2 (`DRIVE` binding) | No size cap; database fallback when R2 is not bound |
| AI | Anthropic Claude via `ANTHROPIC_API_KEY` | Generation, review, translation, form and RAMS building |
| Payments | Stripe (optional) | Card payment links on invoices |

**Tenancy model:** one deployment per customer (single-tenant). This gives each customer an isolated database and storage, which suits public-sector and data-residency requirements. A shared multi-tenant control plane is planned (section 3).

## 2. Core services
| Service | Today | Where |
|---|---|---|
| Universal workflow engine | ✅ Two engines: the app engine (draft → submitted → PM → CM → commercial → director → client → closed → archived, with sign-off evidence) and the server core engine (`/api/core/v1`, versioned workflow definitions) | `wfe*` in app, `CORE_WF` in worker |
| Universal permissions | ✅ Levels (owner, admin, manager, editor, crew, viewer), role-to-module matrix, per-person project, area, hours and read-only limits | `rank`, `accWrite`, `can()` |
| Universal search | ✅ In-app index across records, files, registers and locations | `gsIndex`, `lkBuild` |
| Universal sharing | ✅ Expiring share links, QR deep links, email/WhatsApp/Teams | `/api/share`, `qrSheet` |
| Universal templates | ✅ C-OS HSEQ™ library, company templates, no-code form builder | `DL_*`, `FTL` |
| Universal notifications | 🟡 In-app notices and workflow reminders; email/SMS with Resend/Twilio keys | `notices`, `wfeRemind` |
| Universal reporting | 🟡 Insights, KPIs, BI, exports | `vInsights`, `vBi` |
| AI agent framework | 🟡 Assistant, writer, reviewer, translator, form/RAMS generator, workflow monitor | `aiText`, `aiJSON` |
| Knowledge graph | 🟡 Links between any two records (`link` table, `lk*` in app) | |
| API gateway | 🟡 Versioned core API with rate limits and API keys | `/api/core/v1` |
| Audit | ✅ Hash-chained audit log on the server; per-document audit trail in the app | `audit_log`, `dcEvents` |

## 3. Target architecture
```
Clients: web · mobile · tablet · desktop · offline devices
        │
API gateway (auth, rate limits, versioning, API keys, webhooks)
        │
Services: Auth · Workflow · Search · Files (Drive) · Templates · Notifications · Reporting · AI · Knowledge · Billing
        │
Data: per-tenant relational store · object storage · search index · audit log · event stream
        │
AI agents: AI PM · AI Planner · AI QS · AI Engineer · AI HSEQ · AI Buyer
```
Move from one deployment per customer to a control plane that provisions tenants, while keeping the option of dedicated deployments for government and enterprise customers.

## 4. Non-functional requirements
- **Security:** see `docs/13-security.md`.
- **Availability:** edge-hosted; offline-first client so site work continues without signal.
- **Scale:** per-tenant isolation; R2 for unlimited files; heavy reporting to move to a separate analytics store.
- **Accessibility:** WCAG 2.1 AA target; voice, captions and 157 languages.
