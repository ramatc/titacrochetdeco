import { describe, expect, it, vi } from "vitest";
import type { Pattern } from "@/types/pattern";
import { checkoutErrors, startCheckout, type CheckoutDeps } from "./checkout";

const pattern = { slug: "conejo", name: "Conejo", price: 5000, pdf: "patrones/conejo.pdf" } as Pattern;

function setup(overrides: Partial<CheckoutDeps> = {}) {
  return {
    findPattern: (slug: string) => (slug === "conejo" ? pattern : undefined),
    isConfigured: () => true,
    pdfExists: vi.fn(async () => true),
    createPreference: vi.fn(async () => "https://mercadopago.test/pay"),
    ...overrides,
  };
}

describe("startCheckout", () => {
  it("creates the payment with the catalog pattern and the trimmed email", async () => {
    const deps = setup();
    expect(await startCheckout("conejo", "  ana@example.com ", deps)).toEqual({
      url: "https://mercadopago.test/pay",
    });
    expect(deps.createPreference).toHaveBeenCalledWith(pattern, "ana@example.com");
  });

  it.each(["", "ana", "ana@", "ana@example", "a na@example.com", "a@b.com,c@d.com", "ana..paz@example.com", "ana.@example.com", ".ana@example.com", "ana@example..com", "muñeca@example.com", `${"a".repeat(250)}@b.com`])(
    "rejects the email %j",
    async (email) => {
      const deps = setup();
      expect(await startCheckout("conejo", email, deps)).toEqual({ error: checkoutErrors.email });
      expect(deps.createPreference).not.toHaveBeenCalled();
    },
  );

  it.each(["ana.paz+tita@mail.example.com.ar", "ANA_1-2@example.com"])("accepts the email %j", async (email) => {
    expect(await startCheckout("conejo", email, setup())).toHaveProperty("url");
  });

  it("never charges for a pattern that could not be delivered", async () => {
    const cases: Partial<CheckoutDeps>[] = [
      { findPattern: () => undefined },
      { isConfigured: () => false },
      { pdfExists: async () => false },
    ];
    for (const change of cases) {
      const deps = setup(change);
      expect(await startCheckout("conejo", "ana@example.com", deps)).toEqual({
        error: checkoutErrors.unavailable,
      });
      expect(deps.createPreference).not.toHaveBeenCalled();
    }
  });

  it("reports a service failure instead of crashing", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const deps = setup({
      createPreference: async () => {
        throw new Error("down");
      },
    });
    expect(await startCheckout("conejo", "ana@example.com", deps)).toEqual({ error: checkoutErrors.service });
  });
});
