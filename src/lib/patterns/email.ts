import { instagram, site } from "@/content/site";
import type { Pattern } from "@/types/pattern";
import { setting } from "./settings";

type PatternEmail = { paymentId: string; to: string; pattern: Pattern; pdf: Buffer };

/** Emails the PDF. The idempotency key stops Resend from sending a payment twice within 24 hours. */
export async function sendPatternEmail({ paymentId, to, pattern, pdf }: PatternEmail): Promise<void> {
  const paragraphs = [
    "¡Hola!",
    `Gracias por tu compra. Te dejamos adjunto el PDF de "${pattern.name}".`,
    "Guardalo en tu compu o en tu celular para tenerlo siempre a mano. Es para tu uso personal: te pedimos que no lo compartas ni lo revendas.",
    `Si tenés alguna duda, escribinos por Instagram: ${instagram.profileUrl}`,
    `Número de pago en Mercado Pago: ${paymentId}`,
    `¡Que disfrutes el tejido!\n${site.name}`,
  ];

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
    headers: {
      Authorization: `Bearer ${setting("RESEND_API_KEY")}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `patron/${paymentId}`,
    },
    body: JSON.stringify({
      from: setting("PATTERNS_EMAIL_FROM"),
      to: [to],
      subject: `Tu patrón: ${pattern.name}`,
      text: paragraphs.join("\n\n"),
      attachments: [{ filename: `${pattern.slug}.pdf`, content: pdf.toString("base64") }],
    }),
  });
  if (!response.ok) {
    const reason = (await response.text()).slice(0, 300);
    throw new Error(`Resend answered ${response.status}: ${reason}`);
  }
}
