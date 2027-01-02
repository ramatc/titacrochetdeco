import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { freePatterns, patterns } from "@/data/patterns";

async function catalogWith(patternsPublished: boolean, patternSalesOpen = patternsPublished) {
  vi.resetModules();
  vi.doMock("@/data/patterns", () => ({
    patternsPublished,
    patternSalesOpen,
    patterns: [{ slug: "a" }, { slug: "a-draft", draft: true }],
    freePatterns: [{ slug: "b" }, { slug: "b-draft", draft: true }],
  }));
  return import("./catalog");
}

afterEach(() => vi.doUnmock("@/data/patterns"));

describe("pattern catalog", () => {
  it("shows drafts before launch and hides them after it", async () => {
    const before = await catalogWith(false);
    expect(before.getPatterns().map((p) => p.slug)).toEqual(["a", "a-draft"]);
    expect(before.getFreePatterns().map((p) => p.slug)).toEqual(["b", "b-draft"]);

    const after = await catalogWith(true);
    expect(after.getPatterns().map((p) => p.slug)).toEqual(["a"]);
    expect(after.getFreePatterns().map((p) => p.slug)).toEqual(["b"]);
  });

  it("can launch the free patterns while the sale is still being tested", async () => {
    const catalog = await catalogWith(true, false);
    expect(catalog.getFreePatterns().map((p) => p.slug)).toEqual(["b"]);
    expect(catalog.getListedPatterns()).toEqual([]);
    expect(catalog.getPattern("a-draft")).toBeDefined();
  });

  it("lists the patterns for sale before launch and once the sale is open", async () => {
    expect((await catalogWith(false)).getListedPatterns().map((p) => p.slug)).toEqual(["a", "a-draft"]);
    expect((await catalogWith(true)).getListedPatterns().map((p) => p.slug)).toEqual(["a"]);
  });

  it("never offers a free pattern for sale", async () => {
    const catalog = await catalogWith(false);
    expect(catalog.getPattern("a")).toBeDefined();
    expect(catalog.getPattern("b")).toBeUndefined();
  });
});

describe("pattern data", () => {
  it("has a real, downloadable PDF for every free pattern", () => {
    expect(Array.isArray(freePatterns)).toBe(true);
    for (const { file } of freePatterns) {
      expect(file).toMatch(/^\/patrones-gratis\/[a-z0-9-]+\.pdf$/);
      const path = join(process.cwd(), "public", file);
      expect(existsSync(path), file).toBe(true);
      expect(readFileSync(path).subarray(0, 5).toString()).toBe("%PDF-");
    }
  });

  it("keeps every PDF on sale out of the public folder", () => {
    for (const { pdf } of patterns) expect(existsSync(join(process.cwd(), "public", pdf)), pdf).toBe(false);
  });
});
