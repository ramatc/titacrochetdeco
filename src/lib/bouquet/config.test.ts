import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { cardOptions, elements, presets, ribbons, wraps } from "@/data/bouquet";
import { addPiece, applyPreset, countOf, emptyConfig, isEmpty, moveItem, recolorItem, setCard, tidy } from "./config";
import { estimate } from "./pricing";
import { detailText, inquiryText } from "./summary";
import { restore, serialize } from "./storage";
import { bouquetReducer, initialState } from "./history";
import { cardPrintCss } from "./print";

const add = (config: ReturnType<typeof emptyConfig>, element: string, variant: string, times: number) => {
  for (let i = 0; i < times; i++) config = addPiece(config, element, variant);
  return config;
};
/** Intl uses a non-breaking space after the currency sign. */
const plain = (text: string) => text.replace(/\u00a0/g, " ");

describe("pieces", () => {
  it("stops at the bouquet and per-piece limits", () => {
    expect(add(emptyConfig(), "rosa", "roja", 30).items).toHaveLength(24);
    expect(countOf(add(emptyConfig(), "pascal", "verde", 5), "pascal")).toBe(2);
  });

  it("ignores unknown and unavailable options", () => {
    expect(isEmpty(addPiece(emptyConfig(), "orquidea", "x"))).toBe(true);
    expect(isEmpty(addPiece(emptyConfig(), "rosa", "azul"))).toBe(true);
  });

  it("recolors and moves a single piece", () => {
    const config = add(emptyConfig(), "tulipan", "rojo", 2);
    expect(recolorItem(config, 1, "blanco").items.map((i) => i.variantId)).toEqual(["blanco", "rojo"]);
    expect(recolorItem(config, 1, "violeta")).toBe(config);
    const moved = moveItem(config, 2, 540, 380);
    expect(moved.items[0]).toBe(config.items[0]);
    expect(moved.items[1]).toMatchObject({ x: config.items[1].x, y: config.items[1].y, dx: expect.any(Number) });
  });

  it("builds every preset completely", () => {
    for (const preset of presets) {
      const total = preset.pieces.reduce((sum, p) => sum + p.quantity, 0);
      expect(applyPreset(emptyConfig(), preset).items).toHaveLength(total);
    }
  });
});

describe("estimate", () => {
  it("multiplies quantities by unit prices and groups variants", () => {
    const config = add(add(emptyConfig(), "girasol", "amarillo", 2), "rosa", "roja", 1);
    const result = estimate(config);
    expect(result.total).toBe(2 * 11000 + 12500);
    expect(result.lines[0]).toMatchObject({ label: "2 girasoles", amount: 22000 });
  });

  it("lists missing prices as pending instead of counting them as zero", () => {
    const config = { ...add(emptyConfig(), "florcita", "blanca", 2), ribbonId: "roja" };
    const result = estimate(setCard(config, { enabled: true }));
    expect(result.total).toBe(0);
    expect(result.lines.every((line) => line.amount === null)).toBe(true);
    expect(result.pending).toEqual(["2 florcitas blancas", "Papel kraft", "Cinta roja", "Tarjeta con dedicatoria"]);
  });

  it("adds the card's cost once Tita sets it", () => {
    const config = add(emptyConfig(), "rosa", "roja", 1);
    cardOptions.price = 2500;
    try {
      expect(estimate(config).total).toBe(12500);
      expect(estimate(setCard(config, { enabled: true })).total).toBe(15000);
    } finally {
      cardOptions.price = null;
    }
  });

  it("charges nothing for an empty bouquet", () => {
    expect(estimate(emptyConfig())).toEqual({ lines: [], total: 0, pending: [] });
  });
});

describe("summary", () => {
  const config = setCard(add(add(emptyConfig(), "girasol", "amarillo", 2), "rosa", "roja", 1), {
    enabled: true, recipient: "Sofía", message: "¡Feliz cumpleaños!\nTe quiero", signature: "Ñata",
  });

  it("writes the inquiry without the private text", () => {
    const text = plain(inquiryText(config));
    expect(text).toContain("¡Hola, Tita! Armé un ramo personalizado desde la web y quería consultar por su disponibilidad.");
    expect(text).toContain("Flores:\n- 2 girasoles\n- 1 rosa roja");
    expect(text).toContain("Envoltorio: papel kraft");
    expect(text).toContain("Dedicatoria: incluida");
    expect(text).toContain("Precio estimado: $ 34.500 + a confirmar: papel kraft, tarjeta con dedicatoria");
    expect(text).toContain("¿Podemos coordinar el pedido?");
    expect(text).not.toContain("Sofía");
  });

  it("includes the full card in the detail", () => {
    expect(detailText(config)).toContain("Para: Sofía\n¡Feliz cumpleaños!\nTe quiero\nFirma: Ñata");
  });

  it("does not print an amount when every price is pending", () => {
    expect(inquiryText(add(emptyConfig(), "florcita", "blanca", 1))).toContain("Precio estimado: a confirmar");
  });
});

describe("card", () => {
  it("applies length and line limits and keeps Spanish characters", () => {
    const { limits } = cardOptions;
    const card = setCard(emptyConfig(), { message: "ñ".repeat(500), recipient: "Á".repeat(90) }).card;
    expect(card.message).toHaveLength(limits.message);
    expect(card.recipient).toHaveLength(limits.recipient);
    expect(setCard(emptyConfig(), { message: "a\n".repeat(20) }).card.message.split("\n")).toHaveLength(limits.lines);
    expect(setCard(emptyConfig(), { recipient: "Ana\nLuz" }).card.recipient).toBe("Ana Luz");
  });

  it("only prints with a confirmed physical size", () => {
    expect(cardPrintCss(null)).toBeNull();
    expect(cardPrintCss({ width: 90, height: 50, margin: 5 })).toContain("size: 90mm 50mm");
  });
});

describe("wrapping", () => {
  it("only offers kraft paper, presets included", () => {
    expect(wraps.map((wrap) => wrap.id)).toEqual(["kraft"]);
    expect(presets.every((preset) => preset.wrapId === "kraft")).toBe(true);
  });

  it("offers ribbons in many colors, each with its own image", () => {
    expect(ribbons.length).toBeGreaterThanOrEqual(12);
    expect(new Set(ribbons.map((ribbon) => ribbon.id)).size).toBe(ribbons.length);
    expect(new Set(ribbons.map((ribbon) => ribbon.asset.src)).size).toBe(ribbons.length);
    for (const { asset } of ribbons) expect(existsSync(`public${asset.src}`)).toBe(true);
  });

  it.each(["blanco", "tul"])("moves a bouquet saved with %s to kraft and reports it", (wrapId) => {
    const config = { ...add(emptyConfig(), "rosa", "roja", 1), wrapId, ribbonId: "roja" };
    const result = restore(serialize(config))!;
    expect(result.config).toEqual({ ...config, wrapId: "kraft" });
    expect(result.dropped).toBe(1);
  });
});

describe("storage", () => {
  it("round-trips the configuration without prices", () => {
    const config = setCard(add(emptyConfig(), "tulipan", "celeste", 3), { enabled: true, message: "Hola" });
    expect(serialize(config)).not.toContain("price");
    expect(restore(serialize(config))).toEqual({ config, dropped: 0 });
  });

  it("drops pieces that no longer exist and reports them", () => {
    const saved = JSON.parse(serialize(add(emptyConfig(), "rosa", "roja", 2)));
    saved.config.items[0].elementId = "retirada";
    saved.config.wrapId = "retirado";
    const result = restore(JSON.stringify(saved))!;
    expect(result.config.items).toHaveLength(1);
    expect(result.config.wrapId).toBe("kraft");
    expect(result.dropped).toBe(2);
  });

  it("drops unavailable variants", () => {
    const variant = elements.find((e) => e.id === "tulipan")!.variants[0];
    const saved = serialize(add(emptyConfig(), "tulipan", variant.id, 1));
    variant.available = false;
    try {
      expect(restore(saved)!.config.items).toHaveLength(0);
    } finally {
      variant.available = true;
    }
  });

  it.each([null, "", "{", "[]", '{"version":99}', '{"version":1,"config":{"items":[{"id":"x"}]}}'])("survives bad data %s", (raw) => {
    const result = restore(raw);
    if (result) expect(isEmpty(result.config)).toBe(true);
  });

  it("keeps manual positions and ignores broken ones", () => {
    const config = moveItem(add(emptyConfig(), "rosa", "roja", 2), 1, 450, 400);
    expect(restore(serialize(config))!.config).toEqual(config);
    const saved = JSON.parse(serialize(config));
    saved.config.items[0].dx = "far";
    expect(restore(JSON.stringify(saved))!.config.items[0].dx).toBeUndefined();
  });

  it("treats a chosen ribbon as progress worth keeping", () => {
    expect(isEmpty(emptyConfig())).toBe(true);
    expect(isEmpty({ ...emptyConfig(), ribbonId: "roja" })).toBe(false);
  });

  it("never reuses an id after restoring", () => {
    const saved = JSON.parse(serialize(add(emptyConfig(), "rosa", "roja", 2)));
    saved.config.nextId = 1;
    const next = addPiece(restore(JSON.stringify(saved))!.config, "rosa", "roja");
    expect(new Set(next.items.map((i) => i.id)).size).toBe(3);
  });
});

describe("history", () => {
  it("does not record steps that change nothing", () => {
    let state = initialState();
    const tidyUp = () => (state = bouquetReducer(state, { type: "update", update: tidy }));
    state = bouquetReducer(state, { type: "update", update: (c) => add(c, "rosa", "roja", 3) });
    tidyUp();
    const steps = state.past.length;
    tidyUp();
    expect(state.past).toHaveLength(steps);
  });

  it("undoes and redoes, but skips typing in the card", () => {
    let state = initialState();
    const step = (update: (c: typeof state.present) => typeof state.present, track = true) => {
      state = bouquetReducer(state, { type: "update", update, track });
    };
    step((c) => addPiece(c, "rosa", "roja"));
    step((c) => setCard(c, { message: "Hola" }), false);
    step((c) => addPiece(c, "rosa", "roja"));
    state = bouquetReducer(state, { type: "undo" });
    expect(state.present.items).toHaveLength(1);
    expect(state.present.card.message).toBe("Hola");
    state = bouquetReducer(state, { type: "undo" });
    expect(state.present.items).toHaveLength(0);
    expect(state.present.card.message).toBe("Hola");
    state = bouquetReducer(state, { type: "redo" });
    state = bouquetReducer(state, { type: "redo" });
    expect(state.present.items).toHaveLength(2);
    step((c) => c);
    expect(state.past).toHaveLength(2);
  });
});
