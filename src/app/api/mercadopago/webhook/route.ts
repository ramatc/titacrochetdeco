import { patterns } from "@/data/patterns";
import { deliverPayment } from "@/lib/patterns/deliver";
import { sendPatternEmail } from "@/lib/patterns/email";
import { getPayment } from "@/lib/patterns/mercadopago";
import { setting } from "@/lib/patterns/settings";
import { isValidSignature } from "@/lib/patterns/signature";
import { markDelivered, readPdf, wasDelivered } from "@/lib/patterns/storage";

/**
 * Payment notifications from Mercado Pago. The body is not trusted: the payment
 * is read from the API. Any answer other than 200 or 201 makes Mercado Pago retry.
 */
export async function POST(request: Request) {
  const params = new URL(request.url).searchParams;
  const dataId = params.get("data.id") ?? "";

  try {
    const signed = isValidSignature({
      signature: request.headers.get("x-signature"),
      requestId: request.headers.get("x-request-id"),
      dataId,
      secret: setting("MERCADOPAGO_WEBHOOK_SECRET"),
    });
    if (!signed) return Response.json({ error: "invalid signature" }, { status: 401 });
    if (params.get("type") !== "payment") return Response.json({ result: "ignored" });

    const result = await deliverPayment(dataId, {
      getPayment,
      // Every pattern, even one no longer on sale: it may have been paid before.
      findPattern: (slug) => patterns.find((pattern) => pattern.slug === slug),
      wasDelivered,
      readPdf,
      sendEmail: sendPatternEmail,
      markDelivered,
    });
    return Response.json({ result });
  } catch (error) {
    console.error("[patrones] Delivery failed for payment", dataId, error);
    return Response.json({ error: "delivery failed" }, { status: 500 });
  }
}
