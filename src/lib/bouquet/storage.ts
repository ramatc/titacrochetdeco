import { cardOptions, elements, styles } from "@/data/bouquet";
import type { BouquetConfig, BouquetItem } from "@/types/bouquet";
import { arrange, place } from "./layout";
import { emptyConfig, hasRoom, setCard } from "./config";
import { getElement, getRibbon, getWrap, isComplement, isSelectable } from "./options";

/*
 * Local persistence. Only the configuration is stored, never prices or
 * images, so a restored bouquet always uses the current catalog.
 * Bump VERSION when the shape changes; older data is then discarded.
 */

export const STORAGE_KEY = "tita:ramo";
const VERSION = 1;

export function serialize(config: BouquetConfig): string {
  return JSON.stringify({ version: VERSION, config });
}

type Unknown = Record<string, unknown>;
const isObject = (value: unknown): value is Unknown =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const text = (value: unknown) => (typeof value === "string" ? value : "");

function readItem(value: unknown): BouquetItem | null {
  if (!isObject(value)) return null;
  const { id, elementId, variantId, x, y, dx, dy } = value;
  if (!Number.isSafeInteger(id) || !Number.isFinite(x) || !Number.isFinite(y)) return null;
  if (!isSelectable(text(elementId), text(variantId))) return null;
  const moved = Number.isFinite(dx) && Number.isFinite(dy) ? { dx: dx as number, dy: dy as number } : {};
  return { id: id as number, elementId: text(elementId), variantId: text(variantId), x: x as number, y: y as number, ...moved };
}

/** Reads saved data defensively. `dropped` counts options that are gone. */
export function restore(raw: string | null): { config: BouquetConfig; dropped: number } | null {
  if (!raw) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isObject(data) || data.version !== VERSION || !isObject(data.config)) return null;

  const saved = data.config;
  const base = emptyConfig();
  const savedItems = Array.isArray(saved.items) ? saved.items : [];
  const items: BouquetItem[] = [];
  for (const value of savedItems) {
    const item = readItem(value);
    if (!item || items.some((other) => other.id === item.id)) continue;
    const element = getElement(item.elementId);
    if (element && hasRoom({ ...base, items }, element)) items.push(item);
  }

  const wrapOk = getWrap(text(saved.wrapId))?.available === true;
  const ribbonOk = saved.ribbonId === null || getRibbon(text(saved.ribbonId))?.available === true;
  const style = styles.find((option) => option.id === saved.styleId && option.approved);
  const styleId = style?.id ?? base.styleId;
  // Bouquets saved before the complement was fixed at the center.
  const offCenter = items.some((item) => isComplement(item) && (item.x !== 0 || item.y !== place([], item, styleId).y || item.dx || item.dy));
  const card = isObject(saved.card) ? saved.card : {};
  const design = cardOptions.designs.find((option) => option.id === card.designId && option.available);

  const config = setCard(
    {
      ...base,
      items: offCenter ? arrange(items, styleId, true) : items,
      styleId,
      wrapId: wrapOk ? text(saved.wrapId) : base.wrapId,
      ribbonId: ribbonOk && saved.ribbonId !== null ? text(saved.ribbonId) : null,
      nextId: Math.max(0, ...items.map((item) => item.id)) + 1,
    },
    {
      enabled: card.enabled === true,
      designId: design?.id ?? base.card.designId,
      recipient: text(card.recipient),
      message: text(card.message),
      signature: text(card.signature),
    },
  );
  return {
    config,
    dropped: savedItems.length - items.length + (wrapOk ? 0 : 1) + (ribbonOk ? 0 : 1),
  };
}

/** Pieces offered in the builder, by kind. */
export const elementsOf = (kind: "flower" | "complement") => elements.filter((element) => element.kind === kind);
