# 9. Setup

## Run it locally
```bash
git clone https://github.com/neziriltd/construction-os.git
cd construction-os/tests
npm install            # Playwright and test tools
bash fresh.sh          # starts a fresh local server on port 8796 with an empty database
```
Open `http://localhost:8796`. `fresh.sh` creates a throw-away owner login for testing only.

## Deploy a customer (Cloudflare Pages)
1. Create a Pages project from the repository (`main` branch, no build command).
2. Bind **D1** as `DB`; bind **R2** as `DRIVE` (and `BACKUP` for off-site backups).
3. Add secrets in Cloudflare – never in the repository: `SETUP_CODE`, and as needed `ANTHROPIC_API_KEY`, `RESEND_API_KEY` + `MAIL_FROM`, `TWILIO_*`, `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET`, `SENTRY_DSN`, Microsoft / Google sign-in values.
4. Open the site, enter the setup code, create the owner login, enter the company details.

Full guide: the *Deploying* section of [`README.md`](../../README.md).
