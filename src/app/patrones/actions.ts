"use server";

import { redirect } from "next/navigation";
import { getPattern } from "@/lib/patterns/catalog";
import { startCheckout } from "@/lib/patterns/checkout";
import { createPreference } from "@/lib/patterns/mercadopago";
import { isStoreConfigured } from "@/lib/patterns/settings";
import { pdfExists } from "@/lib/patterns/storage";

export type BuyState = { error?: string; email?: string };

export async function buyPattern(_previous: BuyState, formData: FormData): Promise<BuyState> {
  const slug = String(formData.get("slug") ?? "");
  const email = String(formData.get("email") ?? "");

  const result = await startCheckout(slug, email, {
    findPattern: getPattern,
    isConfigured: isStoreConfigured,
    pdfExists,
    createPreference,
  });
  if ("error" in result) return { error: result.error, email };
  redirect(result.url);
}
