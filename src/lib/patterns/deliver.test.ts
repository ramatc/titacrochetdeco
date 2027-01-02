import { describe, expect, it, vi } from "vitest";
import type { Pattern } from "@/types/pattern";
import { deliverPayment, type DeliveryDeps } from "./deliver";
import type { Payment } from "./mercadopago";

const pattern = { slug: "conejo", name: "Conejo", price: 5000, pdf: "patrones/conejo.pdf" } as Pattern;
const approved: Payment = {
  id: "99",
  status: "approved",
  amount: 5000,
  currency: "ARS",
  metadata: { pattern_slug: "conejo", delivery_email: "ana@example.com", price: 5000 },
};

function setup(payment: Payment = approved, overrides: Partial<DeliveryDeps> = {}) {
  const delivered = new Set<string>();
  const deps = {
    getPayment: vi.fn(async () => payment),
    findPattern: (slug: string) => (slug === "conejo" ? pattern : undefined),
    wasDelivered: vi.fn(async (id: string) => delivered.has(id)),
    readPdf: vi.fn(async () => Buffer.from("%PDF")),
    sendEmail: vi.fn(async () => {}),
    markDelivered: vi.fn(async (id: string) => void delivered.add(id)),
    ...overrides,
  };
  return deps;
}

describe("deliverPayment", () => {
  it("emails the PDF to the buyer when the payment is approved", async () => {
    const deps = setup();
    expect(await deliverPayment("99", deps)).toBe("delivered");
    expect(deps.readPdf).toHaveBeenCalledWith("patrones/conejo.pdf");
    expect(deps.sendEmail).toHaveBeenCalledWith({
      paymentId: "99",
      to: "ana@example.com",
      pattern,
      pdf: Buffer.from("%PDF"),
    });
    expect(deps.markDelivered).toHaveBeenCalledWith("99", "conejo");
  });

  it("sends a single email when the notification is repeated", async () => {
    const deps = setup();
    await deliverPayment("99", deps);
    expect(await deliverPayment("99", deps)).toBe("already-delivered");
    expect(deps.sendEmail).toHaveBeenCalledTimes(1);
  });

  it.each(["pending", "in_process", "rejected", "cancelled", "refunded", "charged_back"])(
    "sends nothing for a %s payment",
    async (status) => {
      const deps = setup({ ...approved, status });
      expect(await deliverPayment("99", deps)).toBe("ignored");
      expect(deps.sendEmail).not.toHaveBeenCalled();
    },
  );

  it("sends nothing when the amount or currency does not cover the price", async () => {
    for (const change of [{ amount: 4999 }, { amount: Number.NaN }, { currency: "USD" }]) {
      const deps = setup({ ...approved, ...change });
      expect(await deliverPayment("99", deps)).toBe("ignored");
      expect(deps.sendEmail).not.toHaveBeenCalled();
    }
  });

  it("sends nothing when the payment does not say what the price was", async () => {
    for (const price of [undefined, null, "", 0]) {
      const deps = setup({ ...approved, metadata: { ...approved.metadata, price } });
      expect(await deliverPayment("99", deps)).toBe("ignored");
    }
  });

  it("honours the price paid even if the catalog price went up later", async () => {
    const deps = setup(approved, { findPattern: () => ({ ...pattern, price: 9000 }) });
    expect(await deliverPayment("99", deps)).toBe("delivered");
  });

  it("ignores payments of the same account that are not pattern sales", async () => {
    const deps = setup({ ...approved, metadata: {} });
    expect(await deliverPayment("99", deps)).toBe("ignored");
  });

  it("fails, so it is retried, when a paid pattern cannot be delivered", async () => {
    const fail = async () => {
      throw new Error("down");
    };
    for (const broken of [{ findPattern: () => undefined }, { readPdf: fail }, { sendEmail: fail }]) {
      const deps = setup(approved, broken);
      await expect(deliverPayment("99", deps)).rejects.toThrow();
      expect(deps.markDelivered).not.toHaveBeenCalled();
    }
  });
});
