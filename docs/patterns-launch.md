# Pattern store: setup and launch

Patterns are sold at `/patrones` with Mercado Pago and delivered by email as a PDF.
Free patterns are listed on the same page and downloaded directly.
Two switches in `src/data/patterns.ts` control the launch:

- `patternsPublished` links the section and shows the free patterns.
- `patternSalesOpen` lists the patterns for sale. Before that, they can only be opened by their address, for testing.

## Free patterns

They need no credentials, so they can be launched before the paid ones:

1. Copy the PDF to `public/patrones-gratis/`, e.g. `corazon.pdf`, and its photo to `public/images/patrones/`.
2. Add an entry to `freePatterns` in `src/data/patterns.ts`, with `file: "/patrones-gratis/corazon.pdf"`.
3. Set `patternsPublished` to `true`. The sale can stay closed.

## How a sale works

1. The buyer enters an email and is sent to Mercado Pago. The server sets the price.
2. Mercado Pago notifies `/api/mercadopago/webhook`. The signature is checked and the payment is read from its API.
3. If it is approved and covers the price, the PDF is emailed and a marker `entregas/<payment id>.json` is stored, so it is sent once.
4. If anything fails, the webhook answers with an error and Mercado Pago notifies again later.

No sale can start while a credential or the pattern's PDF is missing.

## One-time setup

### 1. Domain

Buy it, connect it in Vercel (Project > Settings > Domains) and set `NEXT_PUBLIC_SITE_URL`.

### 2. Email (Resend)

Add the domain in Resend, create the DNS records it shows, wait until it is verified and create an API key.

### 3. PDFs (Vercel Blob)

In Vercel, open Storage, create a Blob store with **private** access and connect it to the project.

### 4. Payments (Mercado Pago)

In "Tus integraciones", create a Checkout Pro application and:

- copy its access token;
- in Webhooks, set `https://<domain>/api/mercadopago/webhook`, select the **Pagos** event and copy the secret key.

Keep the account option to receive **one purchase with two payment methods** turned off. It is off by default.
With it on, each half arrives as a separate payment that does not cover the price, and the PDF is not sent.

Use the test credentials first. Test and production have separate tokens and webhook URLs: fill in both.

### 5. Environment variables

Set them in Vercel (Project > Settings > Environment Variables) and redeploy. Never commit them: the repository is public.

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://<domain>` |
| `MERCADOPAGO_ACCESS_TOKEN` | Access token of the application |
| `MERCADOPAGO_WEBHOOK_SECRET` | Secret key from the Webhooks screen |
| `RESEND_API_KEY` | Resend API key |
| `PATTERNS_EMAIL_FROM` | `Tita Crochet <patrones@<domain>>` |

Vercel adds the Blob credentials when the store is connected.

## Adding a pattern for sale

1. Upload the PDF to the Blob store, in the folder `patrones/`. Keep it under 15 MB: many inboxes reject larger messages.
2. Add the photos to `public/images/patrones/`.
3. Add an entry to `patterns` in `src/data/patterns.ts`, with `pdf` set to the uploaded path.

Never put a PDF that is for sale in `public/` or in the repository: anyone could download it.
Do not change the slug of a pattern that was already sold, or delete its entry, while payments may be pending.

## Before launch

- [ ] Upload any PDF as `patrones/patron-de-prueba.pdf` and buy the test pattern at `/patrones/patron-de-prueba`, signed in to Mercado Pago with a **test buyer** account.
- [ ] The email arrives, with the PDF, and is not in spam.
- [ ] In Mercado Pago, the notification shows a 200 answer.
- [ ] Switch to the production credentials, token and webhook secret, and repeat with a real payment.
- [ ] Load the real patterns, then set `patternsPublished` and `patternSalesOpen` to `true`. The test pattern disappears by itself.

## If a buyer did not get the email

Ask for the payment number and check, in this order:

1. Mercado Pago: the payment is approved, and what the webhook answered.
   - 401: the webhook secret is wrong.
   - 500: see the Vercel logs, filtered by `[patrones]`. They are kept for 1 hour on the Hobby plan and 1 day on Pro.
   - 200 and no email: the payment was not approved yet or did not cover the price, e.g. it was split in two.
2. Resend: the email was delivered, or bounced because the address was misspelled. Send it again by hand.

The "Simular" button in Mercado Pago sends a payment that does not exist, so a 500 answer is expected there.
It still proves that the secret is right: a wrong one answers 401.
