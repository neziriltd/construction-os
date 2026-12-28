# 5. API

The API lives in `api()` inside `_worker.js`. Every route checks the session and permissions (`rank(me)`, `accWrite()`), is rate-limited and returns JSON.

## Main routes (`/api/…`)
| Area | Routes |
|---|---|
| Sign-in | `login`, `logout`, `signout-all`, `me`, `mfa`, `passkey`, `password`, `recover`, `recovery`, `sessions` |
| Single sign-on | `oauth/*`, `ms`, `google`, `sso`, `ssoset`, `scimset` (🔜 SCIM) |
| Data | `doc`, `all`, `changes`, `blob`, `share`, `qr`, `catalog` |
| Core API | `core` → `/api/core/v1` – versioned records, workflow definitions and transitions, API keys |
| Owner and plans | `config/main`, `plan`, `policy`, `lockdown`, `maint`, `backup`, `status`, `setup` |
| Licences and billing | `license/*`, `licenses`, `billing`, `stripe`, `stripe/webhook`, `support` |
| Portals | `portal/*`, `supjoin/*`, `gov` |

## Conventions
- New routes go **inside `api()`**; check permissions first, validate every input, return `{error}` with a plain-words message.
- Plans, storage, seats and subscription state are enforced **here**, never only in the app.
- The core API (`/api/core/v1`) is the stable, versioned surface for integrations: breaking changes need a new version.
- Webhooks (Stripe) verify their signature before reading the body.
