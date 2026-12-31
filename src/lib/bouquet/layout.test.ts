import { describe, expect, it } from "vitest";
import { elements, styles } from "@/data/bouquet";
import { getElement, unitPrice } from "./options";
import { arrange, compose, crowding, neckline, place, STAGE } from "./layout";
import { addPiece, emptyConfig, removeItem, removeLast } from "./config";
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

  it("places the first flower at the center", () => {
    expect(place([], { id: 1, elementId: "girasol", variantId: "amarillo" }, "clasico").x).toBeCloseTo(0, 0);
  });
});

it("reads prices from the catalog when the piece is a product", () => {
  expect(unitPrice(getElement("rosa")!)).toBe(12500);
  expect(unitPrice(getElement("girasol")!)).toBe(11000);
  expect(unitPrice(getElement("florcita")!)).toBeNull();
});
