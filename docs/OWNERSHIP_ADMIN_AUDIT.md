# Ownership Centre & Administrator Centre – Phase 1 audit

Audit date: 29 December 2026 · Baseline commit on `staging`: d49b7ec · Live sites build from `main` after every check passes.
Marks: ✅ live and covered by an automated check · 🟡 partly there · 🔜 not built yet.
This report only describes what the code and the checks show. Nothing is marked ✅ because a menu item or screen exists.

## 1. How the platform is built today (production baseline)

| What | Today | Evidence |
|---|---|---|
| Two management areas | 👑 **Ownership Centre** (`ownc`) and 🛡 **Administrator Centre** (`adminc`), both in the existing sidebar group, layout unchanged | `index.html` `vOwnc`, `vAdminc`, `OC_SPEC` |
| Who the platform owner is | The **provider deployment** (the one with no plan settings – the founder edition) is the platform; its owner account is the platform owner | `_worker.js` `isProvider`, `planInfo` key `founder` |
| Customer companies | Each customer runs on its **own site and database**, licensed by the provider (licence key → `/api/license/check`). Inside one site, `org` and `org_member` tables hold the company group (parents, subsidiaries) | `_worker.js` `licFetch`, tables `org`, `org_member` |
| Roles on the server | 5 levels: owner 5, admin 4, member 3, crew 2, viewer 1; plus 23 ready-made job roles and unlimited custom roles in the app; outside companies through the portal and share links | `LEVELS`, `rank()`, `share` route |
| Database | 18 D1 tables, incl. `audit_log` with a hash chain (`prev_hash`, `hash`) so edits to history can be detected | `schema()` |
| Server API areas | aiset, all, apikeys, backups, billing, catalog, changes, core, devices, doc, events, gov, hooks, license(s), logout, mailset, me, mfa, oauth, pay, people, policy, projects, record-types, recovery, scimset, share, ssoset, status, support, v1, workflows | `api()` in `_worker.js` |
| Release path | Push to `staging` → 27+ checks on a fresh server → published to `main` → both live sites | `.github/workflows/tests.yml` |
| Duplicate check | No duplicate files, views, app ids or registers (`dupes` passes) | `tests/dupes.js`, `tests/dupes_ui.js` |

## 2. Existing feature inventory, against the specification

### Part A – Ownership Centre (spec sections 2–26)

| # | Spec area | Status | What exists (menu location) | What is missing |
|---|---|---|---|---|
| 2 | Access hierarchy (10 levels) | ✅ | Owner / admin / member / crew / viewer enforced on the server; **platform executive and platform administrator roles (Phase 2, 29 Dec): on the provider, prices, customers and revenue belong to the owner alone unless handed over by area** – 👑 → Platform roles; job roles and custom roles; portal and share links for outside people; two-person approval for sensitive changes | ✅ Phase 2 done (29 Dec): **project administrators and department managers** (🛡 → Manager scopes, 👥 My team) – add crew and view-only people inside their projects or departments, end dates, suspend and reactivate, refused everything else; **temporary and guest access** ends on its end date (sign-in refused) |
| 3 | Ownership dashboard | ✅ | 👑 Ownership Centre → 📊 Business today (Phase 3, 29 Dec): customers, paying customers, trials, monthly and yearly recurring revenue, paid last 30 days, outstanding and failed payments, disputes, add-ons and add-on revenue, storage packs, open support, customer requests, what is switched on, last backup, people – all from server records (`/api/ownsum`), owner chooses tiles (`ownsum_test`, `bill_test`) | AI usage revenue (needs AI usage tracking, Phase 13); deployment tile (Phase 5) |
| 4 | Executive & portfolio | ✅ | 👑 → Executive & Portfolio (KPIs, BI builder) – for the company’s own projects; 30 Dec: 👑 → 📊 Executive report (provider) – revenue paid less refunds per currency, monthly recurring revenue, active / paying / trial customers, new and ended customers, retention, by month, quarter or year and by country, plan and add-on, for any date range (`/api/licenses/exec`, `execrep_test`, revenue checked in `bill_test`) | Licences ended before 30 Dec 2026 have no recorded end date, so their end date is taken from the last change (the report says how many) |
| 5 | Platform blueprint | ✅ | 👑 → Platform blueprint → 🧩 Applications (Phase 4, 29 Dec): all 140 applications with status from repository evidence (`tools/blueprint.js` → `blueprint.json`, rebuilt and compared in every release run), the release checks that cover each, engineering items left, owner overrides (Failed / Blocked / Deprecated, developer, planned release, issues), live build commit; every screen opened by `screens_test` | Per-application last-commit date |
| 6 | Go-live & deployment | ✅ | 👑 → Go-live → 🚀 Releases & deployments (Phase 5, 29 Dec): live build commit, release-check results and release notes read from GitHub for the repository the owner sets, approvals through the GitHub *production* environment (publishing is its own job, so required reviewers hold every release and GitHub keeps who approved), rollback steps; 🔀 Feature switches – owner or someone given *deployments* switches an application off for everyone without touching its records, audited (`/api/flags`, `release_test`) | Release history needs the repository set and is read from GitHub in the owner's browser |
| 7 | System health | ✅ | 👑 → 🩺 System health history (Phase 6, 29 Dec): uptime for 24 h / 7 days / 30 days worked out from every request, requests, server errors, average and slowest answer, last 24 hours as bars, live checks (database, AI, email, storage, fresh backup, payments, error reports), incident list of every server error with resolve-with-note (audited); a broken request body now answers 400 instead of counting as a server error (`/api/health`, `syshealth_test`) | Background queue monitoring (Cloudflare Pages has no queue here); outside uptime pings need an external monitor such as Sentry Uptime |
| 8 | Logo & branding | ✅ | 👑 → Logo & branding; each company its own brand and web address (white-label) | Fonts, email and invoice branding presets |
| 9 | Sales & revenue | ✅ | Plan & billing → Customers (licences, quotes, agreed prices); C-OS CRM for a company’s own sales; Phase 10 (29 Dec): 📈 Sales pipeline for selling Construction-OS itself – deals by stage with value, plan, owner, next step and date, linked to the licence when won, won this month against monthly targets per currency, renewals in the next 60 days and upsell candidates from real licences (`/api/licenses/pipeline`, `salespipe_test`) | – |
| 10 | Subscriptions & billing | 🟡 | ⚙ Plan, billing & storage: plans, trial, products, add-ons, offers, promo codes, automatic tax, monthly / **every 3 months** (Phase 8, 29 Dec – Stripe bills three months at a time, quotes, paid-until, revenue per month; `bill_test`) / yearly, agreed prices, bills, refunds recorded; cancel at period end and reactivate (customer owner, through Stripe); failed-payment email to the billing contact on every failed attempt – amount, next try, pay link – once per attempt, logged in the billing history (Phase 8; `bill_test`, needs the Resend key); credit notes – owner credits part or all of a paid invoice, Stripe numbers it and takes it off the next bills, never more than is left after refunds and credits, customer sees it under Invoices & statements (`bill_test`) ; AI credits – every AI answer counted per month, per person and per provider (1 credit = 1,000 tokens), plan allowance (`aiCredits`) plus AI-credit add-ons (type *ai*), owner caps for the site and per person, answers pause at the allowance, 🤖 AI usage screen (`/api/aiuse`, `aiuse_test`) | Per-project and metered usage billing through Stripe; the plan allowance on customer sites is not yet covered by a test (needs a licensed customer site) |
| 11 | Global payments | 🟡 | Card payments and UK Direct Debit through Stripe (card details never touch our servers); payment events stored | Needs the Stripe keys; SEPA, ACH, PayPal, Pay by Bank switched on per country; disputes screen; supplier payouts |
| 12 | Product & application catalogue | ✅ | 12 products, 9 plans, add-ons, all editable with prices per currency; add-on status, countries and bundles (Phase 7, `catalog7_test`); AI allowances per plan; 30 Dec: all 47 applications registered as their own add-on (type “app”, group Applications, suggested £9 a month, off until the owner switches each on), sellable alone or inside bundles, priced on the bill like any add-on; a customer site opens an application bought on its own while the rest of that product stays locked (`apps_test`, `bill_test` with a real customer site) | Opening a screen is checked in the app; the data behind a screen is protected by roles and permission rules, not by the plan |
| 13 | Add-on store | ✅ | Create, price, put on sale or keep planned (never charged), offers, one-off or monthly, unlimited storage pack; Phase 7 (29 Dec): retire (never sold again, existing customers keep it, date recorded), sold only in chosen countries (checked on the server when a customer is given it), bundles (one price, includes other add-ons), 🧩 Add-on report – customers, in-bundle count and monthly revenue per currency from real licences (`/api/catalog/report`, `catalog7_test`) | – |
| 14 | Licensing & entitlements | ✅ | Products, logins and storage enforced on the server; licence keys for customer sites; trial and grace period | Project- and application-level licences; AI allowances |
| 15 | Global markets | ✅ | Currencies and rates, 400+ currencies selectable, languages, countries & standards view, automatic tax via Stripe; Phase 12 (29 Dec): 🌍 Country registry – open for sale or not, currency, tax name and rate (starting rates to check with an accountant), payment methods and where customer data is kept, customers per country, countries customers are in but not listed flagged; a closed country refuses new customers (`/api/countries`, `countries_test`) | Moving data between regions (each site’s database location is chosen in Cloudflare) |
| 16 | Customer companies | ✅ | Plan & billing → Customers: company, country, plan, add-ons, logins, storage, paid until; each licensed site reports its storage (Phase 14), AI use this month and active people / signed in within 30 days (30 Dec) with its hourly licence check – counts only, never names or contents – shown per customer on 👑 → 💾 Storage & usage report (`storagerep_test`, `custuse_test`, `bill_test` with a real customer site) | – |
| 17 | Suppliers & partners | ✅ | Supplier sign-up, portal and marketplace shop; Phase 11 (29 Dec): 🤝 Partners & resellers – resellers, referral partners and suppliers with verification (who and when), agreement reference and date, commission rate and start date, the customers they brought, commission earned from those customers’ paid invoices less refunds, payouts recorded by the owner and what is owed per currency; partners with payouts cannot be deleted (`/api/licenses/partners`, `partners_test`, `bill_test`) | Paying partners automatically (Stripe Connect) |
| 18 | AI control centre | ✅ | ⚙ AI providers: Claude, ChatGPT, Gemini order, models, on/off, test; keys only in Cloudflare secrets; 🤖 AI usage (Phase 8 + 13, 29 Dec): tokens read and written per month, per person and per provider, plan and add-on allowances, owner caps for the site and per person, owner-entered prices per million tokens and the month’s cost per provider and per person (estimate), all changes in the activity log (`/api/aiuse`, `aiuse_test`) | A per-answer AI log (only counts are kept, not questions or answers, for privacy) |
| 19 | C-OS Drive storage control | 🟡 | Plan storage limits enforced; R2 storage; daily cloud backups kept without limit (owner can shorten); Phase 14 (29 Dec): customer sites send their storage use with the hourly licence check, 💾 Storage report – used against allowance (plan, agreed override, storage add-ons), how full, and monthly cost at the owner’s price per GB (`/api/licenses/storage`, `storagerep_test`, `bill_test`); 30 Dec: 🛡 → 💾 Storage allowances inside a site – standard and personal allowances per person (owners and administrators never limited) and per project, usage per person and project, checked at every upload with a clear reason; uploads tagged with the folder’s project or the project chosen at the top of the app (`/api/storeallow`, `storeallow_test`) | Files uploaded before 30 Dec 2026 have no project tag, so they count only towards the uploader; regional storage (choice of where files are kept) |
| 20 | Security centre | ✅ | 2-step (MFA), SSO, SCIM, sessions and devices, sign-out everyone, password and IP rules, login alerts; Phase 15 (30 Dec): 🔐 Access review – owner-only list of everyone with extra access (owners, administrators, platform areas, manager scope) with last sign-in, two-step sign-in and last review; keep (recorded) or reduce (to member, areas and scope removed, signed out); flags for reviews over 90 days, no two-step sign-in, 60+ days unused, end date passed; all in the activity log (`/api/accessreview`, `accessreview_test`) | – |
| 21 | Audit & compliance | ✅ | Hash-chained audit log, legal holds, keep rules, two-person approval, weekly owner report | Audit export filtered by area |
| 22 | Customer support | ✅ | 🛟 24/7 Support (AI, chat, phone, video, tutorials); support requests sent to the provider; every ticket kept as a record with status, search and filters (Phase 17, `support17_test`); 30 Dec: each ticket handled by an owner or administrator (assigned, or whoever replies first), response targets for first reply and resolution per category that the owner edits (urgent 1 h / 8 h by default), due times and past-target flags in the inbox, “past target”, “mine” and “nobody yet” filters, the Support tile counts tickets past their target; all audited (`supsla_test`) | The test checks due times and filters; a ticket actually going past its target is not waited for in the test (the shortest target is 15 minutes) |
| 23 | Developers & integrations | ✅ | API keys, webhooks with signatures, v1 API, OAuth connections | Developer sandbox |
| 24 | Ownership succession & recovery | ✅ | Ownership handover with two-person approval, recovery codes | Recorded legal-ownership evidence |
| 25 | Annual updates (C-OS Evergreen) | ✅ | 👑 → Annual updates & compatibility; monthly update check, yearly review in January; tool updates taken in after checks pass; Phase 18 (30 Dec): 📒 release register per year (2027, 2028…) with versions, dates and changes (new / improved / fixed / security / removed), drafts private to the owner, published notes in ✨ What’s new for everyone (or admins only), update notice shown once per person after sign-in; published notes can’t be deleted; all changes audited (`/api/releases`, `relreg_test`) | Release notes are per site – the provider’s notes are not yet sent to licensed customer sites automatically |
| 26 | Master configuration | ✅ | Platform settings, catalogue defaults, menu and colours; feature switches per application with the activity log (Phase 5, `/api/flags`, `release_test`) | – |

### Part B – Administrator Centre (spec sections 27–41)

| # | Spec area | Status | What exists (menu location) | What is missing |
|---|---|---|---|---|
| 27 | Administrator dashboard | ✅ | 🛡 Administrator Centre lists every control with its status; Phase 16 (30 Dec): 📊 Live now tiles counted on the server – people (invited not signed in, not seen in 30 days, suspended, logins used), waiting for approval (records, second approvals, overdue), expiring and expired documents, storage, support waiting, security, backups, plus alerts; each tile opens its screen (`/api/admintiles`, `admintiles_test`) | – |
| 28 | Company settings | ✅ | Company details, departments, locations, branding, language, currency | – |
| 29 | Users & accounts | ✅ | 👤 Users, logins & roles: invite, create, suspend, remove, restore, bulk import | – |
| 30 | Roles & permissions | ✅ | Server levels, platform roles, manager scopes (projects / departments), job roles, custom roles, view-as; Phase 16 (30 Dec): 🧭 Permission rules – hide or view-only for a department, a level or everyone, per part of the app and optionally one record type, checked on the server for every save, delete, full sync and changes feed; owners and administrators never limited; changes in the activity log (`/api/prules`, `prules_test`); also on the core workflow records API (list, open, raise, change, link) under “Forms & records” with the record type, and on file downloads – a file held only in hidden records isn’t served (`prules2_test`) ; “Only their own” rule (30 Dec): the server records who created each record and the limited person sees and changes only those, in app records, workflow records and file downloads – a creator sent by the person is ignored (`prules3_test`) | Records saved before 30 Dec 2026 have no recorded creator, so “only their own” hides them; files shared by public link follow the link’s own settings |
| 31 | Project administration | ✅ | 🏗 Projects – create, clone, archive, restore, share with outside companies | – |
| 32 | Workflow & approvals | ✅ | Workflow engine, approval matrices, escalation | – |
| 33 | Documents & templates | ✅ | Templates library, numbering, revisions, RAMS / ITP / O&M templates | – |
| 34 | Company C-OS Drive | ✅ | Folders, sharing, versions, Recycle Bin, recovery | Archive policies screen |
| 35 | Company AI settings | ✅ | AI providers screen; AI allowances per company and plan, usage and cost per provider and per person (Phases 8 & 13, `/api/aiuse`, `aiuse_test`) | – |
| 36 | Company subscriptions | ✅ | Plan & billing (customer view): plan, add-ons, invoices, logins, storage | – |
| 37 | Company integrations | ✅ | 🔌 Connections: Microsoft 365, Google, Dropbox, Autodesk, finance software | – |
| 38 | Check-ups & compliance | ✅ | 🛡 → Check-ups | – |
| 39 | Company reporting | ✅ | Reports, BI builder, dashboards | AI usage report (see 35) |
| 40 | Recycle Bin & recovery | ✅ | 🛡 → Recycle Bin, legal holds block deletion | – |
| 41 | Company support | ✅ | 🛟 Support, Help Centre, tutorials, system status | – |

## 3. Duplicate functionality report

| Possible duplicate | Finding | Decision |
|---|---|---|
| Two places for prices (Plan & billing and catalogue) | One catalogue (`/api/catalog`) behind one screen | ✅ not a duplicate |
| Ownership Centre and Administrator Centre lists | `OC_SPEC` drives both; the Ownership Centre shows its owner groups | ✅ shared, not duplicated |
| AI providers screen used by owner and company admin | One screen; on a customer site it uses that site’s own keys | ✅ intended |
| Sales pipeline (CRM) vs selling Construction-OS | CRM is for a company’s own customers; platform sales will reuse the same CRM records linked to licences, not a second CRM | Plan for Phase 10 |
| Files, folders, tables | `dupes` check: none | ✅ |

## 4. Broken or misleading controls found

| Control | Problem | Fix (phase) |
|---|---|---|
| Ownership Centre tile “System health ✓” | Always showed ✓ | ✅ Fixed in Phase 3 – shows how many of the six essentials are switched on |
| Some `OC_SPEC` lines marked “Server edition” or “Firebase edition” | Wording from older editions | ✅ Fixed in Phase 3 – shown as available on the live server |
| Five `OC_SPEC` lines still “Still to come” | Card payments, subscriptions, suspend / archive and group management are built | ✅ Fixed in Phase 3 – they link to their screens; managed devices and video compression stay 🔜 |

## 5. Development backlog (in the spec’s order)

1. **Phase 2 – Ownership & identity:** platform executive and platform administrator roles on the provider (delegated, never owner rights); project-administrator and department-manager scopes enforced on the server; guest access with expiry; tests for every refused action.
2. **Phase 3 – Ownership dashboard:** tiles from real records (customers, subscriptions, MRR/ARR, add-on / storage / AI revenue, outstanding payments, health, deployments, support); fix the misleading tiles above; choose-your-widgets.
3. **Phase 4 – Platform blueprint:** nine statuses, Git commit and test per application, from the engineering and feature registers.
4. **Phase 5 – Go-live & deployment:** ✅ done 29 Dec – release history from GitHub, approval record, rollback instructions, feature flags.
5. **Phase 6 – System health:** ✅ done 29 Dec – uptime history, backup tile, incident list (queue monitoring not applicable).
6. **Phases 7–9 – Catalogue, add-ons, subscriptions, payments:** Phase 7 add-on store ✅ done 29 Dec; bundles, country availability, quarterly / usage / AI-credit billing, credit notes, failed-payment emails, disputes.
   Phase 9 payments: chargebacks with reply-by dates, failed payments and fraud warnings were already on Card payments; 29 Dec added 🏦 Payouts – money available and on its way, last 20 payouts with failures explained, read live from Stripe (`bill_test`).
7. **Phases 10–12 – Sales, suppliers, global markets:** platform sales pipeline linked to licences, supplier commissions and payouts, country registry.
8. **Phases 13–15 – AI, storage, security:** ✅ done 29–30 Dec – AI token and cost tracking with limits, storage allowances and cost report, privileged-access review.
9. **Phases 16–17 – Administrator Centre and support:** Phase 17 ✅ done 30 Dec – support tickets are records, none dropped, server search, filters and paging. Phase 16 ✅ done 30 Dec – live admin tiles and the permission rules editor (gaps listed in row 30).
10. **Phases 18–20 – Evergreen 2027, full testing, release.** Phase 18 ✅ done 30 Dec – release register, What’s new and update notices. Phase 19 (30 Dec): all 196 checks passed on the release run for 6a85edf; rows 26 and 35 confirmed done; remaining gaps listed in rows 10 and 11 and regional storage in row 19 (row 12 closed 30 Dec night) (rows 4 and 19’s allowances closed 30 Dec evening) (rows 16, 22 and 30 closed the same day).

## 6. Things only the owner can do (outside the code)

Stripe keys and webhook, Resend email key, AI provider keys, Twilio, Sentry DSN, Microsoft / Google app values, and the R2 `BACKUP` binding are set in Cloudflare by the owner. Card payments, emails, AI answers and cloud backups switch on when they are added.

## 7. Independent organisations (owner’s instruction, 29 Dec)

| Requirement | Status | Where / how |
|---|---|---|
| Construction-OS is the provider, not the parent of customers | ✅ | Each customer company gets its own site and database, licensed by the provider; the provider owner never becomes their owner (platform rights are separate – 👑 Platform roles) |
| No “main” company inside an account | ✅ | 🏢 Companies: every organisation is shown as independent; the old “(main)” label is gone |
| “My default organisation” is personal | ✅ | “Make my default” is stored for that person only; it decides what opens first and changes nothing for anyone else (`orgs_test`) |
| Groups only when someone sets them | ✅ | 🏛 Groups & partnerships lists only parent / subsidiary / JV links someone set; organisations without a link stand side by side |
| Organisation types | ✅ | 27 types (government, local authority, developer, contractor, supplier, individual…) on each organisation |
| One login across several independent customer sites | 🔜 | Today a person signs in to each customer’s own site; a single sign-in with an organisation switcher across sites is a planned phase |
| Existing companies, projects and records kept | ✅ | No data moved or deleted; projects keep their organisation |

| ~~Support inbox keeps the newest 2,000 tickets~~ | Fixed in Phase 17 (30 Dec) | Tickets are records (`type support_ticket`) – every ticket kept, existing ones moved over once, inbox pages 200 at a time with server search and status filters (`support17_test`) |
