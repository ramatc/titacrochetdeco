import { cardOptions, stemAsset } from "@/data/bouquet";
import type { BouquetConfig, BouquetItem, Sprite, StyleId } from "@/types/bouquet";
import { getElement, getRibbon, getStyle, getVariant, getWrap } from "./options";

/*
 * Bouquet composition engine. Pure and deterministic: no DOM, no randomness.
 *
 * 1. `place` finds a spot for one new piece without moving the others, in
 *    cluster space (origin at the bouquet's center, full-size pieces).
 * 2. `compose` turns a configuration into an ordered list of images, scaling
 *    the whole cluster to fit the wrap. The preview and the PNG export draw
 *    that same list.
 */

export const STAGE = { width: 1000, height: 1250 } as const;

/** Point of the wrap images where stems are tied. */
const TIE = { x: 500, y: 930 };
/** Front wrap opening: a V that starts above the tie and climbs to the sides. */
const NECK = { rise: 124, slope: 0.79 };
/** Paper extent above and below the tie, used to center it on the stage. */
const PAPER = { above: 810, below: 275 };
const MAX_CLUSTER = { width: 730, height: 590 };

/** Height of the front wrap's edge at a stage `x`, for a drawn wrap image. */
export function neckline(x: number, wrap: Pick<Sprite, "x" | "y" | "width" | "height">): number {
  const unit = wrap.width / STAGE.width;
  const tieY = wrap.y + (TIE.y - STAGE.height / 2) * unit;
  return tieY - NECK.rise * unit - Math.abs(x - wrap.x) * NECK.slope;
}

/** Stable pseudo-random value in [-1, 1) derived from a piece id. */
function wobble(id: number, salt: number): number {
  let h = Math.imul(id + 1, 0x9e3779b1) ^ Math.imul(salt + 1, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h ^= h >>> 13;
  return ((h >>> 0) / 0x100000000) * 2 - 1;
}

type Piece = Pick<BouquetItem, "id" | "elementId" | "variantId">;

function pieceSize({ elementId, variantId }: Piece) {
  const element = getElement(elementId);
  const variant = getVariant(elementId, variantId);
  if (!element || !variant) return { width: 0, height: 0 };
  return { width: element.width, height: (element.width * variant.asset.height) / variant.asset.width };
}

/** Distance between two pieces relative to touching: 1 = edges meet, 0 = stacked. */
export function crowding(a: BouquetItem, b: BouquetItem): number {
  const sizeA = pieceSize(a);
  const sizeB = pieceSize(b);
  return Math.hypot(
    (a.x - b.x) / ((sizeA.width + sizeB.width) / 2),
    (a.y - b.y) / ((sizeA.height + sizeB.height) / 2),
  );
}

/** Ideal spot for each habit; the closest free one wins. */
function target(piece: Piece, count: number, variation: number) {
  const habit = getElement(piece.elementId)?.habit;
  const reach = 60 + 26 * Math.sqrt(count);
  if (habit === "spike") {
    const side = piece.id % 2 ? -1 : 1;
    return { x: side * reach * (0.6 + 0.3 * wobble(piece.id, 1)), y: -reach * 1.6 };
  }
  if (habit === "companion") return { x: 0, y: reach * 0.1 };
  return { x: 0, y: count === 0 ? 0 : wobble(piece.id, 2) * variation };
}

/** Finds a free position for a new piece. Existing pieces never move. */
export function place(others: BouquetItem[], piece: Piece, styleId: StyleId): BouquetItem {
  const style = getStyle(styleId);
  const isCompanion = getElement(piece.elementId)?.habit === "companion";
  // Complements lie over the flowers, but still leave them recognizable.
  const spacingTo = (other: BouquetItem) =>
    isCompanion && getElement(other.elementId)?.habit !== "companion" ? 0.45 : style.spacing;
  const goal = target(piece, others.length, style.variation);
  let best: BouquetItem | null = null;
  let bestCost = Infinity;

  // Rings around the target. Turning each one avoids aligned rows.
  for (let ring = 0; ring < 140; ring++) {
    const radius = ring * 14;
    if (radius * 0.8 > bestCost) break;
    const steps = ring === 0 ? 1 : Math.min(48, 8 + ring * 2);
    for (let step = 0; step < steps; step++) {
      const angle = (step / steps) * Math.PI * 2 + ring * 2.399963 + wobble(piece.id, 3) * 0.4;
      const candidate: BouquetItem = {
        ...piece,
        x: Math.round(goal.x + Math.cos(angle) * radius * style.stretchX),
        y: Math.round(goal.y + Math.sin(angle) * radius * style.stretchY),
      };
      // Follow the V of the paper: the further out, the higher a piece sits.
      const sink = Math.max(0, candidate.y + Math.abs(candidate.x) * 0.6) * 0.9;
      const cost = radius + sink;
      if (cost >= bestCost) continue;
      if (others.some((other) => crowding(candidate, other) < spacingTo(other))) continue;
      best = candidate;
      bestCost = cost;
    }
  }
  return best ?? { ...piece, x: goal.x, y: goal.y };
}

/** Places every piece again from scratch, focal flowers first. */
export function arrange(items: BouquetItem[], styleId: StyleId): BouquetItem[] {
  const area = (item: BouquetItem) => pieceSize(item).width * pieceSize(item).height;
  const placed = [...items]
    .sort((a, b) => area(b) - area(a) || a.id - b.id)
    .reduce<BouquetItem[]>(
      (done, { id, elementId, variantId }) => [...done, place(done, { id, elementId, variantId }, styleId)],
      [],
    );
  return items.map((item) => placed.find((p) => p.id === item.id) ?? item);
}

/** Maps cluster space to the stage. Shared with drag editing. */
export function clusterFrame(items: BouquetItem[]) {
  const boxes = items.map((item) => {
    const { width, height } = pieceSize(item);
    // Room for the slight turn each piece gets.
    const half = { x: width * 0.53, y: height * 0.53 };
    return { left: item.x - half.x, right: item.x + half.x, top: item.y - half.y, bottom: item.y + half.y };
  });
  const left = Math.min(0, ...boxes.map((b) => b.left));
  const right = Math.max(0, ...boxes.map((b) => b.right));
  const top = Math.min(0, ...boxes.map((b) => b.top));
  const bottom = Math.max(0, ...boxes.map((b) => b.bottom));

  const centerX = (left + right) / 2;

  const fit = (scale: number) => {
    const spread = Math.max((right - left) * scale, (bottom - top) * scale * 0.9);
    const wrap = Math.min(1, Math.max(0.42, spread / 600));
    // Small bouquets are shown closer, so they never look lost on the stage.
    const zoom = Math.min(2, 1 / wrap);
    // Lower the cluster until its first piece rests on the paper's edge.
    const rest = items.map((item) => {
      const { width, height } = pieceSize(item);
      // Flowers may tuck into the paper; complements show their whole width.
      const halfWidth = getElement(item.elementId)?.habit === "companion" ? width * 0.4 : 0;
      const edge = TIE.y - NECK.rise * wrap - (Math.abs(item.x - centerX) + halfWidth) * scale * NECK.slope;
      return edge - (item.y + height * 0.4) * scale;
    });
    return { scale, wrap, zoom, centerX, originY: Math.min(TIE.y, ...rest) };
  };

  let frame = fit(Math.min(1, MAX_CLUSTER.width / (right - left || 1), MAX_CLUSTER.height / (bottom - top || 1)));
  // Tall bouquets may still touch the top edge: shrink until they fit.
  const overflows = ({ scale, wrap, zoom, originY }: typeof frame) =>
    (TIE.y - originY - top * scale) * zoom > tieHeight(wrap * zoom) - 24;
  for (let i = 0; i < 24 && overflows(frame); i++) frame = fit(frame.scale * 0.95);
  return frame;
}

/** Stage height of the tie that centers the paper vertically. */
function tieHeight(wrapUnit: number): number {
  return STAGE.height / 2 + ((PAPER.above - PAPER.below) / 2) * wrapUnit;
}

export function compose(config: BouquetConfig): Sprite[] {
  const frame = clusterFrame(config.items);
  const size = frame.scale * frame.zoom;
  const wrapUnit = frame.wrap * frame.zoom;
  // Everything is laid out around the tie, then zoomed and centered as a whole.
  const tie = { x: TIE.x, y: tieHeight(wrapUnit) };
  const stage = (x: number, y: number) => ({
    x: tie.x + (x - TIE.x) * frame.zoom,
    y: tie.y + (y - TIE.y) * frame.zoom,
  });
  const wrapSize = { width: STAGE.width * wrapUnit, height: STAGE.height * wrapUnit };
  const wrapCenter = { x: tie.x, y: tie.y - (TIE.y - STAGE.height / 2) * wrapUnit };

  const stems: Sprite[] = [];
  const foliage: Sprite[] = [];
  const pieces: { sprite: Sprite; depth: number }[] = [];

  for (const item of config.items) {
    const element = getElement(item.elementId);
    const variant = getVariant(item.elementId, item.variantId);
    if (!element || !variant) continue;

    const center = stage(TIE.x + (item.x - frame.centerX) * frame.scale, frame.originY + item.y * frame.scale);
    const natural = pieceSize(item);
    const width = natural.width * size;
    const height = natural.height * size;
    const lean = (Math.atan2(center.x - tie.x, tie.y - center.y) * 180) / Math.PI;
    const rotation = {
      face: lean * 0.4 + wobble(item.id, 4) * 14,
      bud: lean * 0.7 + wobble(item.id, 4) * 4,
      spike: lean + wobble(item.id, 4) * 3,
      companion: wobble(item.id, 4) * 5,
    }[element.habit];

    if (element.kind === "flower") {
      const turn = (rotation * Math.PI) / 180;
      const ax = (element.anchor.x - 0.5) * width;
      const ay = (element.anchor.y - 0.5) * height;
      const joint = {
        x: center.x + ax * Math.cos(turn) - ay * Math.sin(turn),
        y: center.y + ax * Math.sin(turn) + ay * Math.cos(turn),
      };
      const dx = joint.x - tie.x;
      const dy = tie.y - joint.y;
      const length = Math.hypot(dx, dy);
      const stemAngle = Math.atan2(dx, dy);
      const stemRotation = (stemAngle * 180) / Math.PI;
      stems.push({
        key: `stem-${item.id}`,
        role: "stem",
        asset: stemAsset,
        label: "tallo",
        x: (joint.x + tie.x) / 2,
        y: (joint.y + tie.y) / 2,
        width: 15 * size,
        height: length,
        rotation: stemRotation,
      });
      if (element.foliage) {
        const { asset, width: leafWidth, offset, side = 0 } = element.foliage;
        // Leaves stay in the visible part of the stem, above the paper.
        const room = neckline(joint.x, { ...wrapCenter, ...wrapSize }) - joint.y - side * size * NECK.slope;
        const along = Math.min(offset * size, room * 0.6);
        const across = side * size * (wobble(item.id, 5) < 0 ? -1 : 1);
        if (along > height * 0.1) foliage.push({
          key: `leaf-${item.id}`,
          role: "foliage",
          asset,
          label: "hojas",
          x: joint.x - Math.sin(stemAngle) * along + Math.cos(stemAngle) * across,
          y: joint.y + Math.cos(stemAngle) * along + Math.sin(stemAngle) * across,
          width: leafWidth * size,
          height: (leafWidth * size * asset.height) / asset.width,
          rotation: stemRotation,
        });
      }
    }

    pieces.push({
      sprite: {
        key: `piece-${item.id}`,
        role: "piece",
        asset: variant.asset,
        label: variant.singular,
        x: center.x,
        y: center.y,
        width,
        height,
        rotation,
        itemId: item.id,
      },
      // Lower pieces are closer to the viewer; complements always stay visible.
      depth: item.y + (element.layer ?? 0) + (element.kind === "complement" ? 10_000 : 0),
    });
  }
  pieces.sort((a, b) => a.depth - b.depth || a.sprite.itemId! - b.sprite.itemId!);

  const wrap = getWrap(config.wrapId);
  const ribbon = getRibbon(config.ribbonId);
  const wrapSprite = (role: "wrap-back" | "wrap-front"): Sprite[] =>
    wrap
      ? [{ key: role, role, asset: role === "wrap-back" ? wrap.back : wrap.front, label: wrap.name, ...wrapCenter, ...wrapSize, rotation: 0 }]
      : [];

  return [
    ...wrapSprite("wrap-back"),
    ...stems,
    ...foliage,
    ...pieces.map(({ sprite }) => sprite),
    ...wrapSprite("wrap-front"),
    ...(ribbon
      ? [{ key: "ribbon", role: "ribbon" as const, asset: ribbon.asset, label: ribbon.name, x: tie.x, y: tie.y + 5 * wrapUnit, width: 160 * wrapUnit, height: 90 * wrapUnit, rotation: 0 }]
      : []),
    ...(config.card.enabled
      ? [{ key: "card", role: "card" as const, asset: cardOptions.asset, label: "tarjeta", x: tie.x - 215 * wrapUnit, y: tie.y + 60 * wrapUnit, width: 190 * wrapUnit, height: 190 * wrapUnit, rotation: -7 }]
      : []),
  ];
}
