"use client";

import { useActionState } from "react";
import { buyPattern, type BuyState } from "@/app/patrones/actions";
import { buttonClasses } from "@/components/ui/Button";

const initialState: BuyState = {};

export function BuyPatternForm({ slug }: { slug: string }) {
  const [state, action, pending] = useActionState(buyPattern, initialState);

  return (
    <form action={action} className="mt-10 max-w-md">
      <input type="hidden" name="slug" value={slug} />
      <label htmlFor="pattern-email" className="text-sm font-medium text-ink">
        Tu mail
      </label>
      <input
        id="pattern-email"
        name="email"
        type="email"
        required
        maxLength={254}
        autoComplete="email"
        defaultValue={state.email}
        aria-describedby="pattern-email-help pattern-email-error"
        aria-invalid={state.error ? true : undefined}
        className="mt-2 block min-h-11 w-full border border-line-control bg-transparent px-4 text-base text-ink"
      />
      <p id="pattern-email-help" className="mt-2 text-xs leading-relaxed text-ink-soft">
        Ahí te mandamos el PDF, así que fijate que esté bien escrito.
      </p>
      <button
        type="submit"
        disabled={pending}
        className={buttonClasses("primary", "mt-5 w-full disabled:opacity-60 sm:w-auto")}
      >
        {pending ? "Abriendo Mercado Pago…" : "Comprar con Mercado Pago"}
      </button>
      <p id="pattern-email-error" role="alert" className="mt-3 min-h-5 text-sm text-clay">
        {state.error}
      </p>
    </form>
  );
}
