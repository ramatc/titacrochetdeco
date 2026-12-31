"use client";

import Image from "next/image";
import { useState } from "react";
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
  const variant = element.variants.find((option) => option.id === variantId)!;
  const price = unitPrice(element);
  const quantity = countOf(config, element.id, variantId);
  const others = element.variants.filter((option) => option.id !== variantId && countOf(config, element.id, option.id) > 0);
  const available = element.available && variant.available;
  const compatible = fitsStyle(element, config.styleId);

  return (
    <li className="flex flex-col">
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
      </div>
      <h3 className="mt-3 text-sm">{element.name}</h3>
      <p className="mt-0.5 text-[0.8125rem] text-ink-soft">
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

      {/* After the stepper, so quantities line up across the row. */}
      {element.variants.length > 1 && (
        <fieldset className="mt-3">
          <legend className="text-xs text-ink-soft">
            Color: <span className="text-ink">{variant.label.toLowerCase()}</span>
          </legend>
          <div className="-ml-1.5 mt-1 flex flex-wrap">
            {element.variants.map((option) => (
              <label key={option.id} className="swatch" title={option.label}>
                <input
                  type="radio"
                  name={`color-${element.id}`}
                  value={option.id}
                  checked={option.id === variantId}
                  disabled={!option.available}
                  onChange={() => setVariantId(option.id)}
                  className="sr-only"
                />
                <span aria-hidden="true" style={{ backgroundColor: option.swatch }} />
                <span className="sr-only">
                  {option.label}
                  {option.available ? "" : " (no disponible)"}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {others.length > 0 && (
        <p className="mt-2 text-xs text-ink-soft">
          También:{" "}
          {others.map((option) => `${countOf(config, element.id, option.id)} ${option.label.toLowerCase()}`).join(", ")}
        </p>
      )}
    </li>
  );
}
