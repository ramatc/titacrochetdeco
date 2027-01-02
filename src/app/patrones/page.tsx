import type { Metadata } from "next";
import Image from "next/image";
import { patternsPage } from "@/content/patterns";
import { patternsPublished } from "@/data/patterns";
import { getFreePatterns, getListedPatterns } from "@/lib/patterns/catalog";
import { hiddenUntil, pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, jsonLdGraph } from "@/lib/structured-data";
import { FreePatternCard } from "@/components/patterns/FreePatternCard";
import { PatternCard } from "@/components/patterns/PatternCard";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  ...pageMetadata({
    title: patternsPage.metaTitle,
    description: patternsPage.metaDescription,
    path: patternsPage.path,
  }),
  ...hiddenUntil(patternsPublished),
};

const breadcrumbs = [
  { name: "Inicio", path: "/" },
  { name: patternsPage.navLabel, path: patternsPage.path },
];

const gridClasses =
  "mt-10 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 md:gap-y-16 xl:grid-cols-4";

export default function PatternsPage() {
  const patterns = getListedPatterns();
  const freePatterns = getFreePatterns();

  return (
    <>
      <JsonLd data={jsonLdGraph(breadcrumbSchema(breadcrumbs))} />
      {/* The sage band and the sub-brand logo tell TITA Patterns apart from the crochet catalog. */}
      <header className="bg-sage/25">
        <div className="page-container flex items-end justify-between gap-10 py-10 md:py-16">
          <div className="max-w-2xl">
            <Breadcrumbs items={breadcrumbs} />
            <h1 className="display mt-8 text-page">{patternsPage.title}</h1>
            <p className="mt-5 text-[0.9375rem] leading-relaxed text-ink-soft">{patternsPage.lead}</p>
            {patternsPublished ? null : (
              <p className="mt-4 text-sm text-clay">{patternsPage.previewNote}</p>
            )}
          </div>
          <Image
            src="/brand/logo-tita-patterns.svg"
            alt="TITA Patterns"
            width={985}
            height={489}
            unoptimized
            className="hidden h-28 w-auto shrink-0 md:block lg:h-32"
          />
        </div>
      </header>

      <div className="page-container pb-24">
        {patterns.length + freePatterns.length === 0 ? (
          <p className="py-16 text-sm text-ink-soft">{patternsPage.empty}</p>
        ) : null}

        {freePatterns.length > 0 ? (
          <section id="gratis" aria-labelledby="gratis-title" className="mt-14 md:mt-20">
            <SectionHeading id="gratis-title" title={patternsPage.free.title} lead={patternsPage.free.lead} />
            <ul className={gridClasses}>
              {freePatterns.map((pattern, index) => (
                <FreePatternCard key={pattern.slug} pattern={pattern} priority={index < 4} />
              ))}
            </ul>
          </section>
        ) : null}

        {patterns.length > 0 ? (
          <section aria-labelledby="venta-title" className="mt-16 border-t border-line pt-14 md:mt-24 md:pt-20">
            <SectionHeading id="venta-title" title={patternsPage.paid.title} lead={patternsPage.paid.lead} />
            <ul className={gridClasses}>
              {patterns.map((pattern, index) => (
                <PatternCard key={pattern.slug} pattern={pattern} priority={freePatterns.length === 0 && index < 4} />
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </>
  );
}
