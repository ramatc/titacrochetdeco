import Link from "next/link";
import { getCategory } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { Photo } from "@/components/ui/Photo";
import type { Product } from "@/types/catalog";

type ProductCardProps = {
  product: Product;
  /** Honour the product's editorial `cardFormat` (wide / square). */
  editorial?: boolean;
  showCategory?: boolean;
  priority?: boolean;
  headingLevel?: 2 | 3;
};

const frames = {
  portrait: "aspect-[4/5]",
  square: "aspect-square",
  // From md up the row height comes from its portrait siblings (see subgrid below).
  wide: "aspect-[4/3] md:aspect-auto md:h-full md:min-h-64",
} as const;

export function ProductCard({
  product,
  editorial = true,
  showCategory = false,
  priority = false,
  headingLevel = 3,
}: ProductCardProps) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const format = editorial ? (product.cardFormat ?? "portrait") : "portrait";
  const isWide = format === "wide";
  const sizes = isWide
    ? "(min-width: 1280px) 50vw, (min-width: 768px) 66vw, 100vw"
    : "(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw";

  return (
    // Photo and text sit on the parent grid's rows (subgrid) so photos and
    // captions line up across cards with different frames. The zero row gap
    // keeps the grid's row spacing from splitting a photo from its caption.
    <li className={`md:row-span-2 md:grid md:grid-rows-subgrid md:gap-y-0 ${isWide ? "col-span-2" : ""}`}>
      <Link
        href={`/productos/${product.slug}`}
        className="group block md:row-span-2 md:grid md:grid-rows-subgrid md:gap-y-0"
      >
        <div className="relative">
          <Photo
            photo={product.images[0]}
            className={frames[format]}
            sizes={sizes}
            priority={priority}
            zoomOnHover
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-3 hidden rounded-full bg-cream px-3 py-1.5 text-xs tracking-[0.03em] text-ink opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:block"
          >
            Ver detalle
          </span>
        </div>
        <div className="mt-4 flex flex-col gap-1">
          {showCategory ? (
            <span className="eyebrow text-ink-soft!">
              {getCategory(product.category)?.name}
            </span>
          ) : null}
          <Heading className="text-[0.9375rem] font-semibold leading-snug text-ink">{product.name}</Heading>
          <p className="text-sm font-semibold tabular-nums text-ink-soft">{formatPrice(product)}</p>
        </div>
      </Link>
    </li>
  );
}
