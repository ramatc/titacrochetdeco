import type { ReactNode } from "react";
import { formatAmount } from "@/lib/format";

type ChoiceProps = {
  name: string;
  label: string;
  checked: boolean;
  onSelect: () => void;
  disabled?: boolean;
  /** Extra cost. `undefined` hides the line; `null` reads "a confirmar". */
  price?: number | null;
  note?: string;
  sample?: ReactNode;
};

/** Radio option with a visual sample. */
export function Choice({ name, label, checked, onSelect, disabled = false, price, note, sample }: ChoiceProps) {
  return (
    <label className={`choice ${disabled ? "opacity-55" : "cursor-pointer"}`}>
      <input type="radio" name={name} checked={checked} disabled={disabled} onChange={onSelect} className="sr-only" />
      {sample}
      <span className="block px-3 py-3">
        <span className="block text-sm">{label}</span>
        {(note || price !== undefined) && (
          <span className="mt-0.5 block text-xs text-ink-soft">
            {disabled
              ? "No disponible por ahora"
              : (note ?? (price === null ? "Costo a confirmar" : price === 0 ? "Incluido" : `+ ${formatAmount(price!)}`))}
          </span>
        )}
      </span>
    </label>
  );
}
