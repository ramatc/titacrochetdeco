/*
 * Site-wide content and links. Edit copy here, not inside components.
 */
import { bouquetPage } from "@/content/bouquet";
import { patternsPage } from "@/content/patterns";
import { bouquetBuilderLinked } from "@/data/bouquet";
import { patternsPublished } from "@/data/patterns";
import { siteUrl } from "@/lib/site-url";

export const site = {
  name: "Tita Crochet",
  shortName: "TITA",
  /** Base URL, configured through NEXT_PUBLIC_SITE_URL (see src/lib/site-url.ts). */
  url: siteUrl,
  locale: "es_AR",
  language: "es-AR",
  title: "Tita Crochet | Amigurumis, flores y regalos tejidos a crochet",
  description:
    "Ramos de flores, amigurumis y regalos personalizados tejidos a crochet en Buenos Aires. Elegí tu pieza, pedila por Instagram y te la enviamos a todo Argentina.",
  /** Short brand description, reused by the Organization schema. */
  about:
    "Taller de crochet en Lomas del Mirador, Buenos Aires. Ramos y flores tejidas, amigurumis, piezas para bebés y regalos personalizados hechos a mano, con pedidos por Instagram y envíos a todo Argentina.",
  location: "Lomas del Mirador, Buenos Aires",
  /** Public location only: no street, postal code or phone. */
  address: {
    locality: "Lomas del Mirador",
    region: "Buenos Aires",
    country: "AR",
    countryName: "Argentina",
  },
  shipping: "Envíos a todo el país",
  logo: "/brand/logo-tita.png",
  /** Rabbit isotype shown next to the wordmark. Set to null to hide it. */
  isotype: "/brand/isotipo.png" as string | null,
} as const;

export const instagram = {
  handle: "titacrochetdeco",
  profileUrl: "https://www.instagram.com/titacrochetdeco/",
  /**
   * Direct-message link. Instagram does not support pre-filled DM text via
   * URL, so the inquiry flow copies a message to the clipboard first and
   * then opens this link (see src/lib/inquiry.ts).
   */
  directUrl: "https://ig.me/m/titacrochetdeco",
} as const;

/** Site credit shown in the footer. */
export const developer = { name: "ramatc", url: "https://ramatc.vercel.app/" } as const;

export type NavItem = { label: string; href: string };

/** The bouquet builder is linked only once it is launched. */
const builderNav: NavItem[] = bouquetBuilderLinked
  ? [{ label: bouquetPage.navLabel, href: bouquetPage.path }]
  : [];

/** The pattern store is linked only once it is launched. */
const patternsNav: NavItem[] = patternsPublished
  ? [{ label: patternsPage.navLabel, href: patternsPage.path }]
  : [];

export const mainNav: NavItem[] = [
  { label: "Catálogo", href: "/catalogo" },
  { label: "Ramos y Flores", href: "/catalogo/ramos-y-flores" },
  ...builderNav,
  { label: "Amigurumis", href: "/catalogo/amigurumis" },
  { label: "Baby", href: "/catalogo/baby" },
  { label: "Combos", href: "/catalogo/combos" },
  { label: "Personalizados", href: "/catalogo/personalizados" },
  ...patternsNav,
  { label: "Sobre Tita", href: "/#sobre-tita" },
];

export const footerNav: NavItem[] = [
  { label: "Catálogo", href: "/catalogo" },
  { label: "Ramos y Flores", href: "/catalogo/ramos-y-flores" },
  ...builderNav,
  { label: "Amigurumis", href: "/catalogo/amigurumis" },
  { label: "Personalizados", href: "/catalogo/personalizados" },
  ...patternsNav,
  { label: "Preguntas frecuentes", href: "/#preguntas-frecuentes" },
  { label: "Sobre Tita", href: "/#sobre-tita" },
  { label: "Instagram", href: instagram.profileUrl },
];
