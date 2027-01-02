# Tita Crochet

Editorial web catalog for Tita Crochet. Shows the pieces and their prices and sends
every inquiry to Instagram. Handmade pieces have no cart or checkout by design; only the PDF
patterns in `/patrones` are paid online.

## Run

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm run lint
npm test        # bouquet builder and pattern store logic
```

## Editing content

| What | Where |
| --- | --- |
| Products, prices, sizes, featured pieces | `src/data/products.ts` |
| Categories (order = nav/filter order) | `src/data/categories.ts` |
| Home copy (hero, editorial, about, how to order) | `src/content/home.ts` |
| Links, Instagram, location, SEO defaults | `src/content/site.ts` |
| Instagram section photos | `src/data/instagram.ts` |
| Patterns (free and for sale), prices, launch switch | `src/data/patterns.ts` |
| Bouquet builder: flowers, wraps, complements, card, launch switch | `src/data/bouquet.ts` |

> Prices in `src/data/products.ts` are **example values**. Review them before launch.

### Photos

Every image is a `{ src?, alt }` object. While `src` is empty the site shows a labelled
"Foto pendiente" frame. To add a real photo:

1. Put the file in `public/images/...` (e.g. `public/images/productos/ramo-girasoles-1.jpg`).
2. Set `src: "/images/productos/ramo-girasoles-1.jpg"` on that image.

The first image of a product is its grid cover. `cardFormat` (`portrait`, `square`,
`wide`) controls how the piece sits in the editorial grids.

### Logo

The logo lives in `public/brand/`: `logo-tita.svg` (header and footer), `logo-tita-patterns.svg` (`/patrones`) and `logo-tita.png` (share card,
bouquet download and structured data). The browser icons in `src/app/` use its first letter.

### Type and color

Tokens live in `src/app/globals.css`. Fraunces (`.display`, `font-serif`) is for titles and quotes;
DM Sans is for everything people read through or operate, prices and forms included. Dusty rose
(`blush`) and sage are decorative: they do not reach text contrast, so use `clay` for small text accents.

### Instagram inquiries

Instagram does not support pre-filled DM text through a URL. "Consultar" buttons copy
a ready-made message (product name, price and link) to the clipboard and open
`https://ig.me/m/titacrochetdeco`. The logic lives in `src/lib/inquiry.ts`.

### Bouquet builder

`/arma-tu-ramo` is linked from the site while `bouquetBuilderLinked` is `true` in
`src/data/bouquet.ts`. It stays `noindex`, with an "En preparación" note, until
`bouquetBuilderPublished` is `true`. To add a flower, add its image to `public/images/ramo/` and an entry
to `elements`; the engine in `src/lib/bouquet/` needs no changes. Pending images, prices and
decisions are listed in [`docs/bouquet-assets.md`](docs/bouquet-assets.md).

### Pattern store

`/patrones` offers free patterns to download, and sells others with Mercado Pago: the PDF is emailed
once the payment is approved.
Two switches in `src/data/patterns.ts` launch the section (`patternsPublished`) and the sale (`patternSalesOpen`).
Setup, environment variables and launch checklist: [`docs/patterns-launch.md`](docs/patterns-launch.md).

## Structure

```
src/
  app/          routes: /, /catalogo, /catalogo/[categoria], /productos/[slug], /patrones, SEO files
  components/   layout/, home/, product/, catalog/, ui/
  content/      editable copy and site settings
  data/         products, categories, feed photos
  lib/          catalog queries, price formatting, inquiry messages, SEO helpers
  types/        shared types
```

Production: https://titacrochetdeco.vercel.app (deploys on every push to `main`).
The public base URL lives in one place, `src/lib/site-url.ts`, and defaults to the Vercel URL.
To move to a custom domain, set `NEXT_PUBLIC_SITE_URL` (e.g. `https://titacrochet.com.ar`) in the
Vercel project and redeploy: canonicals, sitemap, robots, JSON-LD and Open Graph all build
absolute URLs through `absoluteUrl()`, so no component needs to change.

## SEO

- Per-page metadata: `pageMetadata()` in `src/lib/seo.ts` (title, description, canonical, Open Graph, Twitter).
- Structured data: `src/lib/structured-data.ts` (Organization + WebSite on the home page, Product,
  CollectionPage and BreadcrumbList). No ratings, reviews, stock or SKUs.
- Category copy (H1, intro, editorial blocks, meta title/description): `src/data/categories.ts`.
- Product H1 and `<title>`: the `headline` field in `src/data/products.ts`.
- FAQ: `src/content/faq.ts`, visible content only (no FAQPage schema).
