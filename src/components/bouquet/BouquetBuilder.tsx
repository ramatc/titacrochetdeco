"use client";

import { Expand, Redo2, Undo2, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
import { buttonClasses } from "@/components/ui/Button";
import { pillClasses } from "@/components/ui/Pill";
import { bouquetBuilderPublished, flowerDiscount, maxFlowers, presets, ribbons, styles, wraps } from "@/data/bouquet";
import { applyPreset, isEmpty, emptyConfig, flowerCount, moveItem, recolorItem, removeItem, setComplement, setStyle, tidy } from "@/lib/bouquet/config";
import { bouquetReducer, initialState } from "@/lib/bouquet/history";
import { compose } from "@/lib/bouquet/layout";
import { getElement, getVariant, isComplement, unitPrice } from "@/lib/bouquet/options";
import { estimate } from "@/lib/bouquet/pricing";
import { elementsOf, restore, serialize, STORAGE_KEY } from "@/lib/bouquet/storage";
import { describeBouquet } from "@/lib/bouquet/summary";
import { formatAmount } from "@/lib/format";
import type { Asset, BouquetConfig } from "@/types/bouquet";
import { BouquetPreview } from "./BouquetPreview";
import { CardStep } from "./CardStep";
import { Choice } from "./Choice";
import { PieceOption } from "./PieceOption";
import { SummaryStep } from "./SummaryStep";

const steps = [
  { id: "flores", label: "Flores", title: "Elegí las flores" },
  { id: "envoltorio", label: "Envoltorio", title: "Elegí el envoltorio" },
  { id: "complementos", label: "Complementos", title: "Sumá un detalle" },
  { id: "tarjeta", label: "Tarjeta", title: "Escribí una dedicatoria" },
  { id: "resumen", label: "Resumen", title: "Tu ramo" },
] as const;

const iconButton =
  "inline-flex size-11 items-center justify-center rounded-full border border-line-control bg-cream text-ink transition-colors duration-300 not-aria-disabled:hover:border-ink aria-disabled:cursor-default aria-disabled:border-line aria-disabled:text-line-control";

const swatchSample = (color: string) => (
  <span aria-hidden="true" className="block h-12 border-b border-line" style={{ backgroundColor: color }} />
);

/** `children` is the server-rendered page heading. */
const complementSample = (asset?: Asset) => (
  <span aria-hidden="true" className="relative block aspect-square border-b border-line bg-linen">
    {asset?.src && <Image src={asset.src} alt="" fill unoptimized className="object-contain p-4" />}
  </span>
);

export function BouquetBuilder({ children }: { children: ReactNode }) {
  const [{ past, present: config, future, notice }, dispatch] = useReducer(bouquetReducer, undefined, initialState);
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const loaded = useRef(false);
  const saving = useRef(false);
  const panel = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const resetDialog = useRef<HTMLDialogElement>(null);
  const zoomDialog = useRef<HTMLDialogElement>(null);

  // Saved progress is only known in the browser, after the first render.
  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    try {
      const saved = restore(localStorage.getItem(STORAGE_KEY));
      if (!saved) return;
      const notice =
        saved.dropped > 0
          ? "Quitamos opciones que ya no están disponibles."
          : isEmpty(saved.config)
            ? ""
            : "Recuperamos el ramo que estabas armando.";
      dispatch({ type: "replace", config: saved.config, notice });
    } catch {
      // Storage can be blocked: the builder still works, without saving.
    }
  }, []);

  useEffect(() => {
    // The first run still holds the blank state, not the visitor's progress.
    if (!saving.current) {
      saving.current = true;
      return;
    }
    // Written right away: a delay would lose the last change when leaving.
    try {
      if (isEmpty(config)) localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, serialize(config));
    } catch {
      // See above.
    }
  }, [config]);

  const update = (change: (current: BouquetConfig) => BouquetConfig, track = true) =>
    dispatch({ type: "update", update: change, track });

  const sprites = useMemo(() => compose(config), [config]);
  const description = useMemo(() => describeBouquet(config), [config]);
  const { total, discount, pending, lines } = useMemo(() => estimate(config), [config]);

  const step = steps[stepIndex];
  const count = config.items.length;
  const full = flowerCount(config.items) >= maxFlowers;
  const complement = config.items.find(isComplement);
  const approvedStyles = styles.filter((style) => style.approved);
  const selected = config.items.find((item) => item.id === selectedId);
  const selectedElement = selected && getElement(selected.elementId);

  const goTo = (index: number) => {
    setStepIndex(index);
    setSelectedId(null);
    requestAnimationFrame(() => {
      focusHeading();
      const top = panel.current?.getBoundingClientRect().top ?? 0;
      // On phones the preview is pinned above the panel: bring its start back.
      if (window.matchMedia("(max-width: 1023px)").matches || top < 0) panel.current?.scrollIntoView({ block: "start" });
    });
  };

  /** For controls that disappear when used: keeps keyboard focus in the page. */
  const focusHeading = () => heading.current?.focus({ preventScroll: true });

  const moveBy = (id: number, dx: number, dy: number) =>
    update((current) => {
      const sprite = compose(current).find((candidate) => candidate.itemId === id);
      return sprite ? moveItem(current, id, sprite.x + dx, sprite.y + dy) : current;
    });

  const price = (
    <div>
      <p className="text-xs text-ink-soft">
        Precio estimado{count > 0 && ` · ${count} ${count === 1 ? "pieza" : "piezas"}`}
      </p>
      <p aria-live="polite" className="mt-1 text-2xl font-semibold tabular-nums md:text-[1.75rem]">
        {lines.length === 0 ? formatAmount(0) : total === 0 ? "A confirmar" : formatAmount(total)}
      </p>
      {discount > 0 && <p className="mt-1 text-xs text-ink-soft">Con {formatAmount(discount)} de descuento</p>}
      {pending.length > 0 && total > 0 && <p className="mt-1 text-xs text-ink-soft">+ {pending.length} a confirmar</p>}
    </div>
  );

  const isLast = stepIndex === steps.length - 1;
  const nextButton = !isLast && (
    <button type="button" className={buttonClasses("primary", "disabled:opacity-50")} disabled={count === 0} onClick={() => goTo(stepIndex + 1)}>
      {stepIndex === steps.length - 2 ? "Ver resumen" : "Seguir"}
    </button>
  );

  return (
    <div className="page-container pb-16 lg:grid lg:grid-cols-[minmax(0,57fr)_minmax(0,43fr)] lg:grid-rows-[auto_1fr] lg:gap-x-14 xl:gap-x-20">
      <div className="lg:col-start-1">
        {children}
        {!bouquetBuilderPublished && (
          <p className="mt-4 text-xs text-clay">En preparación: imágenes provisorias y precios en revisión.</p>
        )}
      </div>

      <section
        aria-label="Vista previa del ramo"
        className="sticky top-16 z-20 -mx-gutter mt-5 self-start border-b border-line bg-cream px-gutter pb-3 md:mx-0 md:px-0 lg:top-20 lg:z-0 lg:col-start-1 lg:mt-6 lg:border-0 lg:pb-0"
      >
        <div className="relative bg-linen">
          <BouquetPreview
            sprites={sprites}
            description={description}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onMove={moveBy}
            className={`mx-auto h-[32svh] min-h-56 lg:h-[clamp(22rem,calc(100svh-27rem),44rem)] ${count === 0 ? "bouquet-stage-empty" : ""}`}
          />
          {count === 0 && (
            <p className="pointer-events-none absolute inset-x-6 top-[38%] text-center text-base font-medium text-ink md:text-xl">
              Empezá eligiendo una flor.
            </p>
          )}
          <div className="absolute top-2 left-2 flex flex-col gap-1.5 lg:top-4 lg:left-4 lg:flex-row">
            <button type="button" className={iconButton} aria-disabled={past.length === 0} onClick={() => dispatch({ type: "undo" })} aria-label="Deshacer">
              <Undo2 className="size-4" strokeWidth={1.5} />
            </button>
            <button type="button" className={iconButton} aria-disabled={future.length === 0} onClick={() => dispatch({ type: "redo" })} aria-label="Rehacer">
              <Redo2 className="size-4" strokeWidth={1.5} />
            </button>
          </div>
          <button type="button" className={`${iconButton} absolute top-2 right-2 lg:top-4 lg:right-4`} onClick={() => zoomDialog.current?.showModal()} aria-label="Ampliar vista previa">
            <Expand className="size-4" strokeWidth={1.5} />
          </button>

          {count > 0 && !selected && (
            <p className="pointer-events-none absolute bottom-4 left-4 hidden max-w-32 text-xs leading-relaxed text-ink-soft lg:block">
              Tocá una flor para moverla, cambiarla o quitarla.
            </p>
          )}
          {selected && selectedElement && (
            <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center gap-x-3 border-t border-line bg-cream/95 px-3">
              <p className="mr-auto text-[0.8125rem] first-letter:uppercase">
                {getVariant(selected.elementId, selected.variantId)?.singular}
              </p>
              {selectedElement.variants.length > 1 && (
                <div role="group" aria-label="Cambiar color" className="flex flex-wrap">
                  {selectedElement.variants.map((variant) => (
                    <button
                      key={variant.id}
                      type="button"
                      className="swatch"
                      aria-label={variant.label}
                      aria-pressed={variant.id === selected.variantId}
                      disabled={!variant.available}
                      onClick={() => update((current) => recolorItem(current, selected.id, variant.id))}
                    >
                      <span aria-hidden="true" style={{ backgroundColor: variant.swatch }} />
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                className="min-h-11 px-2 text-[0.8125rem] underline underline-offset-4"
                onClick={() => {
                  update((current) => removeItem(current, selected.id));
                  setSelectedId(null);
                  focusHeading();
                }}
              >
                Quitar
              </button>
              <button type="button" className="inline-flex size-11 items-center justify-center" onClick={() => setSelectedId(null)} aria-label="Cerrar edición">
                <X className="size-4" strokeWidth={1.5} />
              </button>
            </div>
          )}
        </div>

        <div className="hidden min-h-20 items-center justify-between gap-6 pt-3 lg:flex">
          {price}
          {nextButton}
        </div>
      </section>

      <div ref={panel} className="scroll-mt-[max(32svh,14rem)] pt-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:scroll-mt-0 lg:pt-10">
        <nav aria-label="Etapas del ramo" className="no-scrollbar -mx-gutter overflow-x-auto px-gutter md:mx-0 md:px-0">
          <ol className="flex min-w-max justify-between gap-2 border-b sm:gap-4 border-line">
            {steps.map(({ id, label }, index) => (
              <li key={id}>
                <button
                  type="button"
                  aria-current={index === stepIndex ? "step" : undefined}
                  onClick={() => goTo(index)}
                  className="-mb-px min-h-11 border-b border-transparent text-xs text-ink-soft sm:text-[0.8125rem] transition-colors duration-300 hover:text-ink aria-[current=step]:border-ink aria-[current=step]:text-ink"
                >
                  {label}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <h2 ref={heading} tabIndex={-1} className="display mt-7 text-[1.75rem] outline-none md:text-[2rem]">
          {step.title}
        </h2>
        <p aria-live="polite" className="mt-2 text-[0.8125rem] text-ink-soft empty:hidden">
          {notice}
        </p>

        <div className="mt-6">
          {step.id === "flores" && (
            <>
              <p className="mb-6 text-sm text-ink-soft">
                Con {flowerDiscount.from} flores o más, cada una cuesta {formatAmount(flowerDiscount.perFlower)} menos.
              </p>
              {count === 0 && (
                <div className="mb-8">
                  <p className="text-sm text-ink-soft">O partí de un ramo de Tita y hacelo tuyo:</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {presets.map((preset) => (
                      <button key={preset.id} type="button" className={pillClasses(false)} onClick={() => { update((current) => applyPreset(current, preset)); focusHeading(); }}>
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {approvedStyles.length > 1 && (
                <fieldset className="mb-8">
                  <legend className="text-sm font-medium">Estilo</legend>
                  <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {approvedStyles.map((style) => {
                      const clash = config.items.some((item) => getElement(item.elementId)?.styles?.includes(style.id) === false);
                      return (
                        <Choice
                          key={style.id}
                          name="style"
                          label={style.name}
                          note={clash ? "No va con tus flores" : style.description}
                          checked={config.styleId === style.id}
                          disabled={clash}
                          onSelect={() => update((current) => setStyle(current, style.id))}
                        />
                      );
                    })}
                  </div>
                </fieldset>
              )}
              {full && (
                <p role="status" className="mb-6 border-l-2 border-clay pl-3 text-sm">
                  Llegaste al máximo de {maxFlowers} flores por ramo. Para un ramo más grande, contanos en la consulta.
                </p>
              )}
              <ul className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
                {elementsOf("flower").map((element) => (
                  <PieceOption key={element.id} element={element} config={config} onUpdate={update} />
                ))}
              </ul>
            </>
          )}

          {step.id === "envoltorio" && (
            <div className="flex flex-col gap-8">
              <fieldset>
                <legend className="text-sm font-medium">Papel o tul</legend>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {wraps.map((wrap) => (
                    <Choice
                      key={wrap.id}
                      name="wrap"
                      label={wrap.name}
                      price={wrap.price}
                      disabled={!wrap.available}
                      checked={config.wrapId === wrap.id}
                      sample={swatchSample(wrap.swatch)}
                      onSelect={() => update((current) => ({ ...current, wrapId: wrap.id }))}
                    />
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="text-sm font-medium">Cinta</legend>
                <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4">
                  <Choice
                    name="ribbon"
                    label="Sin cinta"
                    checked={config.ribbonId === null}
                    sample={swatchSample("transparent")}
                    onSelect={() => update((current) => ({ ...current, ribbonId: null }))}
                  />
                  {ribbons.map((ribbon) => (
                    <Choice
                      key={ribbon.id}
                      name="ribbon"
                      label={ribbon.label}
                      price={ribbon.price}
                      disabled={!ribbon.available}
                      checked={config.ribbonId === ribbon.id}
                      sample={swatchSample(ribbon.swatch)}
                      onSelect={() => update((current) => ({ ...current, ribbonId: ribbon.id }))}
                    />
                  ))}
                </div>
              </fieldset>
            </div>
          )}

          {step.id === "complementos" && (
            <>
              <fieldset>
                <legend className="text-sm text-ink-soft">Va uno por ramo, siempre en el centro.</legend>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <Choice
                    name="complement"
                    label="Sin complemento"
                    checked={complement === undefined}
                    sample={complementSample()}
                    onSelect={() => update((current) => setComplement(current, null))}
                  />
                  {elementsOf("complement").map((element) => (
                    <Choice
                      key={element.id}
                      name="complement"
                      label={element.name}
                      price={unitPrice(element)}
                      disabled={!element.available}
                      checked={complement?.elementId === element.id}
                      sample={complementSample(element.variants[0].asset)}
                      onSelect={() => update((current) => setComplement(current, element.id))}
                    />
                  ))}
                </div>
              </fieldset>
              <p className="mt-6 text-sm text-ink-soft">¿Imaginás otro personaje? Contanos en la consulta.</p>
            </>
          )}

          {step.id === "tarjeta" && <CardStep config={config} onUpdate={update} />}
          {step.id === "resumen" && <SummaryStep config={config} sprites={sprites} />}
        </div>

        {!isEmpty(config) && (
          <div className="mt-8 flex flex-wrap gap-x-6 border-t border-line pt-3 text-[0.8125rem]">
            {count > 1 && (
              <button type="button" className="min-h-11 underline underline-offset-4" onClick={() => update(tidy)}>
                Reordenar el ramo
              </button>
            )}
            <button type="button" className="min-h-11 underline underline-offset-4" onClick={() => resetDialog.current?.showModal()}>
              Empezar de nuevo
            </button>
          </div>
        )}
      </div>

      {!isLast && (
        <div className="sticky bottom-0 z-20 -mx-gutter mt-8 flex items-center justify-between gap-4 border-t border-line bg-cream px-gutter pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:mx-0 md:px-0 lg:hidden">
          {price}
          {nextButton}
        </div>
      )}

      <dialog ref={zoomDialog} aria-label="Vista previa ampliada" className="m-auto max-h-none max-w-none bg-linen backdrop:bg-ink/60">
        <BouquetPreview sprites={sprites} description={description} className="h-[min(94svh,117vw)]" />
        <button type="button" className={`${iconButton} absolute top-3 right-3`} onClick={() => zoomDialog.current?.close()} aria-label="Cerrar vista ampliada">
          <X className="size-4" strokeWidth={1.5} />
        </button>
      </dialog>

      <dialog ref={resetDialog} aria-labelledby="reset-title" className="m-auto w-[min(26rem,calc(100vw-2.5rem))] bg-cream p-7 text-ink backdrop:bg-ink/60">
        <h2 id="reset-title" className="display text-[1.75rem]">¿Empezamos de nuevo?</h2>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">Se borran las flores, el envoltorio y la dedicatoria.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            className={buttonClasses("primary")}
            onClick={() => {
              dispatch({ type: "replace", config: emptyConfig() });
              resetDialog.current?.close();
              goTo(0);
            }}
          >
            Borrar y empezar
          </button>
          <button type="button" className={buttonClasses("secondary")} onClick={() => resetDialog.current?.close()}>
            Seguir con mi ramo
          </button>
        </div>
      </dialog>
    </div>
  );
}
