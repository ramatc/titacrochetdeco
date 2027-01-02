"use client";

import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { addPiece, canAdd, countOf, removeLast } from "@/lib/bouquet/config";
import { fitsStyle, unitPrice } from "@/lib/bouquet/options";
import { formatAmount } from "@/lib/format";
import type { BouquetConfig, BouquetElement } from "@/types/bouquet";
import { QuantityStepper } from "./QuantityStepper";

type PieceOptionProps = {
  element: BouquetElement;
  config: BouquetConfig;
  onUpdate: (update: (config: BouquetConfig) => BouquetConfig) => void;
};

/** A flower or complement: photo, price, colors and quantity. */
export function PieceOption({ element, config, onUpdate }: PieceOptionProps) {
  const [variantId, setVariantId] = useState(
    () => (element.variants.find((variant) => variant.available) ?? element.variants[0]).id,
  );
  const [choosing, setChoosing] = useState(false);
  const card = useRef<HTMLLIElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const palette = useRef<HTMLDivElement>(null);
  const paletteId = `colores-${element.id}`;

  useEffect(() => {
    if (!choosing) return;
    palette.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus({ preventScroll: true });
    const closeOutside = (event: Event) => {
      if (!card.current?.contains(event.target as Node)) setChoosing(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [choosing]);

  const closePalette = () => {
    setChoosing(false);
    trigger.current?.focus({ preventScroll: true });
  };

  const variant = element.variants.find((option) => option.id === variantId)!;
  const price = unitPrice(element);
  const quantity = countOf(config, element.id, variantId);
  const others = element.variants.filter((option) => option.id !== variantId && countOf(config, element.id, option.id) > 0);
  const available = element.available && variant.available;
  const compatible = fitsStyle(element, config.styleId);

  return (
    <li
      ref={card}
      className="flex flex-col"
      onKeyDown={(event) => {
        if (event.key === "Escape" && choosing) closePalette();
      }}
    >
      <div className="relative flex aspect-square items-center justify-center bg-linen">
        {variant.asset.src ? (
          <Image
            src={variant.asset.src}
            alt={`${variant.singular} de crochet`}
            fill
            unoptimized
            className={`object-contain p-5 ${available ? "" : "opacity-45"}`}
          />
        ) : (
          <p className="text-center text-xs text-ink-soft">Foto pendiente</p>
        )}
        {/* Opens over the photo, so choosing a color never moves the grid. */}
        {choosing && (
          <div
            ref={palette}
            id={paletteId}
            role="group"
            aria-label={`Color: ${element.name.toLowerCase()}`}
            className="absolute inset-0 grid grid-cols-4 content-center border border-line-control bg-cream"
          >
            {element.variants.map((option) => (
              <button
                key={option.id}
                type="button"
                className="swatch w-full!"
                title={option.label}
                aria-label={`${option.label}${option.available ? "" : " (no disponible)"}`}
                aria-pressed={option.id === variantId}
                disabled={!option.available}
                onClick={() => {
                  setVariantId(option.id);
                  closePalette();
                }}
              >
                <span aria-hidden="true" style={{ backgroundColor: option.swatch }} />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="mt-3 flex items-center justify-between gap-1">
        <h3 className="text-sm font-semibold">{element.name}</h3>
        {element.variants.length > 1 && (
          <button
            ref={trigger}
            type="button"
            className="-my-3 inline-flex min-h-11 items-center gap-1 text-xs"
            aria-expanded={choosing}
            aria-controls={choosing ? paletteId : undefined}
            onClick={() => setChoosing((open) => !open)}
          >
            <span aria-hidden="true" className="size-3 shrink-0 rounded-full border border-line-control" style={{ backgroundColor: variant.swatch }} />
            <span className="sr-only">Cambiar color, ahora </span>
            {variant.label}
            <ChevronDown aria-hidden="true" strokeWidth={1.5} className={`-mr-0.5 size-3 shrink-0 transition-transform duration-200 ${choosing ? "rotate-180" : ""}`} />
          </button>
        )}
      </div>
      <p className="mt-0.5 text-[0.8125rem] font-semibold text-ink-soft">
        {price === null ? "Precio a confirmar" : `${formatAmount(price)} c/u`}
      </p>

      <div className="pt-3">
        {!available ? (
          <p className="flex min-h-11 items-center text-[0.8125rem] text-ink-soft">No disponible por ahora</p>
        ) : !compatible ? (
          <p className="flex min-h-11 items-center text-[0.8125rem] text-ink-soft">No va con este estilo</p>
        ) : (
          <QuantityStepper
            label={variant.singular}
            quantity={quantity}
            canAdd={canAdd(config, element.id, variantId)}
            onAdd={() => onUpdate((current) => addPiece(current, element.id, variantId))}
            onRemove={() => onUpdate((current) => removeLast(current, element.id, variantId))}
          />
        )}
      </div>

      {others.length > 0 && (
        <p className="mt-2 text-xs text-ink-soft">
          También:{" "}
          {others.map((option) => `${countOf(config, element.id, option.id)} ${option.label.toLowerCase()}`).join(", ")}
        </p>
      )}
    </li>
  );
}
