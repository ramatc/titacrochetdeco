import type {
  Asset,
  BouquetElement,
  BouquetStyle,
  CardOptions,
  Preset,
  Ribbon,
  Wrap,
} from "@/types/bouquet";

/*
 * Bouquet builder options — single source of truth.
 *
 * Only list what Tita makes. A `null` price is shown as "a confirmar" and is
 * never added as zero. Images live in /public/images/ramo; the ones marked
 * `provisional` must be replaced before launch (see docs/bouquet-assets.md).
 */

/** Shows the links to the builder in the menu, home and catalog. */
export const bouquetBuilderLinked: boolean = true;

/**
 * Launch switch. While false the page shows an "En preparación" note, is
 * `noindex` and stays out of the sitemap. Turn it on once Tita approves
 * images and prices.
 */
export const bouquetBuilderPublished: boolean = false;

/** Most flowers in one bouquet, besides its single complement. */
export const maxFlowers = 8;

/** From this many flowers on, every flower in the bouquet costs `perFlower` less (ARS). */
export const flowerDiscount = { from: 3, perFlower: 1000 };

const image = (name: string, width: number, height: number): Asset => ({
  src: `/images/ramo/${name}.webp`,
  width,
  height,
  provisional: true,
});

const leaves = image("hojas", 480, 321);
const tulipLeaf = image("hoja-tulipan", 123, 480);

export const stemAsset = image("tallo", 28, 900);

/** Unit prices without a product were given by the owner on 2026-10-11. */
export const elements: BouquetElement[] = [
  {
    id: "girasol",
    kind: "flower",
    name: "Girasol",
    price: 11000,
    available: true,
    habit: "face",
    width: 235,
    anchor: { x: 0.5, y: 0.5 },
    foliage: { asset: leaves, width: 170, offset: 165 },
    variants: [
      { id: "amarillo", label: "Amarillo", singular: "girasol", plural: "girasoles", swatch: "#e2b007", available: true, asset: image("girasol", 474, 480) },
    ],
  },
  {
    id: "rosa",
    kind: "flower",
    name: "Rosa",
    productSlug: "rosa-individual",
    price: null,
    available: true,
    habit: "bud",
    width: 152,
    anchor: { x: 0.45, y: 0.92 },
    foliage: { asset: leaves, width: 150, offset: 150 },
    variants: [
      { id: "roja", label: "Roja", singular: "rosa roja", plural: "rosas rojas", swatch: "#b3172b", available: true, asset: image("rosa-roja", 406, 480) },
      { id: "bordo", label: "Bordó", singular: "rosa bordó", plural: "rosas bordó", swatch: "#6e1423", available: true, asset: image("rosa-bordo", 406, 480) },
      { id: "rosada", label: "Rosada", singular: "rosa rosada", plural: "rosas rosadas", swatch: "#eda3b9", available: true, asset: image("rosa-rosada", 406, 480) },
      { id: "fucsia", label: "Fucsia", singular: "rosa fucsia", plural: "rosas fucsia", swatch: "#cf2a7a", available: true, asset: image("rosa-fucsia", 406, 480) },
      { id: "naranja", label: "Naranja", singular: "rosa naranja", plural: "rosas naranja", swatch: "#e37c34", available: true, asset: image("rosa-naranja", 406, 480) },
      { id: "amarilla", label: "Amarilla", singular: "rosa amarilla", plural: "rosas amarillas", swatch: "#ecc94b", available: true, asset: image("rosa-amarilla", 406, 480) },
      { id: "blanca", label: "Blanca", singular: "rosa blanca", plural: "rosas blancas", swatch: "#f4f2ee", available: true, asset: image("rosa-blanca", 406, 480) },
      { id: "celeste", label: "Celeste", singular: "rosa celeste", plural: "rosas celestes", swatch: "#9dbde2", available: true, asset: image("rosa-celeste", 406, 480) },
      { id: "azul", label: "Azul", singular: "rosa azul", plural: "rosas azules", swatch: "#2d539c", available: true, asset: image("rosa-azul", 406, 480) },
      { id: "violeta", label: "Violeta", singular: "rosa violeta", plural: "rosas violetas", swatch: "#7d54a6", available: true, asset: image("rosa-violeta", 406, 480) },
    ],
  },
  {
    id: "margarita",
    kind: "flower",
    name: "Margarita",
    price: 7000,
    available: true,
    habit: "face",
    width: 190,
    anchor: { x: 0.5, y: 0.5 },
    foliage: { asset: leaves, width: 110, offset: 150 },
    variants: [
      { id: "blanca", label: "Blanca", singular: "margarita", plural: "margaritas", swatch: "#f4f2ee", available: true, asset: image("margarita", 456, 480) },
    ],
  },
  {
    id: "lavanda",
    kind: "flower",
    name: "Lavanda",
    price: 3000,
    available: true,
    habit: "spike",
    width: 74,
    anchor: { x: 0.35, y: 0.95 },
    variants: [
      { id: "violeta", label: "Violeta", singular: "lavanda", plural: "lavandas", swatch: "#5f4a9c", available: true, asset: image("lavanda", 162, 480) },
    ],
  },
  {
    id: "florcita",
    kind: "flower",
    name: "Florcita",
    price: null,
    available: true,
    habit: "face",
    width: 92,
    layer: 60,
    anchor: { x: 0.5, y: 0.5 },
    variants: [
      { id: "blanca", label: "Blanca", singular: "florcita blanca", plural: "florcitas blancas", swatch: "#f4f2ee", available: true, asset: image("florcita-blanca", 453, 480) },
    ],
  },
  {
    id: "flor-shrek",
    kind: "flower",
    name: "Flor Shrek",
    productSlug: "girasol-sonriente",
    price: null,
    available: true,
    habit: "bud",
    width: 225,
    anchor: { x: 0.5, y: 0.6 },
    foliage: { asset: leaves, width: 165, offset: 160 },
    variants: [
      { id: "verde", label: "Verde y amarillo", singular: "Flor Shrek", plural: "Flores Shrek", swatch: "#8fae3a", available: true, asset: image("flor-shrek", 480, 462) },
    ],
  },
  // Last flower: its color picker would leave a gap under its neighbors.
  {
    id: "tulipan",
    kind: "flower",
    name: "Tulipán",
    price: 8500,
    available: true,
    habit: "bud",
    width: 142,
    anchor: { x: 0.52, y: 0.94 },
    foliage: { asset: tulipLeaf, width: 46, offset: 115, side: 30 },
    variants: [
      { id: "rojo", label: "Rojo", singular: "tulipán rojo", plural: "tulipanes rojos", swatch: "#b8322f", available: true, asset: image("tulipan-rojo", 480, 473) },
      { id: "bordo", label: "Bordó", singular: "tulipán bordó", plural: "tulipanes bordó", swatch: "#6e1423", available: true, asset: image("tulipan-bordo", 428, 480) },
      { id: "rosado", label: "Rosado", singular: "tulipán rosado", plural: "tulipanes rosados", swatch: "#eda3b9", available: true, asset: image("tulipan-rosado", 428, 480) },
      { id: "fucsia", label: "Fucsia", singular: "tulipán fucsia", plural: "tulipanes fucsia", swatch: "#cf2a7a", available: true, asset: image("tulipan-fucsia", 428, 480) },
      { id: "naranja", label: "Naranja", singular: "tulipán naranja", plural: "tulipanes naranja", swatch: "#e37c34", available: true, asset: image("tulipan-naranja", 428, 480) },
      { id: "amarillo", label: "Amarillo", singular: "tulipán amarillo", plural: "tulipanes amarillos", swatch: "#ecd27a", available: true, asset: image("tulipan-amarillo", 426, 480) },
      { id: "blanco", label: "Blanco", singular: "tulipán blanco", plural: "tulipanes blancos", swatch: "#f4f2ee", available: true, asset: image("tulipan-blanco", 396, 480) },
      { id: "celeste", label: "Celeste", singular: "tulipán celeste", plural: "tulipanes celestes", swatch: "#9dbde2", available: true, asset: image("tulipan-celeste", 428, 480) },
      { id: "azul", label: "Azul", singular: "tulipán azul", plural: "tulipanes azules", swatch: "#2d539c", available: true, asset: image("tulipan-azul", 428, 480) },
      { id: "violeta", label: "Violeta", singular: "tulipán violeta", plural: "tulipanes violetas", swatch: "#7d54a6", available: true, asset: image("tulipan-violeta", 428, 480) },
    ],
  },
  {
    id: "snoopy-corazon",
    kind: "complement",
    name: "Snoopy con corazón",
    productSlug: "snoopy-corazon",
    price: null,
    available: true,
    habit: "companion",
    width: 225,
    anchor: { x: 0.5, y: 0.5 },
    variants: [
      { id: "rojo", label: "Rojo", singular: "Snoopy con corazón", plural: "Snoopys con corazón", swatch: "#ba1c24", available: true, asset: image("snoopy-corazon", 344, 480) },
    ],
  },
  // The only photo without the heart shows the head clearly, not the body.
  {
    id: "snoopy",
    kind: "complement",
    name: "Snoopy sin corazón",
    price: null,
    available: true,
    habit: "companion",
    width: 215,
    anchor: { x: 0.5, y: 0.5 },
    variants: [
      { id: "blanco", label: "Blanco", singular: "Snoopy sin corazón", plural: "Snoopys sin corazón", swatch: "#f5f2ec", available: true, asset: image("snoopy", 480, 420) },
    ],
  },
  {
    id: "pascal",
    kind: "complement",
    name: "Camaleón Pascal",
    productSlug: "camaleon-pascal",
    price: null,
    available: true,
    habit: "companion",
    width: 235,
    anchor: { x: 0.5, y: 0.5 },
    variants: [
      { id: "verde", label: "Verde", singular: "camaleón Pascal", plural: "camaleones Pascal", swatch: "#2f9a45", available: true, asset: image("pascal", 480, 267) },
    ],
  },
  {
    id: "abejita",
    kind: "complement",
    name: "Abejita",
    productSlug: "abejita",
    price: null,
    available: true,
    habit: "companion",
    width: 195,
    anchor: { x: 0.5, y: 0.5 },
    variants: [
      { id: "amarilla", label: "Amarilla", singular: "abejita", plural: "abejitas", swatch: "#e2c044", available: true, asset: image("abejita", 294, 480) },
    ],
  },
  {
    id: "hombre-arana",
    kind: "complement",
    name: "Hombre Araña",
    productSlug: "hombre-arana",
    price: null,
    available: true,
    habit: "companion",
    width: 185,
    anchor: { x: 0.5, y: 0.5 },
    variants: [
      { id: "rojo", label: "Rojo", singular: "Hombre Araña", plural: "Hombres Araña", swatch: "#ba1c24", available: true, asset: image("hombre-arana", 283, 480) },
    ],
  },
];

/** Redondo and silvestre are ready for the engine but await Tita's approval. */
export const styles: BouquetStyle[] = [
  { id: "clasico", name: "Clásico", description: "Natural y abierto", approved: true, spacing: 0.8, stretchX: 1.35, stretchY: 0.85, variation: 26 },
  { id: "redondo", name: "Redondo", description: "Compacto y parejo", approved: false, spacing: 0.7, stretchX: 1, stretchY: 1, variation: 0 },
  { id: "silvestre", name: "Silvestre", description: "Alturas variadas", approved: false, spacing: 0.88, stretchX: 1.05, stretchY: 1.25, variation: 80 },
];

export const defaultStyleId = "clasico" as const;

/** Kraft is the only paper Tita uses; tulle is the alternative. */
export const wraps: Wrap[] = [
  { id: "kraft", name: "Papel kraft", price: null, available: true, swatch: "#c49a6c", back: image("papel-kraft-atras", 1200, 1500), front: image("papel-kraft-frente", 1200, 1500) },
  { id: "tul", name: "Tul blanco", price: 1000, available: true, swatch: "#faf9f7", back: image("tul-blanco-atras", 1200, 1500), front: image("tul-blanco-frente", 1200, 1500) },
];

const ribbon = (id: string, label: string, swatch: string): Ribbon => ({
  id,
  label,
  name: `Cinta ${label.toLowerCase()}`,
  price: 1000,
  available: true,
  swatch,
  asset: image(`cinta-${id}`, 192, 108),
});

export const ribbons: Ribbon[] = [
  ribbon("roja", "Roja", "#ba1c24"),
  ribbon("bordo", "Bordó", "#6e1423"),
  ribbon("naranja", "Naranja", "#e07a2c"),
  ribbon("amarilla", "Amarilla", "#f0c02e"),
  ribbon("verde", "Verde", "#4f7a4a"),
  ribbon("celeste", "Celeste", "#8fc1e3"),
  ribbon("azul", "Azul", "#27509b"),
  ribbon("violeta", "Violeta", "#7b4fa3"),
  ribbon("fucsia", "Fucsia", "#d0267c"),
  ribbon("rosa", "Rosa", "#f2a7bd"),
  ribbon("blanca", "Blanca", "#f5f2ec"),
  ribbon("negra", "Negra", "#2a2829"),
];

/** Limits are provisional until Tita confirms the printed size. */
export const cardOptions: CardOptions = {
  price: 1500,
  asset: image("tarjeta", 250, 250),
  designs: [{ id: "clasica", name: "Clásica", available: true }],
  limits: { recipient: 40, message: 180, lines: 6, signature: 40 },
  printSize: null,
};

/** Starting points that reproduce bouquets already published in the catalog. */
export const presets: Preset[] = [
  {
    id: "girasoles",
    name: "Tres girasoles",
    productSlug: "ramo-girasoles",
    pieces: [{ elementId: "girasol", variantId: "amarillo", quantity: 3 }],
    wrapId: "kraft",
    ribbonId: null,
  },
  {
    id: "rosas-y-girasoles",
    name: "Rosas y girasoles",
    productSlug: "ramo-rosas-y-margaritas",
    pieces: [
      { elementId: "girasol", variantId: "amarillo", quantity: 2 },
      { elementId: "rosa", variantId: "roja", quantity: 3 },
      { elementId: "florcita", variantId: "blanca", quantity: 3 },
    ],
    wrapId: "kraft",
    ribbonId: "roja",
  },
  {
    id: "tulipanes-y-lavandas",
    name: "Tulipanes y lavandas",
    productSlug: "ramo-personalizado",
    pieces: [
      { elementId: "tulipan", variantId: "rojo", quantity: 1 },
      { elementId: "tulipan", variantId: "blanco", quantity: 1 },
      { elementId: "lavanda", variantId: "violeta", quantity: 2 },
    ],
    wrapId: "tul",
    ribbonId: null,
  },
];
