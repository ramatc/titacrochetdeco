import { describe, expect, it } from "vitest";
import { elements, styles } from "@/data/bouquet";
import { getElement, unitPrice } from "./options";
import { arrange, compose, crowding, neckline, place, STAGE } from "./layout";
import { addPiece, emptyConfig, moveItem, removeItem, removeLast } from "./config";
import type { BouquetConfig } from "@/types/bouquet";

const build = (...pieces: [string, string, number][]): BouquetConfig =>
  pieces.reduce((config, [element, variant, quantity]) => {
    for (let i = 0; i < quantity; i++) config = addPiece(config, element, variant);
    return config;
  }, emptyConfig());

const mixed = () =>
  build(["girasol", "amarillo", 3], ["rosa", "roja", 4], ["margarita", "blanca", 3], ["lavanda", "violeta", 3], ["tulipan", "rojo", 3]);

describe("layout engine", () => {
  it("gives the same composition for the same configuration", () => {
    expect(compose(mixed())).toEqual(compose(mixed()));
  });

  it("keeps existing positions when a piece is added or removed", () => {
    const before = mixed();
    const after = addPiece(before, "rosa", "roja");
    expect(after.items.slice(0, before.items.length)).toEqual(before.items);
    const removed = removeItem(before, before.items[2].id);
    expect(removed.items).toEqual(before.items.filter((_, i) => i !== 2));
  });

  it("removes the most recent unit of a variant", () => {
    const config = build(["rosa", "roja", 3]);
    expect(removeLast(config, "rosa", "roja").items).toEqual(config.items.slice(0, 2));
  });

  it.each(styles.map((s) => s.id))("respects spacing up to capacity in style %s", (styleId) => {
    for (const element of elements) {
      let config: BouquetConfig = { ...emptyConfig(), styleId };
      for (let i = 0; i < 24; i++) config = addPiece(config, element.id, element.variants[0].id);
      const spacing = styles.find((s) => s.id === styleId)!.spacing;
      config.items.forEach((a, i) =>
        config.items.slice(i + 1).forEach((b) => expect(crowding(a, b)).toBeGreaterThanOrEqual(spacing - 1e-6)),
      );
    }
  });

  it("keeps every piece inside the stage, from one to the maximum", () => {
    let config = emptyConfig();
    const pool = elements.flatMap((e) => e.variants.map((v) => [e.id, v.id] as const));
    for (let i = 0; i < 40; i++) {
      config = addPiece(config, ...pool[i % pool.length]);
      for (const sprite of compose(config).filter((s) => s.role === "piece")) {
        expect(sprite.x - sprite.width / 2).toBeGreaterThanOrEqual(0);
        expect(sprite.x + sprite.width / 2).toBeLessThanOrEqual(STAGE.width);
        expect(sprite.y - sprite.height / 2).toBeGreaterThanOrEqual(0);
        expect(sprite.y + sprite.height / 2).toBeLessThanOrEqual(STAGE.height);
      }
    }
    expect(config.items).toHaveLength(24);
  });

  it("never buries flowers or leaves in the paper", () => {
    const cases = [build(["girasol", "amarillo", 3]), build(["rosa", "roja", 1]), mixed(), build(["girasol", "amarillo", 24]), build(["tulipan", "rojo", 2], ["lavanda", "violeta", 2])];
    for (const config of cases) {
      const sprites = compose(config);
      const wrap = sprites.find((s) => s.role === "wrap-front")!;
      for (const sprite of sprites.filter((s) => s.role === "piece" || s.role === "foliage")) {
        expect(sprite.y).toBeLessThan(neckline(sprite.x, wrap));
        // Paper at this height is always wider than the leaves behind it.
        expect(Math.abs(sprite.x - wrap.x)).toBeLessThan(wrap.width * 0.45);
      }
    }
  });

  it("keeps complements clear of the paper, over the flowers", () => {
    for (const flowers of [build(["girasol", "amarillo", 1]), build(["girasol", "amarillo", 2], ["rosa", "roja", 3]), mixed()]) {
      const config = addPiece(addPiece(flowers, "pascal", "verde"), "pascal", "verde");
      const sprites = compose(config);
      const wrap = sprites.find((s) => s.role === "wrap-front")!;
      for (const sprite of sprites.filter((s) => s.label === "camaleón Pascal")) {
        const reach = Math.abs(sprite.x - wrap.x) + sprite.width * 0.35;
        expect(sprite.y + sprite.height * 0.35).toBeLessThanOrEqual(neckline(wrap.x + reach, wrap) + 1);
      }
    }
  });

  it("spreads spikes to both sides", () => {
    const xs = build(["lavanda", "violeta", 2]).items.map((i) => i.x);
    expect(Math.min(...xs)).toBeLessThan(0);
    expect(Math.max(...xs)).toBeGreaterThan(0);
  });

  it("orders layers: back wrap, stems, flowers, complements, front wrap, ribbon, card", () => {
    let config = addPiece(mixed(), "pascal", "verde");
    config = addPiece({ ...config, ribbonId: "roja", card: { ...config.card, enabled: true } }, "rosa", "roja");
    const sprites = compose(config);
    const roles = sprites.map((s) => s.role).filter((r, i, all) => r !== all[i - 1]);
    expect(roles).toEqual(["wrap-back", "stem", "foliage", "piece", "wrap-front", "ribbon", "card"]);
    const pieces = sprites.filter((s) => s.role === "piece");
    const pascal = config.items.find((i) => i.elementId === "pascal")!;
    expect(pieces.at(-1)!.itemId).toBe(pascal.id);
  });

  it("keeps relative species sizes", () => {
    const pieces = compose(build(["girasol", "amarillo", 1], ["rosa", "roja", 1])).filter((s) => s.role === "piece");
    const width = (id: number) => pieces.find((p) => p.itemId === id)!.width;
    expect(width(1) / width(2)).toBeCloseTo(getElement("girasol")!.width / getElement("rosa")!.width);
  });

  it("re-arranges all pieces when asked, ignoring manual positions", () => {
    const config = mixed();
    const moved = { ...config, items: config.items.map((i) => ({ ...i, x: 0, y: 0 })) };
    expect(arrange(moved.items, "clasico")).toEqual(arrange(config.items, "clasico"));
  });

  it("drops a moved piece where it was released and leaves the rest in place", () => {
    const config = mixed();
    const before = compose(config);
    const piece = before.find((s) => s.itemId === 5)!;
    const after = compose(moveItem(config, 5, 520, 330));
    const moved = after.find((s) => s.itemId === 5)!;
    expect(moved.x).toBeCloseTo(520, 0);
    expect(moved.y).toBeCloseTo(330, 0);
    expect(moved.width).toBe(piece.width);
    for (const other of before.filter((s) => s.role === "piece" && s.itemId !== 5)) {
      expect(after.find((s) => s.key === other.key)).toEqual(other);
    }
  });

  it("never lets a moved piece leave the stage or sink into the paper", () => {
    for (const [x, y] of [[-900, -900], [5000, 200], [500, 5000], [0, 1250]]) {
      let config = moveItem(mixed(), 5, x, y);
      for (let i = 0; i < 4; i++) {
        const sprites = compose(config);
        const wrap = sprites.find((s) => s.role === "wrap-front")!;
        const sprite = sprites.find((s) => s.itemId === 5)!;
        expect(sprite.x - sprite.width / 2).toBeGreaterThanOrEqual(0);
        expect(sprite.x + sprite.width / 2).toBeLessThanOrEqual(STAGE.width);
        expect(sprite.y - sprite.height / 2).toBeGreaterThanOrEqual(0);
        expect(sprite.y).toBeLessThan(neckline(sprite.x, wrap));
        config = addPiece(config, "girasol", "amarillo");
      }
    }
  });

  it("barely shifts the bouquet when one piece is added", () => {
    const species = elements.filter((e) => e.kind === "flower").map((e) => [e.id, e.variants[0].id] as const);
    const shifts: number[] = [];
    let config = build(["girasol", "amarillo", 1], ["rosa", "roja", 1], ["margarita", "blanca", 1]);
    while (config.items.length < 24) {
      const next = addPiece(config, ...species[config.items.length % species.length]);
      const after = compose(next);
      const pieces = compose(config).filter((s) => s.role === "piece");
      shifts.push(Math.max(...pieces.map((a) => {
        const b = after.find((s) => s.key === a.key)!;
        return Math.hypot(a.x - b.x, a.y - b.y);
      })));
      config = next;
    }
    // Small bouquets zoom out as they grow; bigger ones hold still.
    expect(Math.max(...shifts)).toBeLessThan(130);
    const settled = shifts.slice(8).sort((a, b) => a - b);
    expect(settled[Math.floor(settled.length / 2)]).toBeLessThan(15);
  });

  it("places the first flower at the center", () => {
    expect(place([], { id: 1, elementId: "girasol", variantId: "amarillo" }, "clasico").x).toBeCloseTo(0, 0);
  });
});

it("reads prices from the catalog when the piece is a product", () => {
  expect(unitPrice(getElement("rosa")!)).toBe(12500);
  expect(unitPrice(getElement("girasol")!)).toBe(11000);
  expect(unitPrice(getElement("florcita")!)).toBeNull();
});
