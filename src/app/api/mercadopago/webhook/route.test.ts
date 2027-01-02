import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { patterns } from "@/data/patterns";

const { blobs, BlobNotFoundError } = vi.hoisted(() => ({
  blobs: new Map<string, string>(),
  BlobNotFoundError: class extends Error {},
}));
vi.mock("@vercel/blob", () => ({
  BlobNotFoundError,
  head: async (path: string) => {
    if (!blobs.has(path)) throw new BlobNotFoundError();
  },
  get: async (path: string) =>
    blobs.has(path) ? { statusCode: 200, stream: new Response(blobs.get(path)).body } : null,
  put: async (path: string, body: string) => void blobs.set(path, body),
}));

import { POST } from "./route";

const [pattern] = patterns;
const fetchMock = vi.fn();
let payment: Record<string, unknown>;
let resend: () => Response;

function notify({ id = "99", type = "payment", secret = "whsec" } = {}) {
  const v1 = createHmac("sha256", secret).update(`id:${id};request-id:r1;ts:1;`).digest("hex");
  return POST(
    new Request(`https://tita.test/api/mercadopago/webhook?data.id=${id}&type=${type}`, {
      method: "POST",
      headers: { "x-signature": `ts=1,v1=${v1}`, "x-request-id": "r1" },
    }),
  );
}
const emails = () => fetchMock.mock.calls.filter(([url]) => String(url).includes("resend.com"));

beforeEach(() => {
  blobs.clear();
  blobs.set(pattern.pdf, "%PDF");
  payment = {
    id: 99,
    status: "approved",
    transaction_amount: pattern.price,
    currency_id: "ARS",
    metadata: { pattern_slug: pattern.slug, delivery_email: "ana@example.com", price: pattern.price },
  };
  resend = () => Response.json({ id: "e1" });
  fetchMock.mockReset().mockImplementation(async (url: string) =>
    url.includes("resend.com") ? resend() : Response.json(payment),
  );
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("MERCADOPAGO_ACCESS_TOKEN", "token");
  vi.stubEnv("MERCADOPAGO_WEBHOOK_SECRET", "whsec");
  vi.stubEnv("RESEND_API_KEY", "key");
  vi.stubEnv("PATTERNS_EMAIL_FROM", "Tita <patrones@example.com>");
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("Mercado Pago webhook", () => {
  it("emails the PDF once and remembers the delivery", async () => {
    expect((await notify()).status).toBe(200);
    expect(await (await notify()).json()).toEqual({ result: "already-delivered" });

    expect(emails()).toHaveLength(1);
    const [, init] = emails()[0];
    expect(init.headers["Idempotency-Key"]).toBe("patron/99");
    expect(JSON.parse(init.body)).toMatchObject({
      to: ["ana@example.com"],
      attachments: [{ filename: `${pattern.slug}.pdf`, content: Buffer.from("%PDF").toString("base64") }],
    });
  });

  it("answers 401 to a bad signature without calling any service", async () => {
    expect((await notify({ secret: "other" })).status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("answers 200 to other notification types without looking up a payment", async () => {
    expect((await notify({ type: "merchant_order" })).status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("answers 500 and logs the reason when the email fails, then delivers on the retry", async () => {
    resend = () => Response.json({ message: "The domain is not verified" }, { status: 403 });
    expect((await notify()).status).toBe(500);
    const logged = vi.mocked(console.error).mock.calls.flat().map(String).join(" ");
    expect(logged).toContain("The domain is not verified");

    resend = () => Response.json({ id: "e1" });
    expect(await (await notify()).json()).toEqual({ result: "delivered" });
  });
});
