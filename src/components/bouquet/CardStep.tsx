import { cardOptions } from "@/data/bouquet";
import { setCard } from "@/lib/bouquet/config";
import { formatAmount } from "@/lib/format";
import type { BouquetCard, BouquetConfig } from "@/types/bouquet";
import { Choice } from "./Choice";

type CardStepProps = {
  config: BouquetConfig;
  onUpdate: (update: (config: BouquetConfig) => BouquetConfig, track?: boolean) => void;
};

const field =
  "mt-2 w-full rounded-none border border-line-control bg-transparent px-3 py-2.5 text-base text-ink placeholder:text-ink-soft focus-visible:outline-offset-0";

/** The dedication as it reads on paper. Also used by the printable version. */
export function CardText({ card, empty = "" }: { card: BouquetCard; empty?: string }) {
  return (
    <>
      {card.recipient && <p className="wrap-anywhere">Para {card.recipient}</p>}
      <p className="wrap-anywhere whitespace-pre-line">{card.message || empty}</p>
      {card.signature && <p className="self-end wrap-anywhere">{card.signature}</p>}
    </>
  );
}

function Counter({ id, value, max }: { id: string; value: string; max: number }) {
  const left = max - Array.from(value).length;
  return (
    <span id={id} className={`text-xs ${left === 0 ? "text-clay" : "text-ink-soft"}`}>
      {left === 0 ? "Llegaste al límite" : `Quedan ${left}`}
    </span>
  );
}

export function CardStep({ config, onUpdate }: CardStepProps) {
  const { card } = config;
  const { limits, designs, price } = cardOptions;
  const lines = card.message.split("\n").length;
  const write = (changes: Partial<BouquetCard>) => onUpdate((current) => setCard(current, changes), false);

  return (
    <div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={card.enabled}
          onChange={(event) => {
            const enabled = event.target.checked;
            onUpdate((current) => setCard(current, { enabled }));
          }}
          className="size-5 accent-moss"
        />
        <span className="text-sm">
          Sumar una tarjeta con dedicatoria
          <span className="block text-xs text-ink-soft">
            {price === null ? "Costo a confirmar" : `+ ${formatAmount(price)}`}
          </span>
        </span>
      </label>

      {card.enabled && (
        <>
          <div aria-label="Vista previa de la tarjeta" role="group" className="mt-6 bg-linen p-6 sm:p-10">
            <div className="mx-auto flex aspect-square max-w-72 flex-col justify-center gap-3 bg-[#fdfcfa] p-7 text-center font-serif text-lg leading-snug shadow-[0_2px_12px_rgb(36_34_31/0.1)]">
              <CardText card={card} empty="Tu mensaje va acá." />
            </div>
          </div>

          {designs.length > 1 && (
            <fieldset className="mt-6">
              <legend className="text-sm font-medium">Diseño</legend>
              <div className="mt-2 grid grid-cols-2 gap-3">
                {designs.map((design) => (
                  <Choice
                    key={design.id}
                    name="card-design"
                    label={design.name}
                    checked={card.designId === design.id}
                    disabled={!design.available}
                    onSelect={() => write({ designId: design.id })}
                  />
                ))}
              </div>
            </fieldset>
          )}

          <div className="mt-6 flex flex-col gap-5">
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="card-recipient" className="text-sm font-medium">Para</label>
                <Counter id="card-recipient-count" value={card.recipient} max={limits.recipient} />
              </div>
              <input
                id="card-recipient"
                className={field}
                value={card.recipient}
                autoComplete="off"
                aria-describedby="card-recipient-count"
                onChange={(event) => write({ recipient: event.target.value })}
              />
            </div>
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="card-message" className="text-sm font-medium">Mensaje</label>
                <Counter id="card-message-count" value={card.message} max={limits.message} />
              </div>
              <textarea
                id="card-message"
                rows={4}
                className={field}
                value={card.message}
                aria-describedby="card-message-count card-message-lines"
                onChange={(event) => write({ message: event.target.value })}
              />
              <p id="card-message-lines" className="mt-1 text-xs text-ink-soft">
                {lines >= limits.lines ? `Llegaste a los ${limits.lines} renglones.` : `Hasta ${limits.lines} renglones.`}
              </p>
            </div>
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="card-signature" className="text-sm font-medium">Firma (opcional)</label>
                <Counter id="card-signature-count" value={card.signature} max={limits.signature} />
              </div>
              <input
                id="card-signature"
                className={field}
                value={card.signature}
                autoComplete="off"
                aria-describedby="card-signature-count"
                onChange={(event) => write({ signature: event.target.value })}
              />
            </div>
          </div>
          <p className="mt-4 text-xs text-ink-soft">El texto queda solo en este dispositivo hasta que lo compartas.</p>
        </>
      )}
    </div>
  );
}
