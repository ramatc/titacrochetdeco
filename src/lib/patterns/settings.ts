const required = [
  "MERCADOPAGO_ACCESS_TOKEN",
  "MERCADOPAGO_WEBHOOK_SECRET",
  "RESEND_API_KEY",
  "PATTERNS_EMAIL_FROM",
] as const;

export function setting(name: (typeof required)[number]): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

/** Everything a sale needs, from the payment to the email. */
export function isStoreConfigured(): boolean {
  return required.every((name) => process.env[name]?.trim());
}
