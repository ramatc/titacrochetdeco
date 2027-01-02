import type { Pattern } from "@/types/pattern";
import type { Payment } from "./mercadopago";

export type DeliveryDeps = {
  getPayment: (id: string) => Promise<Payment>;
  findPattern: (slug: string) => Pattern | undefined;
  wasDelivered: (paymentId: string) => Promise<boolean>;
  readPdf: (path: string) => Promise<Buffer>;
  sendEmail: (email: { paymentId: string; to: string; pattern: Pattern; pdf: Buffer }) => Promise<void>;
  markDelivered: (paymentId: string, slug: string) => Promise<void>;
};

export type DeliveryResult = "delivered" | "already-delivered" | "ignored";

/**
 * Emails the pattern of a payment. Throws when a paid pattern could not be
 * delivered, so the webhook fails and Mercado Pago notifies again later.
 */
export async function deliverPayment(paymentId: string, deps: DeliveryDeps): Promise<DeliveryResult> {
  const payment = await deps.getPayment(paymentId);
  if (payment.status !== "approved") return "ignored";

  const { pattern_slug: slug, delivery_email: to, price } = payment.metadata;
  // Other payments of the same Mercado Pago account carry no pattern data.
  if (typeof slug !== "string" || typeof to !== "string") return "ignored";

  // The price at checkout time, so a later catalog change does not block a paid order.
  const covered = 
    typeof price === "number" && price > 0 && payment.currency === "ARS" && payment.amount >= price;
  if (!covered) {
    console.error(`[patrones] Payment ${payment.id} does not cover the price of ${slug}`);
    return "ignored";
  }

  if (await deps.wasDelivered(payment.id)) return "already-delivered";

  const pattern = deps.findPattern(slug);
  if (!pattern) throw new Error(`Paid pattern is missing from the catalog: ${slug}`);

  const pdf = await deps.readPdf(pattern.pdf);
  await deps.sendEmail({ paymentId: payment.id, to, pattern, pdf });
  await deps.markDelivered(payment.id, slug);
  return "delivered";
}
