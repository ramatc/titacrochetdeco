import { createHmac, timingSafeEqual } from "node:crypto";

type SignedNotification = {
  /** `x-signature` header: "ts=<timestamp>,v1=<hex hmac>". */
  signature: string | null;
  /** `x-request-id` header. */
  requestId: string | null;
  /** `data.id` query parameter. */
  dataId: string;
  secret: string;
};

/** Checks that a webhook notification was signed by Mercado Pago. */
export function isValidSignature({ signature, requestId, dataId, secret }: SignedNotification): boolean {
  if (!signature || !requestId || !dataId || !secret) return false;

  const parts = new Map(
    signature.split(",").map((part) => {
      const [key, value = ""] = part.split("=", 2);
      return [key.trim(), value.trim()] as const;
    }),
  );
  const ts = parts.get("ts");
  const received = parts.get("v1");
  if (!ts || !/^\d+$/.test(ts) || !received) return false;

  const expected = createHmac("sha256", secret)
    .update(`id:${dataId};request-id:${requestId};ts:${ts};`)
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(received);
  return a.length === b.length && timingSafeEqual(a, b);
}
