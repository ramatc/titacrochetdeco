import { cardOptions, elements, flowerDiscount } from "@/data/bouquet";
import type { BouquetConfig } from "@/types/bouquet";
import { countOf, flowerCount } from "./config";
import { getRibbon, getWrap, unitPrice } from "./options";

export type EstimateLine = {
  id: string;
  label: string;
  /** `null` = to be confirmed by Tita, never free. Negative for discounts. */
  amount: number | null;
};

export type Estimate = {
  lines: EstimateLine[];
  /** Amount taken off for the number of flowers, already in `total`. */
  discount: number;
  /** Sum of the known amounts only. */
  total: number;
  /** Labels of the lines without a price. */
  pending: string[];
};

export type PieceCount = { id: string; kind: "flower" | "complement"; label: string; quantity: number; unit: number | null };

/** Selected pieces grouped by variant, in catalog order. */
export function pieceCounts(config: BouquetConfig): PieceCount[] {
  return elements.flatMap((element) =>
    element.variants.flatMap((variant) => {
      const quantity = countOf(config, element.id, variant.id);
      if (!quantity) return [];
      return [
        {
          id: `${element.id}-${variant.id}`,
          kind: element.kind,
          label: `${quantity} ${quantity === 1 ? variant.singular : variant.plural}`,
          quantity,
          unit: unitPrice(element),
        },
      ];
    }),
  );
}

export const discountLabel = `Descuento por ${flowerDiscount.from} flores o más`;

/** Every flower counts to reach the discount; only priced ones get it. */
function discountFor(config: BouquetConfig, pieces: PieceCount[]): number {
  if (flowerCount(config.items) < flowerDiscount.from) return 0;
  return pieces
    .filter((piece) => piece.kind === "flower" && piece.unit !== null)
    .reduce((sum, piece) => sum + piece.quantity * flowerDiscount.perFlower, 0);
}

export function estimate(config: BouquetConfig): Estimate {
  const pieces = pieceCounts(config);
  if (pieces.length === 0) return { lines: [], discount: 0, total: 0, pending: [] };

  const lines: EstimateLine[] = pieces.map(({ id, label, quantity, unit }) => ({
    id,
    label,
    amount: unit === null ? null : unit * quantity,
  }));
  const discount = discountFor(config, pieces);
  if (discount > 0) lines.push({ id: "discount", label: discountLabel, amount: -discount });
  const wrap = getWrap(config.wrapId);
  if (wrap) lines.push({ id: "wrap", label: wrap.name, amount: wrap.price });
  const ribbon = getRibbon(config.ribbonId);
  if (ribbon) lines.push({ id: "ribbon", label: ribbon.name, amount: ribbon.price });
  if (config.card.enabled) lines.push({ id: "card", label: "Tarjeta con dedicatoria", amount: cardOptions.price });

  return {
    lines,
    discount,
    total: lines.reduce((sum, line) => sum + (line.amount ?? 0), 0),
    pending: lines.filter((line) => line.amount === null).map((line) => line.label),
  };
}
