# Feature: TITA brand identity and type system

Objective: evolve the existing visual identity (no redesign) to match the new logos and Instagram accounts.
Branch: `main` (owner's rule: no branches; push only after the owner tests locally). Delivery: `ask-on-risk`.
Checks: `npm test`, `npm run lint`, `npx tsc --noEmit`, `npm run build`, screenshots at 360/390/768/1024/1280/1440.

## Specs
Quoted from the owner's brief (2027-01-02).
- S1 Type: "**Fraunces:** títulos principales, títulos de secciones y elementos editoriales." "**DM Sans:** textos descriptivos, navegación, botones, precios, formularios y componentes interactivos." H1 Fraunces 700; H2 Fraunces 600–700; H3 "Fraunces o DM Sans según contexto" 600; "Nombres de productos" DM Sans 600; "Texto general" 400; "Botones" 500–600; "Navegación" 500; "Precios" 600. "Centralizar estas decisiones mediante variables y tokens reutilizables." Use `next/font`.
- S2 Hero: keep "Pequeñas cosas, tejidas para quedarse."; "Peso inicial de 700"; "Estilo normal, evitando la cursiva excesiva"; "Tamaño desktop aproximado de 64–80 px"; "Tamaño mobile aproximado de 40–48 px"; `clamp()`; "No aumentar el tamaño del hero innecesariamente"; keep images, copy and CTAs.
- S3 Palette: Marfil #F5F1E8 "Fondos principales"; Carbón #24221F "Tipografía y contraste"; Arena #D8C9B8 "Fondos secundarios y separadores"; Rosa empolvado #C6A19E "Acentos de TITA Crochet"; Verde salvia #A0AC96 "Acentos de TITA Patterns"; Verde bosque #304C3E "Botones y acciones principales". "Utilizar los colores secundarios con moderación." Accessible contrast.
- S4 Logo: official TITA.svg, TITA-Crochet.svg, TITA-Patterns.svg. "La navegación principal y el footer deberían utilizar el logo de la marca madre TITA. Las variantes Crochet y Patterns podrán utilizarse en sus respectivos contextos cuando aporten claridad." Trim empty space through the viewBox, never distort.
- S5 Rest of the site, after the hero is approved: "Página principal. Catálogo. Tarjetas de productos. Detalles de productos. Pedidos personalizados. Constructor de ramos. Sección de patrones. Sobre Tita. Navegación y footer." "No utilizar Fraunces en controles, selectores de cantidades, precios o formularios."
- S6 Avoid: "Estética genérica de IA. Exceso de cursivas. Gradientes innecesarios. Sombras exageradas. Elementos decorativos sin propósito. Aspecto excesivamente infantil. Abuso de bordes redondeados. Mezcla innecesaria de familias tipográficas. Fotografías artificiales".
- S7 Responsive and accessible: title legibility, natural line breaks, no horizontal overflow, visible CTAs, logo proportion, contrast, keyboard navigation, focus states, font loading. "Evitar reducir excesivamente los tamaños de letra para solucionar problemas de layout."
- S8 Do not change: functionality, business logic, products, prices, data, bouquet builder behavior, Instagram order flows, SEO, heading semantics. "No instalar dependencias innecesarias." "No publicar ni hacer deploy automáticamente."
- S9 Two stages: stage 1 = type system, logo, hero, with before/after screenshots for approval; stage 2 = everything else, only "Una vez aprobada la primera etapa". Changes documented and ready for review.

## Tasks
- [x] T1 Stage 1: tokens, fonts, logo, hero, navigation type (S1–S4, S7) — inline, approved by the owner
- [x] T2 Stage 2, functional type: product names and prices 600, no Fraunces in the bouquet builder's prices, controls, card or summary, nor in the home countdown if it reads as data (S1, S5)
- [x] T3 Stage 2, editorial pages: title scales (product, catalog, patterns, sections), category names at 360/768, TITA Patterns logo and sage accent on `/patrones` (S4, S5)
- [x] T4 Stage 2, leftovers outside CSS: old hexes in `opengraph-image.tsx` and `lib/bouquet/export-image.ts`, hard-coded rgb shadows; keyboard and focus pass on every page (S3, S7)

## Log
- L1 2027-01-02 Owner's request: the brief quoted in S1–S9.
- Audit: one token file (`globals.css`, Tailwind v4 `@theme`), one `.display` class for all titles, no per-page fonts. Instrument Serif 400 was the only serif, so weights never varied. Italic appeared in the hero and three quotes.
- The repo's `logo-tita.svg` has the same path data as the official `TITA.svg`, already trimmed by viewBox; kept. The Crochet and Patterns files come from the owner's `TITA-Brand-Kit.zip` and are not in the repo yet.
- Dusty rose and sage fail text contrast on ivory, so they stay decorative; `clay` is a darkened dusty rose (5.7:1).
- Fraunces ships with its `opsz` axis: 67 KB versus 36 KB without it. It gives large titles the contrast of the logo. No italic is loaded. Total font transfer went from 54 KB to 102 KB.
- L2 2027-01-02 Owner, on stage 1: "Aprobado".
- Stage 2: fluid title scale in tokens (`text-page`, `text-detail`, `text-feature`, `text-section`); names and prices at 600; no Fraunces in the builder's controls or prices. Kept in Fraunces on purpose: step titles, the home countdown (it is the section title) and the bouquet card text (printed piece, not a control).
- `/patrones` carries the TITA Patterns logo (`logo-tita-patterns.svg`, viewBox trimmed) from `md` up and a pale sage band. TITA-Crochet.svg is not used: the parent logo already covers the crochet side.
- Checks: build, lint, tsc, 118 tests; no horizontal overflow at 320/360/390/768/1024/1440 on home, catalog, product, builder and patterns; builder walked through to the summary at 390 and 1280; focus ring visible on the first 25 tab stops of home, catalog, builder and patterns.
- Not covered: the share image title still uses the default `next/og` font (Fraunces would need a font file in the repo); pattern detail and purchase pages were not checked visually.
- Next: owner tests locally, then commit and push.
- 2027-01-02 Stages 1 and 2 published (`322e4a0`). Owner then asked: "Corregi la imagen para compartir que me dijiste". The share image now uses Fraunces and DM Sans from static TTFs in `src/assets/fonts/`.
