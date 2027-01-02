import { styles } from "@/data/bouquet";
import { formatAmount } from "@/lib/format";
import type { BouquetConfig } from "@/types/bouquet";
import { getRibbon, getStyle, getWrap } from "./options";
import { discountLabel, estimate, pieceCounts } from "./pricing";

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

export function priceText(config: BouquetConfig): string {
  const { total, pending } = estimate(config);
  if (total === 0) return "a confirmar";
  const amount = formatAmount(total);
  return pending.length ? `${amount} + a confirmar: ${pending.map(lowerFirst).join(", ")}` : amount;
}

function discountText(config: BouquetConfig): string[] {
  const { discount } = estimate(config);
  return discount > 0 ? [`${discountLabel}: ${formatAmount(-discount)}`] : [];
}

function body(config: BouquetConfig): string[] {
  const pieces = pieceCounts(config);
  const flowers = pieces.filter((piece) => piece.kind === "flower");
  const complements = pieces.filter((piece) => piece.kind === "complement");
  const ribbon = getRibbon(config.ribbonId);
  return [
    ...(flowers.length ? [["Flores:", ...flowers.map((piece) => `- ${piece.label}`)].join("\n"), ""] : []),
    ...(styles.filter((style) => style.approved).length > 1 ? [`Estilo: ${getStyle(config.styleId).name.toLowerCase()}`] : []),
    `Envoltorio: ${lowerFirst(getWrap(config.wrapId)?.name ?? "a confirmar")}${ribbon ? ` con ${lowerFirst(ribbon.name)}` : ""}`,
    ...(complements.length ? [`Complementos: ${complements.map((piece) => piece.label).join(", ")}`] : []),
  ];
}

/** Message for Tita. The card text is left out: it may hold personal data. */
export function inquiryText(config: BouquetConfig): string {
  return [
    "¡Hola, Tita! Armé un ramo personalizado desde la web y quería consultar por su disponibilidad.",
    "",
    ...body(config),
    `Dedicatoria: ${config.card.enabled ? "incluida" : "sin tarjeta"}`,
    "",
    ...discountText(config),
    `Precio estimado: ${priceText(config)}`,
    "",
    "¿Podemos coordinar el pedido?",
  ].join("\n");
}

/** Everything needed to make the bouquet, card text included. */
export function detailText(config: BouquetConfig): string {
  const { card } = config;
  return [
    "Mi ramo · Tita Crochet",
    "",
    ...body(config),
    ...(card.enabled
      ? [
          "",
          "Dedicatoria",
          ...(card.recipient ? [`Para: ${card.recipient}`] : []),
          ...(card.message ? [card.message] : []),
          ...(card.signature ? [`Firma: ${card.signature}`] : []),
        ]
      : ["Dedicatoria: sin tarjeta"]),
    "",
    ...discountText(config),
    `Precio estimado: ${priceText(config)}`,
    "Sujeto a disponibilidad y confirmación de Tita.",
  ].join("\n");
}

/** Text alternative for the preview image. */
export function describeBouquet(config: BouquetConfig): string {
  const pieces = pieceCounts(config);
  if (!pieces.length) return "Ramo vacío, todavía sin flores.";
  const ribbon = getRibbon(config.ribbonId);
  const extras = [
    lowerFirst(getWrap(config.wrapId)?.name ?? ""),
    ...(ribbon ? [lowerFirst(ribbon.name)] : []),
    ...(config.card.enabled ? ["tarjeta con dedicatoria"] : []),
  ].filter(Boolean);
  return `Ramo con ${pieces.map((piece) => piece.label).join(", ")}, en ${extras.join(", ")}.`;
}
