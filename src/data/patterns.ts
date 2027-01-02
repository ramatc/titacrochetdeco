import type { FreePattern, Pattern } from "@/types/pattern";

/*
 * Crochet patterns: `patterns` are sold, `freePatterns` are downloaded by anyone.
 * Steps to add one in docs/patterns-launch.md.
 */

/**
 * Launch switch. While `false` the section is not linked from the site and is
 * hidden from search engines, but it can be opened at /patrones for testing.
 */
export const patternsPublished = false;

/**
 * Sale switch. While `false`, a published section only lists the free patterns;
 * the ones for sale can still be opened by their address to test a purchase.
 */
export const patternSalesOpen = false;

/** For sale, with the PDF in the private Blob store. Do not change the slug of a sold pattern: pending deliveries look it up here. */
export const patterns: Pattern[] = [
  {
    slug: "patron-de-prueba",
    name: "Patrón de prueba",
    headline: "Patrón de prueba",
    description: "Entrada de ejemplo para probar la compra completa. No es un patrón real.",
    price: 100,
    level: "Principiante",
    images: [{ alt: "Patrón de prueba" }],
    pdf: "patrones/patron-de-prueba.pdf",
    draft: true,
  },
];

/** Free, with the PDF in public/patrones-gratis/. Never put a PDF that is for sale there. */
export const freePatterns: FreePattern[] = [
  {
    slug: "patron-gratis-de-prueba",
    name: "Patrón gratis de prueba",
    level: "Principiante",
    image: { alt: "Patrón gratis de prueba" },
    file: "/patrones-gratis/patron-gratis-de-prueba.pdf",
    draft: true,
  },
];
