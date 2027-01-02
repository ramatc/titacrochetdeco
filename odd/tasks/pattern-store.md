# Feature: Pattern store ("Patrones")

Objective: sell crochet patterns directly on the site with Mercado Pago and deliver the PDF by email after payment.
Branch: `main` (local commits, owner preference; no push until the user tests). Delivery: `ask-on-risk`. Tests: `npm test` (Vitest).

## Specs
- S1 "sumar un catalogo de patrones": listing at `/patrones`, detail at `/patrones/[slug]`, data in `src/data/patterns.ts`. Hidden (unlinked, `noindex`) until `patternsPublished` is on. Assumption: kept apart from the handmade pieces, which are still ordered by Instagram.
- S2 "que se puedan compra directamente desde la web por mercadopago": Checkout Pro. The server sets the price. No sale starts if the PDF or any credential is missing.
- S3 "una vez realizado el pago se mande al mail el patron mediante PDF": a signed webhook looks the payment up in the Mercado Pago API and emails the PDF only when it is approved and covers the price. One email per payment, even with repeated notifications; a failed delivery is retried.
- S4 PDFs are private (Vercel Blob), never under `public/` or in the public repository.
- S5 Email through Resend from the owner's domain, which is not bought yet ("De momento no tengo dominio, pero lo voy a comprarr"). Everything is set through environment variables.
- S6 "Agregar tmabien una seccion de patrones free": free patterns on `/patrones`, kept in a separate list from the ones for sale. Assumption: direct download, with no email or payment.

## Tasks
- [x] T1 (S2-S5) Checkout, webhook and delivery with tests — inline
- [x] T2 (S1, S2) Pages, purchase form, navigation, SEO — inline
- [x] T4 (S6) Free patterns section — inline
- [x] T3 (S1-S5) Launch guide, full checks, independent verification — inline + verifier

## Log
- L1 2027-01-02, original request: "Quiero sumar un catalogo de patrones, que se puedan compra directamente desde la web por mercadopago, y una vez realizado el pago se mande al mail el patron mediante PDF"
- L2 2027-01-02, user, on the email service: "De momento no tengo dominio, pero lo voy a comprarr". Resend chosen.
- L3 The webhook is set in the Mercado Pago panel, not through `notification_url`: only the former is documented as signed. Signature format taken from the official SDK (mercadopago 3.7.0).
- L4 No database: a private Blob marker per payment plus Resend's 24 h idempotency key prevent duplicate emails.
- Risk: item 2 (webhook authentication and credentials).
- L5 2027-01-02 Evidence: tests written first (RED: modules missing), then 100 tests, lint and build green. Production build run with Mercado Pago, Resend and Blob mocked at the network level: purchase without JavaScript, approved, repeated, pending, underpaid, foreign, unknown and forged notifications. Not tested against the real services: no credentials yet.
- L6 2027-01-02, user: "Agregar tmabien una seccion de patrones free"
- L7 2027-01-02 Independent verification of 8b75260: no way to get a paid PDF without paying, nothing blocking. Fixed: lenient email check, price type, Blob time limits, guide gaps. Accepted: a purchase split in two payment methods is not delivered automatically (account option, off by default, documented); a second email is possible only if the marker cannot be stored for over 24 h.
- L8 2027-01-02 Native review of a363e5e..cde4799 approved and acknowledged, no blockers. Fixed from its notes: separate sale switch, Resend error reason in the logs, webhook route tests, header label unchanged until the menu grows. Open: no automatic alert to the owner when a paid delivery keeps failing.
