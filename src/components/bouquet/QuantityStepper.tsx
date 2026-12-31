import { Minus, Plus } from "lucide-react";

type QuantityStepperProps = {
  /** What is being counted, e.g. "rosa roja". */
  label: string;
  quantity: number;
  canAdd: boolean;
  onAdd: () => void;
  onRemove: () => void;
};

const button =
  "inline-flex size-11 items-center justify-center rounded-full border border-line-control text-ink transition-colors duration-300 not-aria-disabled:hover:border-ink aria-disabled:cursor-default aria-disabled:border-line aria-disabled:text-line-control";

/** `aria-disabled` keeps keyboard focus in place when a limit is reached. */
export function QuantityStepper({ label, quantity, canAdd, onAdd, onRemove }: QuantityStepperProps) {
  return (
    <div role="group" aria-label={`Cantidad de ${label}`} className="flex items-center justify-between gap-1">
      <button type="button" className={button} aria-disabled={quantity === 0} onClick={quantity === 0 ? undefined : onRemove} aria-label={`Quitar ${label}`}>
        <Minus className="size-4" strokeWidth={1.5} />
      </button>
      <span aria-live="polite" className="min-w-6 text-center text-sm tabular-nums">
        {quantity}
      </span>
      <button type="button" className={button} aria-disabled={!canAdd} onClick={canAdd ? onAdd : undefined} aria-label={`Agregar ${label}`}>
        <Plus className="size-4" strokeWidth={1.5} />
      </button>
    </div>
  );
}
