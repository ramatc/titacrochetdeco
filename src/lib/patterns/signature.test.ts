import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { isValidSignature } from "./signature";

const secret = "test-secret";
const sign = (manifest: string, key = secret) => createHmac("sha256", key).update(manifest).digest("hex");
const hash = sign("id:123;request-id:req-1;ts:1742505638683;");
const valid = { signature: `ts=1742505638683,v1=${hash}`, requestId: "req-1", dataId: "123", secret };

describe("isValidSignature", () => {
  it("accepts a notification signed by Mercado Pago", () => {
    expect(isValidSignature(valid)).toBe(true);
  });

  it("rejects a signature for another payment, request or secret", () => {
    expect(isValidSignature({ ...valid, dataId: "124" })).toBe(false);
    expect(isValidSignature({ ...valid, requestId: "req-2" })).toBe(false);
    expect(isValidSignature({ ...valid, secret: "other" })).toBe(false);
  });

  it("rejects missing or malformed headers", () => {
    for (const signature of [null, "", "v1=abc", "ts=1742505638683", `ts=x,v1=${hash}`, "garbage"]) {
      expect(isValidSignature({ ...valid, signature })).toBe(false);
    }
    expect(isValidSignature({ ...valid, requestId: null })).toBe(false);
  });

  it("never validates against an empty secret", () => {
    const signature = `ts=1,v1=${sign("id:123;request-id:req-1;ts:1;", "")}`;
    expect(isValidSignature({ ...valid, signature, secret: "" })).toBe(false);
  });
});
