# Instructions for AI-assisted development

You are developing **Construction-OS™**, a cloud-native operating system for the built environment. Read `README.md`, `SYSTEM_ARCHITECTURE.md` and `DATABASE_SCHEMA.md` before changing anything.

## Priorities (in order)
1. Security
2. Scalability
3. Modularity and configurability
4. Workflow consistency
5. AI integration
6. Mobile first and offline
7. Multi-tenant readiness

## Rules
- **No isolated modules.** Every feature must use the shared services: search, permissions, workflow engine, notifications, reporting, AI and C-OS Drive.
- **Every object is linked.** No document, form, RAMS, risk assessment, ITP, permit, inspection, asset, photo, drawing, contract, supplier, employee, training record or workflow may exist on its own. It must be searchable, reportable, configurable and readable by AI through the common data model.
- **Customer-neutral.** Never hard-code a customer, company or person. Customers enter their own company details.
- **No copied content.** Templates and guidance are original Construction-OS content. Use third-party products only to identify gaps, never as a source of text.
- **Honest status.** Mark features ✅ live, 🟡 partial or 🔜 planned. Never describe something as built until it is tested.
- **Secrets stay out of the repository.** Keys, passwords and personal email addresses go in Cloudflare secrets, never in code. This repository is public.
- **Plans are enforced on the server.** Storage, logins and subscription state are checked in `_worker.js`; the app only explains them.

## How the code is built
- `index.html` is a single-file build. Add features as self-contained `<script>` blocks that wrap existing functions (for example `vHome`, `render`, `wtShow`) rather than editing deep inside old code.
- `_worker.js` is the API. New routes go inside `api()`; check permissions with `rank(me)` and `accWrite()`.
- Keep every view registered in `SEC_ADD`, `SEC_V`, `VIEW_MOD`, `PARENT` and `APPS` so search, menus, help and tours find it.

## Before every push
Run the regression suite with `tests/run.sh` – GitHub Actions runs every test listed in `tests/ci_tests.txt`; add new tests there, not in the workflow file (`web_all`, `acc_api`, `core_test`, `web_roles`, `doclib_test`, `nav_test`, `sheq_test`, `rams2_test`, `render_test`, `menu_test`, `dc_test`, `hseq_test`) on a fresh server. All must pass.

Push to the `staging` branch, not `main`. GitHub Actions (`.github/workflows/tests.yml`) runs the same checks and publishes to `main` – which the live sites build from – only when every check passes.

Commit messages describe the change in plain words.
