import { patternsPage, type PurchaseState } from "@/content/patterns";
import { absoluteUrl } from "@/lib/site-url";
import type { Pattern } from "@/types/pattern";
import { setting } from "./settings";

const API = "https://api.mercadopago.com";

export type Payment = {
  id: string;
  status: string;
  amount: number;
  currency: string;
  metadata: Record<string, unknown>;
};

async function request(path: string, init: RequestInit = {}) {
  const response = await fetch(`${API}${path}`, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
    headers: {
      Authorization: `Bearer ${setting("MERCADOPAGO_ACCESS_TOKEN")}`,
      "Content-Type": "application/json",
    },
  });
  if (!response.ok) throw new Error(`Mercado Pago ${path} answered ${response.status}`);
  return response.json();
}

/**
 * Creates a Checkout Pro payment and returns its URL. The metadata is copied to
 * the payment, and it is what the delivery relies on: only our token can set it.
 */
export async function createPreference(pattern: Pattern, email: string): Promise<string> {
  const back = (state: PurchaseState) => absoluteUrl(`${patternsPage.path}/compra/${state}`);

  const preference = await request("/checkout/preferences", {
    method: "POST",
    body: JSON.stringify({
      items: [
        {
          id: pattern.slug,
          title: pattern.name,
          description: "Patrón de crochet en PDF",
          quantity: 1,
          currency_id: "ARS",
          unit_price: pattern.price,
        },
      ],
      payer: { email },
      back_urls: { success: back("aprobada"), pending: back("pendiente"), failure: back("rechazada") },
      auto_return: "approved",
      statement_descriptor: "TITACROCHET",
      metadata: { pattern_slug: pattern.slug, delivery_email: email, price: pattern.price },
    }),
  });
  if (typeof preference.init_point !== "string") throw new Error("Mercado Pago sent no payment URL");
  return preference.init_point;
}

export async function getPayment(id: string): Promise<Payment> {
  const payment = await request(`/v1/payments/${encodeURIComponent(id)}`);
  return {
    id: String(payment.id),
    status: payment.status,
    amount: Number(payment.transaction_amount),
    currency: payment.currency_id,
    metadata: payment.metadata ?? {},
  };
}
