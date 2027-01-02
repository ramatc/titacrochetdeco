import { elements, ribbons, styles, wraps } from "@/data/bouquet";
import { getProduct } from "@/lib/catalog";
import type { BouquetElement, BouquetStyle, ElementVariant, StyleId } from "@/types/bouquet";

/* Lookups over the configurable options. The rest of the builder goes through here. */

export const getElement = (id: string): BouquetElement | undefined =>
  elements.find((element) => element.id === id);

export const getVariant = (elementId: string, variantId: string): ElementVariant | undefined =>
  getElement(elementId)?.variants.find((variant) => variant.id === variantId);

export const isComplement = ({ elementId }: { elementId: string }) => getElement(elementId)?.kind === "complement";

export const getWrap = (id: string) => wraps.find((wrap) => wrap.id === id);
export const getRibbon = (id: string | null) => ribbons.find((ribbon) => ribbon.id === id);
export const getStyle = (id: StyleId): BouquetStyle =>
  styles.find((style) => style.id === id) ?? styles[0];

/** The catalog is the price source for pieces that are also products. */
export function unitPrice(element: BouquetElement): number | null {
  if (!element.productSlug) return element.price;
  return getProduct(element.productSlug)?.price ?? null;
}

export function isSelectable(elementId: string, variantId: string): boolean {
  return Boolean(getElement(elementId)?.available && getVariant(elementId, variantId)?.available);
}

export function fitsStyle(element: BouquetElement, styleId: StyleId): boolean {
  return !element.styles || element.styles.includes(styleId);
}
