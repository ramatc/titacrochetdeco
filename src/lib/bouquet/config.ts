import { cardOptions, defaultStyleId, maxFlowers, wraps } from "@/data/bouquet";
import type { BouquetCard, BouquetConfig, BouquetElement, BouquetItem, Preset, StyleId } from "@/types/bouquet";
import { arrange, movePiece, place } from "./layout";
import { fitsStyle, getElement, isComplement, isSelectable } from "./options";

/* Pure operations over a bouquet. */

export function emptyConfig(): BouquetConfig {
  return {
    styleId: defaultStyleId,
    items: [],
    nextId: 1,
    wrapId: (wraps.find((wrap) => wrap.available) ?? wraps[0]).id,
    ribbonId: null,
    card: { enabled: false, designId: cardOptions.designs[0].id, recipient: "", message: "", signature: "" },
  };
}

/** True when there is nothing worth keeping. */
export function isEmpty({ items, card, wrapId, ribbonId, styleId }: BouquetConfig): boolean {
  const initial = emptyConfig();
  return (
    items.length === 0 &&
    wrapId === initial.wrapId &&
    ribbonId === initial.ribbonId &&
    styleId === initial.styleId &&
    !card.enabled &&
    !card.recipient &&
    !card.message &&
    !card.signature
  );
}

export function countOf(config: BouquetConfig, elementId: string, variantId?: string): number {
  return config.items.filter(
    (item) => item.elementId === elementId && (!variantId || item.variantId === variantId),
  ).length;
}

export const flowerCount = (items: BouquetItem[]): number =>
  items.filter((item) => getElement(item.elementId)?.kind === "flower").length;

/** Whether the limits allow one more unit of a piece. */
export function hasRoom(config: BouquetConfig, element: BouquetElement): boolean {
  return element.kind === "flower" ? flowerCount(config.items) < maxFlowers : !config.items.some(isComplement);
}

export function canAdd(config: BouquetConfig, elementId: string, variantId: string): boolean {
  const element = getElement(elementId);
  return (
    element !== undefined &&
    isSelectable(elementId, variantId) &&
    fitsStyle(element, config.styleId) &&
    hasRoom(config, element)
  );
}

export function addPiece(config: BouquetConfig, elementId: string, variantId: string): BouquetConfig {
  if (!canAdd(config, elementId, variantId)) return config;
  const item = place(config.items, { id: config.nextId, elementId, variantId }, config.styleId);
  const items = [...config.items, item];
  // The center is the complement's: flowers make room for it.
  return { ...config, items: isComplement(item) ? arrange(items, config.styleId, true) : items, nextId: config.nextId + 1 };
}

export function removeItem(config: BouquetConfig, id: number): BouquetConfig {
  const items = config.items.filter((item) => item.id !== id);
  const leavesGap = config.items.some((item) => item.id === id && isComplement(item));
  return { ...config, items: leavesGap ? arrange(items, config.styleId, true) : items };
}

/** Sets the only complement of the bouquet. `null` takes it out. */
export function setComplement(config: BouquetConfig, elementId: string | null): BouquetConfig {
  const current = config.items.find(isComplement);
  if (elementId === (current?.elementId ?? null)) return config;
  const base = current ? removeItem(config, current.id) : config;
  if (elementId === null) return base;
  const element = getElement(elementId);
  const variant = element?.variants.find((option) => option.available);
  if (element?.kind !== "complement" || !variant || !canAdd(base, elementId, variant.id)) return config;
  return addPiece(base, elementId, variant.id);
}

export function removeLast(config: BouquetConfig, elementId: string, variantId: string): BouquetConfig {
  const last = config.items.findLast((item) => item.elementId === elementId && item.variantId === variantId);
  return last ? removeItem(config, last.id) : config;
}

export function recolorItem(config: BouquetConfig, id: number, variantId: string): BouquetConfig {
  const target = config.items.find((item) => item.id === id);
  if (!target || target.variantId === variantId || !isSelectable(target.elementId, variantId)) return config;
  return { ...config, items: config.items.map((item) => (item.id === id ? { ...item, variantId } : item)) };
}

/** `x` and `y` are stage units: where the piece's center should end up. The complement stays put. */
export function moveItem(config: BouquetConfig, id: number, x: number, y: number): BouquetConfig {
  if (config.items.some((item) => item.id === id && isComplement(item))) return config;
  return { ...config, items: movePiece(config.items, id, x, y) };
}

export function tidy(config: BouquetConfig): BouquetConfig {
  return { ...config, items: arrange(config.items, config.styleId) };
}

/** Keeps every piece; only their positions change. */
export function setStyle(config: BouquetConfig, styleId: StyleId): BouquetConfig {
  return config.styleId === styleId ? config : tidy({ ...config, styleId });
}

function clampText(value: string, max: number): string {
  // Count by code point so accents and emoji are never cut in half.
  return Array.from(value.replace(/\r\n?/g, "\n")).slice(0, max).join("");
}

export function setCard(config: BouquetConfig, changes: Partial<BouquetCard>): BouquetConfig {
  const { limits } = cardOptions;
  const card = { ...config.card, ...changes };
  return {
    ...config,
    card: {
      ...card,
      recipient: clampText(card.recipient.replace(/\s*\n\s*/g, " "), limits.recipient),
      message: clampText(card.message, limits.message).split("\n").slice(0, limits.lines).join("\n"),
      signature: clampText(card.signature.replace(/\s*\n\s*/g, " "), limits.signature),
    },
  };
}

/** Replaces flowers and wrapping; the card text is kept. */
export function applyPreset(config: BouquetConfig, preset: Preset): BouquetConfig {
  const base: BouquetConfig = { ...config, items: [], wrapId: preset.wrapId, ribbonId: preset.ribbonId };
  const filled = preset.pieces.reduce((current, { elementId, variantId, quantity }) => {
    for (let i = 0; i < quantity; i++) current = addPiece(current, elementId, variantId);
    return current;
  }, base);
  return tidy(filled);
}
