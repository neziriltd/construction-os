# Construction-OS™ – completeness audit, duplicates and billing

Audit date: 19 December 2026. Status marks: ✅ live and tested · 🟡 partial · 🔜 planned.
Nothing in this report is described as working unless an automated check proves it.

## 1. Repository audit

| What | Count | How it was checked |
|---|---|---|
| Files in the repository | 250 | `git ls-files` |
| Main app (`index.html`, single-file build) | 4.27 MB | Same file is published to both websites and the Claude version |
| Server (`_worker.js`) | 294 KB, 56 top-level API areas | `node --check` in every CI run |
| Views registered for search, menus and help (`SEC_ADD`) | 758 entries | `tests/dupes_ui.js` |
| Menu items at run time | 228 | `tests/dupes_ui.js` |
| Registers (forms and logs, `REG`) | 104 | `tests/dupes_ui.js` |
| Database tables (D1) | 18 | `audit_log auth_session auth_user blobmeta blobs docs event kv link org org_member pay_event project rate record record_version tr workflow_step` |
| Automated checks run before every release | 27 browser and API tests + secret scan + duplicate audit | `.github/workflows/tests.yml` |

## 2. Duplicate detection

Two automated checks now run on every push (`tests/dupes.js` in CI, `tests/dupes_ui.js` in the regression suite).
Nothing is deleted automatically: they only report, and the release stops if a real duplicate appears.

| Looked for | Method | Found | Verdict |
|---|---|---|---|
| Duplicate files | SHA-256 of every file over 64 bytes | 0 | ✅ none |
| Same-named files | Lower-case base names | 11 names | ✅ intentional: video + its poster image (8), `leaflet.css` + `leaflet.js`, one `README` per template and knowledge folder |
| Views wired to two different screens | `S.view === …` handlers | 0 | ✅ none |
| App-grid ids registered twice | `APPS` | 0 | ✅ none |
| Registers defined twice | `REG.x = {n:…}` | 0 | ✅ none |
| Search / help entries registered twice | `SEC_ADD` at run time | 0 | ✅ none |
| Menu entries shown twice (same group or across groups) | `sideItems()` at run time | 0 of 228 | ✅ none |
| Two registers with the same name | `REG` names at run time | 0 of 104 | ✅ none |
| API routes handled twice | `if (r === …)` in `_worker.js` | 2 (`v1`, `me`) | ✅ intentional: the rate limiter reads `v1` before the API does; `me` is answered by the account API and by the organisation API on separate paths |
| Database tables created twice | `CREATE TABLE` names | 0 | ✅ none |
| Duplicate subscriptions | Server check before checkout | — | ✅ prevented: a second checkout for a live subscription is refused (`409 already_subscribed`) |
| Duplicate payment events | Stripe event id claimed atomically in D1 (`pay_event`) | — | ✅ prevented: repeats are acknowledged and ignored |
| Duplicate charges from double clicks | Idempotency key on every Stripe call | — | ✅ the same Stripe page is returned |

**Consolidated:** nothing needed consolidating – no confirmed duplicates were found.
**Migrations:** one new table, `pay_event`, created automatically on first use. Earlier processed event ids kept in the old `stripe_seen` list are still honoured.

## 3. C-OS Billing & Subscriptions

Where to find it: **Plan, billing & storage** (`plans`) for each company · **Card payments (Stripe)** (`pvpay`, Administration) for the Construction-OS owner.

### Payment methods

Payments are collected on Stripe's own hosted page, so card numbers never reach Construction-OS.
Which methods a customer sees depends on what the owner switches on in Stripe and on the customer's country and currency.

| Method | Status | Note |
|---|---|---|
| Visa, Mastercard, American Express, debit and credit cards | ✅ | Tested end to end against a Stripe stand-in; live test needs the owner's Stripe keys |
| Apple Pay, Google Pay, Link | 🟡 | Offered by Stripe's page once switched on in Stripe → Settings → Payment methods; not testable without a real Stripe account and device |
| Bacs Direct Debit (UK), SEPA Direct Debit (EU), ACH (US) | 🟡 | Same; "waiting to clear" and "bank payment cleared / failed" are handled and tested |
| PayPal, Klarna, other local methods | 🟡 | Where Stripe allows them for subscriptions in that country |
| Bank transfer / invoice | ✅ | Existing "Invoice" billing for any customer |
| GoCardless | 🔜 | Needs a GoCardless account and keys |
| Clearpay | 🔜 | Not offered by Stripe for subscriptions; needs a separate agreement |
| Open Banking / Pay by Bank | 🔜 | Needs a provider account |

### Subscription features

| Feature | Status | Where |
|---|---|---|
| Plans, prices, currencies, add-ons, offers set by the owner | ✅ | `plans` (provider) |
| Monthly and yearly billing, months free on yearly | ✅ | |
| Free trial | ✅ | `trial` plan |
| Promotion codes at checkout (owner switch) | ✅ | `pvpay` → Settings |
| VAT / sales tax worked out by Stripe Tax (owner switch) | ✅ | `pvpay` → Settings |
| Activation only from Stripe's signed event – never from the return page | ✅ | tested |
| Automatic renewal and paid-until date | ✅ | |
| Upgrade (difference charged now) and downgrade (credit to next invoice) | ✅ | `plans` → Change plan |
| Cancel at end of period and reactivate (company owner only) | ✅ | `plans` |
| Invoices with VAT, link and PDF; CSV statement download | ✅ | `plans` → Invoices & statements |
| Update payment method | ✅ | Stripe billing portal |
| Failed-payment recovery: Stripe retries, customer and owner see it | ✅ | |
| 3-D Secure / bank confirmation request shown to the customer | ✅ | |
| Refunds – owner only, capped at what is left, idempotent, logged | ✅ | `pvpay` → customer → 🧾 → Refund |
| Chargebacks and card-network fraud warnings recorded and listed | ✅ | `pvpay` → Money |
| Revenue per currency: last 30 days, 12 months, monthly recurring, refunded, outstanding | ✅ | `pvpay` → Money |
| Per-seat quantity billing | 🔜 | Plans carry seat limits; seats are sold as add-on packs |
| Usage-based, per-project, quarterly and custom periods | 🔜 | |
| Credit notes as separate documents | 🔜 | Refunds appear on the Stripe invoice |
| Payment reminders and expiry notices by email | 🟡 | Stripe emails customers when switched on in Stripe; Construction-OS emails need `RESEND_API_KEY` |

### Marketplace billing

| Feature | Status |
|---|---|
| Supplier commissions, payouts, featured listings, order payments, marketplace fee reports, marketplace disputes | 🔜 – needs a Stripe Connect platform account, supplier agreements and keys from the owner. The marketplace (`shop`) today lists suppliers and raises orders; no money passes through it. |

## 4. Payment security

| Requirement | Status |
|---|---|
| Provider-hosted collection, no card data stored | ✅ |
| Webhook signature (HMAC SHA-256, 5-minute window, constant-time compare) | ✅ forged and replayed events refused in tests |
| Each event processed once (atomic database claim, retried safely if processing fails) | ✅ |
| Idempotency keys on checkout, plan change, cancel and refund | ✅ |
| Duplicate-subscription block | ✅ |
| Refund control (owner only, amount cap, reason recorded) | ✅ |
| Chargeback and fraud-warning handling | ✅ recorded and shown; answering a chargeback is done in Stripe |
| Access: company admin for invoices and plan change, company owner for cancel, platform owner for refunds | ✅ |
| Financial audit trail | ✅ per-customer billing log + company audit log |
| Stripe Radar fraud screening | 🟡 Stripe's own, on by default in Stripe |

## 5. Payment tests (`tests/bill_test.js`, 52 checks, in CI)

Run against a stand-in for Stripe that answers like Stripe and honours idempotency keys.
Live sandbox testing needs the owner's Stripe test keys in Cloudflare.

| Spec test | Result |
|---|---|
| 1 Successful card payment | ✅ |
| 2–4 Apple Pay, Google Pay, PayPal | 🟡 shown by Stripe's page; needs a real Stripe test account |
| 5 Direct Debit authorisation and clearing | ✅ (clearing events) |
| 6 Renewal | ✅ |
| 7 Failed payment | ✅ |
| 8 Retry | ✅ |
| 9 Cancellation (and reactivation) | ✅ |
| 10 Upgrade | ✅ |
| 11 Downgrade | ✅ |
| 12 Refund (and admin refused, over-refund refused) | ✅ |
| 13 Duplicate webhook delivery | ✅ |
| 14 Duplicate payment prevention | ✅ |
| 15 Expired payment method | 🟡 arrives as a failed payment (tested); card update via Stripe portal |
| 16 Invalid authentication (forged / replayed signature, 3-D Secure request) | ✅ |
| 17–18 Supplier commission and payout reconciliation | 🔜 marketplace billing not built |
| 19 VAT | ✅ Stripe Tax switched on per owner setting; VAT shown per invoice |
| 20 Multi-currency | ✅ charged in the customer's currency (EUR in the test) |

## 6. Where each feature is

| Feature | Open it from |
|---|---|
| C-OS CAD (2D drafting, DXF) | Apps → C-OS CAD (`cadlist`) |
| 3D models / BIM | Apps → 3D BIM models (`bim`) |
| Take-off → procurement | Apps → Take-off (`takeoff`) |
| PDF Tools | Apps → PDF Tools (`pdftools`), or 📕 on any PDF in Drive |
| Drawings & PDFs | Drawings & PDFs (`drawings`) |
| C-OS Docs Review | Home → C-OS Docs Review (`docsreview`) |
| Handover AI (required vs received) | C-OS Docs Review → Handover tab |
| RAMS review and builder | C-OS HSEQ (`doclib`) |
| C-OS Drive (folders, ZIPs, OCR search) | C-OS Drive (`drive`) |
| Marketplace | Marketplace & procurement (`shop`) |
| Subscriptions, invoices, change plan, cancel | Plan, billing & storage (`plans`) |
| Card payments set-up, money, refunds | Administration → Card payments (`pvpay`) |
| System health | Administration → System health (`health`) |

## 7. Owner actions still needed

1. Stripe: create the account, add `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` as Cloudflare secrets, add the webhook with the events listed on the Card payments page, switch on the payment methods wanted, and Stripe Tax if VAT should be automatic.
2. Stripe Connect (only for marketplace commissions and payouts).
3. GoCardless account and keys (only if Direct Debit through GoCardless is wanted instead of Stripe's).
4. Earlier items: AI key, R2 storage bindings, `RESEND_API_KEY` + `MAIL_FROM`, Microsoft / Google app codes, Semgrep sign-in, HawkScan key.

## 8. Not complete

Construction-OS is **not** 100 % complete. Open items: marketplace billing, per-seat and usage billing, credit notes, GoCardless, items K-02, T-02, M-01, U-01, S-01, P-01 in `docs/FEATURE_REGISTER.md`, and every 🟡 above that needs the owner's accounts to test live.
