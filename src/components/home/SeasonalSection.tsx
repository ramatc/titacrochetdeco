import { cacheLife } from "next/cache";
import { seasonalEvent } from "@/content/seasonal";
import { getProduct } from "@/lib/catalog";
import { daysUntil } from "@/lib/countdown";
import { BouquetLink } from "@/components/bouquet/BouquetLink";
import { InquiryButton } from "@/components/InquiryButton";
import { ProductCard } from "@/components/product/ProductCard";
import { DaysLeft, SeasonalGate } from "./SeasonalCountdown";

/** Countdown to the busiest date of the year, with its best sellers. */
export async function SeasonalSection() {
  "use cache";
  cacheLife("hours");

  const products = seasonalEvent.productSlugs.flatMap((slug) => getProduct(slug) ?? []);

  return (
    <SeasonalGate initialDays={daysUntil(seasonalEvent, new Date())}>
      <section aria-labelledby="temporada-title" className="bg-linen">
        <div className="page-container grid gap-12 py-16 md:py-20 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-5">
            <h2 id="temporada-title">
              <span className="eyebrow block">{seasonalEvent.eyebrow}</span>
              <span className="display mt-6 block text-[3.25rem] tabular-nums md:text-[4.5rem]">
                <DaysLeft />
              </span>
            </h2>
            <p className="mt-6 max-w-md text-base leading-relaxed text-ink-soft">{seasonalEvent.lead}</p>
            <InquiryButton message={seasonalEvent.message} copyFailedNote={seasonalEvent.copyFailedNote} className="mt-8">
              {seasonalEvent.cta}
            </InquiryButton>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <h3 className="text-sm text-ink-soft">{seasonalEvent.productsTitle}</h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 md:gap-x-6">
              {products.map((product) => (
                <ProductCard key={product.slug} product={product} editorial={false} headingLevel={3} />
              ))}
            </ul>
            <BouquetLink className="mt-6 text-sm text-ink-soft">{seasonalEvent.builderNote}</BouquetLink>
          </div>
        </div>
      </section>
    </SeasonalGate>
  );
}
