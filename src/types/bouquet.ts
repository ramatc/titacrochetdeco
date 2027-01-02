/*
 * Bouquet builder model. Everything the visitor can pick is data
 * (src/data/bouquet.ts); the engine only knows these types, so adding a
 * flower never requires touching src/lib/bouquet.
 *
 * Lengths are stage units: the preview is a 1000 × 1250 canvas that every
 * renderer scales to its own size.
 */

export type StyleId = "clasico" | "redondo" | "silvestre";

export type Asset = {
  /** Path under /public. `null` renders a labelled placeholder. */
  src: string | null;
  /** Intrinsic size in pixels; only the ratio matters to the engine. */
  width: number;
  height: number;
  /** Development asset, to be replaced by a studio photo before launch. */
  provisional?: boolean;
};

export type ElementVariant = {
  id: string;
  /** Short option label, e.g. "Rojo". */
  label: string;
  /** Full noun for summaries, e.g. "tulipán rojo" / "tulipanes rojos". */
  singular: string;
  plural: string;
  /** Color sample shown next to the label. */
  swatch: string;
  available: boolean;
  asset: Asset;
};

/**
 * How a piece sits in the bouquet:
 * - face: open flower seen from the front, turns freely
 * - bud: upright head that leans with its stem
 * - spike: tall and thin, prefers the upper edge
 * - companion: complement, stays in front and near the center
 */
export type Habit = "face" | "bud" | "spike" | "companion";

export type BouquetElement = {
  id: string;
  kind: "flower" | "complement";
  name: string;
  /** Catalog product this piece comes from. Its price wins over `price`. */
  productSlug?: string;
  /** Unit price in ARS when no product carries it. `null` = to be confirmed. */
  price: number | null;
  available: boolean;
  variants: ElementVariant[];
  habit: Habit;
  /** Width in stage units at full scale: sets the relative size of species. */
  width: number;
  /** Where the stem meets the piece, normalized to its image. */
  anchor: { x: number; y: number };
  /** Raises or lowers the piece among its neighbours. */
  layer?: number;
  /** Leaves attached to the stem. */
  foliage?: { asset: Asset; width: number; offset: number; side?: number };
  /** Styles this piece works with. Omit for all of them. */
  styles?: StyleId[];
  /** Most units allowed in one bouquet. Omit when only the total applies. */
  max?: number;
};

export type BouquetStyle = {
  id: StyleId;
  name: string;
  description: string;
  /** Only styles confirmed by Tita are offered. */
  approved: boolean;
  /** Fraction of touching distance kept between pieces (1 = no overlap). */
  spacing: number;
  /** Cluster proportions: above 1 grows that way. */
  stretchX: number;
  stretchY: number;
  /** Height variation between pieces, in stage units. */
  variation: number;
};

export type Wrap = {
  id: string;
  name: string;
  price: number | null;
  available: boolean;
  swatch: string;
  back: Asset;
  front: Asset;
};

export type Ribbon = {
  id: string;
  /** Short option label, e.g. "Roja". */
  label: string;
  name: string;
  price: number | null;
  available: boolean;
  swatch: string;
  asset: Asset;
};

export type CardDesign = { id: string; name: string; available: boolean };

export type CardOptions = {
  price: number | null;
  asset: Asset;
  designs: CardDesign[];
  limits: { recipient: number; message: number; lines: number; signature: number };
  /** Physical size in millimetres. `null` keeps printing disabled. */
  printSize: { width: number; height: number; margin: number } | null;
};

export type Preset = {
  id: string;
  name: string;
  /** Published product this combination reproduces. */
  productSlug: string;
  pieces: { elementId: string; variantId: string; quantity: number }[];
  wrapId: string;
  ribbonId: string | null;
};

/** A piece in the bouquet. Position is relative to the cluster's center. */
export type BouquetItem = {
  id: number;
  elementId: string;
  variantId: string;
  /** Automatic position, in cluster space. It alone decides the framing. */
  x: number;
  y: number;
  /** Manual displacement from the automatic position. */
  dx?: number;
  dy?: number;
};

export type BouquetCard = {
  enabled: boolean;
  designId: string;
  recipient: string;
  message: string;
  signature: string;
};

export type BouquetConfig = {
  styleId: StyleId;
  items: BouquetItem[];
  nextId: number;
  wrapId: string;
  ribbonId: string | null;
  card: BouquetCard;
};

/** One image to draw. `x`/`y` is its center; rotation is in degrees. */
export type Sprite = {
  key: string;
  role: "wrap-back" | "stem" | "foliage" | "piece" | "wrap-front" | "ribbon" | "card";
  asset: Asset;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  /** Set on pieces, so the preview can select them. */
  itemId?: number;
};
