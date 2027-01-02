/* Copy for the pattern store pages. */

export const patternsPage = {
  path: "/patrones",
  navLabel: "Patrones",
  metaTitle: "Patrones de crochet en PDF",
  metaDescription:
    "Patrones de crochet en PDF de Tita Crochet, gratis y pagos. Descargá los gratuitos al instante o recibí en tu mail el que elijas comprar.",
  title: "Patrones",
  lead: "Instrucciones en PDF para tejer con tus propias manos.",
  previewNote: "Sección en preparación: todavía no está publicada.",
  empty: "Estamos preparando los primeros patrones.",
  free: {
    title: "Patrones gratis",
    lead: "Descargalos al instante, sin dejar tus datos.",
    cta: "Descargar PDF",
  },
  paid: {
    title: "Patrones a la venta",
    lead: "Elegí el tuyo, pagalo con Mercado Pago y te lo mandamos por mail.",
  },
};

export type PurchaseState = "aprobada" | "pendiente" | "rechazada";

/** Return pages from Mercado Pago. They never confirm a payment: the webhook does. */
export const purchasePages: Record<PurchaseState, { title: string; text: string }> = {
  aprobada: {
    title: "¡Gracias por tu compra!",
    text: "Cuando Mercado Pago nos confirma el pago, te mandamos el patrón en PDF al mail que nos dejaste. Suele llegar en unos minutos. Si no lo ves, revisá la carpeta de spam.",
  },
  pendiente: {
    title: "Tu pago está pendiente",
    text: "Apenas Mercado Pago lo acredite, te mandamos el patrón en PDF al mail que nos dejaste. No hace falta que hagas nada más en esta página.",
  },
  rechazada: {
    title: "No se completó el pago",
    text: "Mercado Pago no pudo procesar la compra. Podés intentarlo de nuevo con el mismo u otro medio de pago.",
  },
};
