import type { Pattern } from "@/types/pattern";

/*
 * Patterns sold as PDF. To add one, upload its PDF to the private Blob store
 * and add an entry here. Steps in docs/patterns-launch.md.
 */

/**
 * Launch switch. While `false` the section is not linked from the site and is
 * hidden from search engines, but it can be opened at /patrones for testing.
 */
export const patternsPublished = false;

/** Do not change the slug of a sold pattern: pending deliveries look it up here. */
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
