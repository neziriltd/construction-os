# 3. Architecture

Detailed version: [`SYSTEM_ARCHITECTURE.md`](../../SYSTEM_ARCHITECTURE.md).

## In one picture
```
Phone · tablet · desktop · offline device
        │  index.html – one progressive web app (service worker, on-device store, sync queue)
        ▼
Cloudflare Pages Functions – _worker.js (API, logins, sessions, rate limits, plans, workflow engine)
        │
   D1 database · R2 file storage (C-OS Drive) · AI providers · Stripe · email / SMS
```

## Key decisions
| Decision | Why |
|---|---|
| One file app (`index.html`) built from self-contained `<script>` blocks | Loads anywhere, caches offline, each feature can be added or removed without touching old code |
| Server is one Worker (`_worker.js`) | Edge-fast, no servers to patch; every rule (plans, storage, logins) is enforced here |
| One deployment per customer | Isolated database and files – suits public sector and data residency; a shared control plane is 🔜 |
| Shared services (search, permissions, workflow, notifications, reporting, AI, Drive) | No isolated modules – every feature reuses them |
| Libraries bundled in `libs/` with recorded versions | Works offline; `tools/libs_check.js` proves what is shipped |

## Release path
`staging` branch → GitHub Actions runs every test on a fresh server → publishes to `main` → both Cloudflare sites build from `main` → devices pick up the new version on their next visit.
