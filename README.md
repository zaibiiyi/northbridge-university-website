# Northbridge University Certificate Services — Deployable Website

Static frontend (`public/`) + Cloudflare Pages Functions API (`functions/api/`) + Cloudflare D1 (`schema.sql`).
Target repo: `zaibiiyi/northbridge-university-website`. Payment checkout (already live, Paddle-approved domain):
https://zaibiiyi.github.io/pakgulf-tools/forgebridge/checkout.html

## What is included
- Homepage: hero “Your Experience. Certified for Your CV.”, trade search (results below search bar, sample hides while searching), sample certificate + transcript stacked, green Verify Certificate, Quick Certificates white list (43 = 34 main trades + 9 Quality), 10 shown + See More.
- Exam: free, exactly 20 medium sample questions, random per attempt, server-side grading (70% pass), fail = re-exam with new questions, no certificate/email/payment on fail.
  NOTE: question bank here is a 60-template sample bank per trade — replace with the full 159-pathway / 10,991-question bank before live launch.
- Pass: name + email + phone → Issue Certificate → immediate DEMO / PREVIEW ONLY watermarked certificate preview, download locked.
- Fee USD 9.99 is shown ONLY after tapping GET MY CERTIFICATE, then redirects to the GitHub Paddle checkout with `?cert=&email=`.
- Verify by certificate number (backend/D1 only). Retrieve by certificate number shows watermarked preview/status; payment/download requires matching Issue-Certificate email; paid shows Payment Already Paid.
- Brevo email: congratulations email via `https://api.brevo.com/v3/smtp/email`, sender Northbridge University Certificate Services <admin.support089@gmail.com>, key only from env `BREVO_API_KEY`. Queued in `email_outbox` if key missing.
- Paddle webhook: `POST /api/webhooks/paddle` placeholder — returns 501 until `PADDLE_WEBHOOK_SECRET` is set; TODO verify Paddle-Signature HMAC on raw body before trusting events. Browser checkout success alone never unlocks download.
- DEMO/TEST labels remain; no worldwide/diploma/accreditation/licence claims. Official programs/contact/seal/signature still need university confirmation.

## Deploy steps
1. Push this folder to GitHub repo `zaibiiyi/northbridge-university-website` (branch `main`).
2. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → select the repo.
   Build command: (none) • Build output directory: `public`.
3. Create D1 database: `npx wrangler d1 create northbridge`, put the returned `database_id` in `wrangler.toml`
   (or bind in Pages project → Settings → Functions → D1 database bindings: variable `DB`).
4. Apply schema: `npx wrangler d1 execute northbridge --remote --file=schema.sql`
5. Set secrets (never commit): Pages project → Settings → Environment variables (Production, encrypted):
   `BREVO_API_KEY`, `PADDLE_WEBHOOK_SECRET`. Or CLI: `npx wrangler pages secret put BREVO_API_KEY`.
6. Deploy, open the `*.pages.dev` link, test: search → exam → pass → preview → GET MY CERTIFICATE → Paddle checkout opens.
7. Add Paddle webhook destination `https://<your-pages-domain>/api/webhooks/paddle` in Paddle dashboard,
   finish HMAC verification, then do ONE real test payment to prove webhook → paid → PDF email → download.
8. Custom domain (optional): Pages project → Custom domains. Request Paddle checkout domain approval for the new domain if checkout moves there.

## Local test
- Static only (API calls fall back to local demo logic): `python3 -m http.server 8000 -d public`
- Full Pages + Functions + D1 local: `npx wrangler pages dev public --d1 DB` (copy `.dev.vars.example` to `.dev.vars` and fill locally).
- Syntax check: `npm run check`

## Backup / records
Code backup = GitHub repo. Data/records backup = D1 (`npx wrangler d1 export northbridge --remote --output backup.sql` on a schedule).
Certificates, attempts, email outbox, payment events and verification logs are separate tables in `schema.sql`.
