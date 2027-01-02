import { BlobNotFoundError, get, head, put } from "@vercel/blob";

/* Private Vercel Blob store: the PDFs, plus one marker per delivered payment. */

const markerPath = (paymentId: string) => `entregas/${paymentId}.json`;

async function exists(path: string): Promise<boolean> {
  try {
    await head(path);
    return true;
  } catch (error) {
    if (error instanceof BlobNotFoundError) return false;
    throw error;
  }
}

export const pdfExists = (path: string) => exists(path);

export async function readPdf(path: string): Promise<Buffer> {
  // Skips the CDN copy, so a corrected PDF is sent from the first sale on.
  const file = await get(path, { access: "private", useCache: false });
  if (file?.statusCode !== 200) throw new Error(`PDF not found: ${path}`);
  return Buffer.from(await new Response(file.stream).arrayBuffer());
}

export const wasDelivered = (paymentId: string) => exists(markerPath(paymentId));

export async function markDelivered(paymentId: string, slug: string): Promise<void> {
  await put(markerPath(paymentId), JSON.stringify({ slug, deliveredAt: new Date().toISOString() }), {
    access: "private",
    contentType: "application/json",
    // Two simultaneous notifications may both get here; the email is deduplicated by Resend.
    allowOverwrite: true,
  });
}
