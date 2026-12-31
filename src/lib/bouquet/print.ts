import type { CardOptions } from "@/types/bouquet";

/**
 * Page rules for the printable card, or `null` while Tita has not confirmed
 * its physical size. Everything but the `[data-print-card]` element is hidden.
 */
export function cardPrintCss(size: CardOptions["printSize"]): string | null {
  if (!size) return null;
  return `@media print {
  @page { size: ${size.width}mm ${size.height}mm; margin: 0; }
  html, body { background: #fff; }
  body > *:not([data-print-card]) { display: none !important; }
  [data-print-card] { display: flex !important; width: ${size.width}mm; height: ${size.height}mm; padding: ${size.margin}mm; }
}`;
}
