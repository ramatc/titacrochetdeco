# Feature: Bouquet builder ("Armá tu ramo")

Objective: interactive bouquet configurator at `/arma-tu-ramo` with live composed preview, estimated price and Instagram inquiry.
Branch: `main` (local commits, owner preference; no push until the user tests). Delivery: `ask-on-risk`. Tests: `npm test` (Vitest).

## Specs
- S1 Route `/arma-tu-ramo`. H1 "Un ramo, a tu manera." Lead: "Combiná tus flores favoritas, elegí los detalles y creá un regalo tan especial como la persona que lo recibe." Final CTA: "Consultar mi ramo". Access from header, mobile menu, flowers catalog and personalizados. Unlinked and `noindex` until assets and prices are approved.
- S2 Data in `src/data/bouquet.ts`: "Evitar que agregar una nueva flor requiera modificar el código del motor visual." Catalog prices are read from products, never duplicated. "No inventes productos comercializados, variantes disponibles ni precios."
- S3 Engine: deterministic ("una misma configuración debe producir la misma composición"), "Al agregar o quitar una flor, preservar tanto como sea posible las posiciones existentes", layered (back wrap, stems, flowers, complements, front wrap, ribbon, card), normalized coordinates, no excessive overlap, complements stay visible.
- S4 Price: ARS `es-AR`, itemized, "Si un producto no tiene precio disponible, no tratarlo como gratuito", labelled as estimate subject to availability and confirmation.
- S5 Stages: flowers (variants, quantities), wrap and ribbon, complements, optional card (recipient, message, signature, live preview, character count, Spanish characters, line breaks), summary.
- S6 Only approved styles are offered (classic until Tita confirms). Capacity is configurable.
- S7 Summary: copy the full detail and open Instagram; never assume prefilled DMs. Download PNG with only the bouquet and an optional discreet logo. Export error state.
- S8 Persistence: versioned localStorage, configuration only, drops removed/unavailable items, prices always from the current catalog, "empezar de nuevo" with confirmation. No personal data in URLs or analytics.
- S9 Printable card "que contenga únicamente la dedicatoria" with configurable physical size. "No inventar las dimensiones": disabled while the size is unset.
- S10 UX: two columns on desktop, mobile-first with compact sticky preview, expandable, bottom bar with price, safe areas, no horizontal overflow, keyboard, focus, reduced motion, text alternative.
- S11 Polish: starter combinations, undo/redo, optional manual editing (select, move, recolor, remove, auto-tidy).
- S12 No regressions in the existing catalog; lint and build pass.
- S13 MVP validation sprint: verify every feature with real tests and classify it "como completa, parcial, pendiente o defectuosa"; visual audit at "360, 390, 768 y 1440 píxeles"; fix defects; commercial inventory; launch checklist. "No agregues funcionalidades nuevas fuera del alcance acordado." "No realices un rediseño integral."

## Tasks
- [x] T1 (S2) Provisional transparent assets and `docs/bouquet-assets.md` — inline
- [x] T2 (S2-S4, S6) Data, engine, pricing with tests — inline
- [x] T3 (S5, S7, S8, S9) State, persistence, summary, card logic with tests — inline
- [x] T4 (S1, S5, S10) Route and UI — inline
- [x] T5 (S7, S9, S11) PNG export, print, presets, undo/redo, manual editing — inline
- [x] T6 (S1, S12) Navigation, SEO, browser checks — inline
- [x] T7 (S13) MVP audit, fixes and `docs/bouquet-mvp-report.md` — inline

## Log
- L1 2026-12-31, original request: the "TITA CROCHET — BOUQUET BUILDER" brief. Its binding strings are quoted in Specs. The user approved the plan with "Start the plan".
- L2 Owner unit prices already recorded in `odd/tasks/tita-catalog-site.md` (2026-10-11): girasol $11.000, tulipán $8.500, rosa $12.500, lavanda $3.000, Flor Shrek $14.000, margarita $7.000, Pascal $14.000. This corrects the plan, which said unit prices were missing.
- L3 Wrap, ribbon and card costs are unknown, so they are "a confirmar". Card size is unknown.
- L4 2026-12-31 Evidence: engine, pricing, storage, history and summary written test-first (38 tests). Headless Chrome run on desktop, 375 px and 320 px: presets, add/remove, drag, undo, card limits, PNG download, clipboard, reload, missing asset, export error, reset. With the launch switch temporarily on: header, mobile menu, catalog and personalizados links, sitemap, indexing, 90 mm test card printed as one page.
- L5 The switch stays off. Pending owner input is listed in `docs/bouquet-assets.md`.
- L6 2026-12-31, user: "MVP VALIDATION & POLISH" brief. "El objetivo de este sprint es dejar el personalizador estable, pulido y listo para producción."
- L7 Manual moves are now stored as an offset (`dx`, `dy`) from the automatic position, which alone decides the framing. Saved bouquets stay compatible: the fields are optional. Evidence in `docs/bouquet-mvp-report.md`.
- Risk: none (page unpublished; `InquiryButton` only gains an optional note, other callers unchanged).
