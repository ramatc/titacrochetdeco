"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { InquiryButton } from "@/components/InquiryButton";
import { buttonClasses } from "@/components/ui/Button";
import { bouquetPage } from "@/content/bouquet";
import { cardOptions, styles } from "@/data/bouquet";
import { downloadBlob, renderBouquet } from "@/lib/bouquet/export-image";
import { getStyle } from "@/lib/bouquet/options";
import { estimate } from "@/lib/bouquet/pricing";
import { cardPrintCss } from "@/lib/bouquet/print";
import { detailText, inquiryText } from "@/lib/bouquet/summary";
import { formatAmount } from "@/lib/format";
import type { BouquetConfig, Sprite } from "@/types/bouquet";
import { CardText } from "./CardStep";

type Status = "idle" | "working" | "done" | "error";

export function SummaryStep({ config, sprites }: { config: BouquetConfig; sprites: Sprite[] }) {
  const [withLogo, setWithLogo] = useState(true);
  const [download, setDownload] = useState<Status>("idle");
  const [copy, setCopy] = useState<Status>("idle");
  const { lines, total, pending } = estimate(config);
  const { card } = config;
  const message = inquiryText(config);
  const printCss = cardPrintCss(cardOptions.printSize);

  if (lines.length === 0) {
    return <p className="text-sm text-ink-soft">Sumá al menos una flor para ver el resumen de tu ramo.</p>;
  }

  const saveImage = async () => {
    setDownload("working");
    try {
      downloadBlob(await renderBouquet(sprites, withLogo), "mi-ramo-tita.png");
      setDownload("done");
    } catch {
      setDownload("error");
    }
  };

  const copyDetail = async () => {
    try {
      await navigator.clipboard.writeText(detailText(config));
      setCopy("done");
    } catch {
      setCopy("error");
    }
  };

  return (
    <div>
      {styles.filter((style) => style.approved).length > 1 && (
        <p className="mb-4 text-sm">Estilo: {getStyle(config.styleId).name.toLowerCase()}</p>
      )}
      <dl className="text-sm">
        {lines.map((line) => (
          <div key={line.id} className="flex justify-between gap-6 border-b border-line py-3">
            <dt className="first-letter:uppercase">{line.label}</dt>
            <dd className={line.amount === null ? "text-ink-soft" : "font-semibold tabular-nums"}>
              {line.amount === null ? "A confirmar" : formatAmount(line.amount)}
            </dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-6 pt-4">
          <dt>Precio estimado</dt>
          <dd className="text-2xl font-semibold tabular-nums">{total === 0 ? "A confirmar" : formatAmount(total)}</dd>
        </div>
      </dl>
      <p className="mt-2 text-xs leading-relaxed text-ink-soft">
        {pending.length > 0 && total > 0 ? "No incluye lo que figura a confirmar. " : ""}
        Sujeto a disponibilidad y confirmación de Tita.
      </p>

      {card.enabled && (
        <section aria-label="Dedicatoria" className="mt-6 bg-linen p-5">
          <h3 className="text-xs text-ink-soft">Dedicatoria</h3>
          <div className="mt-2 flex flex-col gap-1 font-serif text-lg leading-snug">
            <CardText card={card} empty="Todavía sin mensaje." />
          </div>
        </section>
      )}

      {/* On phones it stays in reach while the list is longer than the screen. */}
      <div className="sticky bottom-0 z-20 -mx-gutter mt-6 bg-cream px-gutter pt-3 md:mx-0 md:px-0 lg:static lg:mt-8 lg:pt-0">
        <InquiryButton message={message} copyFailedNote="No pudimos copiar. Abrí “Ver el mensaje” y copialo a mano.">
          {bouquetPage.cta}
        </InquiryButton>
      </div>
      <p className="text-xs leading-relaxed text-ink-soft">
        Copiamos el resumen y abrimos Instagram: solo tenés que pegarlo en el chat. Si querés, sumá la imagen de tu diseño.
      </p>
      <details className="mt-3 text-sm">
        <summary className="flex min-h-11 cursor-pointer items-center">Ver el mensaje</summary>
        <p className="whitespace-pre-line border border-line p-4 text-[0.8125rem] leading-relaxed select-all">{message}</p>
      </details>

      <div className="mt-6 border-t border-line pt-6">
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" checked={withLogo} onChange={(event) => setWithLogo(event.target.checked)} className="size-5 accent-moss" />
          Incluir el logo de Tita en la imagen
        </label>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <button type="button" className={buttonClasses("secondary")} disabled={download === "working"} onClick={saveImage}>
            {download === "working" ? "Preparando imagen…" : "Descargar mi diseño"}
          </button>
          <button type="button" className={buttonClasses("secondary")} onClick={copyDetail}>
            Copiar detalle completo
          </button>
          {card.enabled && printCss && (
            <button type="button" className={buttonClasses("secondary")} onClick={() => window.print()}>
              Imprimir dedicatoria
            </button>
          )}
        </div>
        <p aria-live="polite" className="mt-3 min-h-5 text-xs text-ink-soft">
          {download === "error" && "No pudimos crear la imagen. Revisá tu conexión y probá de nuevo. "}
          {download === "done" && "Listo, guardamos la imagen en tus descargas. "}
          {copy === "done" && "Copiamos el detalle, con la dedicatoria incluida."}
          {copy === "error" && "No pudimos copiar. Abrí “Ver el mensaje” y copialo a mano."}
        </p>
      </div>

      {card.enabled &&
        printCss &&
        createPortal(
          <div data-print-card="" className="hidden flex-col justify-center gap-[2mm] text-center font-serif text-[12pt] text-black">
            <style>{printCss}</style>
            <CardText card={card} />
          </div>,
          document.body,
        )}
    </div>
  );
}
