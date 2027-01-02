import type { Pattern } from "@/types/pattern";

export type CheckoutDeps = {
  findPattern: (slug: string) => Pattern | undefined;
  isConfigured: () => boolean;
  pdfExists: (path: string) => Promise<boolean>;
  createPreference: (pattern: Pattern, email: string) => Promise<string>;
};

export const checkoutErrors = {
  email: "Revisá el mail: lo necesitamos para mandarte el patrón.",
  unavailable: "Este patrón no está disponible por ahora. Escribinos por Instagram y lo vemos.",
  service: "No pudimos iniciar la compra. Probá de nuevo en unos minutos.",
};

/** Strict on purpose: an address the email service rejects would only fail after the payment. */
const emailPattern = /^[\w%+'-]+(\.[\w%+'-]+)*@([a-z0-9-]+\.)+[a-z]{2,}$/i;

/** Returns the payment URL, or the message to show. Never charges for what cannot be delivered. */
export async function startCheckout(
  slug: string,
  rawEmail: string,
  deps: CheckoutDeps,
): Promise<{ url: string } | { error: string }> {
  const email = rawEmail.trim();
  if (email.length > 254 || !emailPattern.test(email)) return { error: checkoutErrors.email };

  const pattern = deps.findPattern(slug);
  if (!pattern || !deps.isConfigured()) return { error: checkoutErrors.unavailable };

  try {
    if (!(await deps.pdfExists(pattern.pdf))) {
      console.error(`[patrones] Sale blocked, PDF missing: ${pattern.pdf}`);
      return { error: checkoutErrors.unavailable };
    }
    return { url: await deps.createPreference(pattern, email) };
  } catch (error) {
    console.error("[patrones] Checkout failed", error);
    return { error: checkoutErrors.service };
  }
}
