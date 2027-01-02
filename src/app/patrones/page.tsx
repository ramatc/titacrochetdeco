import type { Metadata } from "next";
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
    <div className="page-container pb-24 pt-10 md:pt-16">
      <JsonLd data={jsonLdGraph(breadcrumbSchema(breadcrumbs))} />
      <header className="max-w-2xl">
        <Breadcrumbs items={breadcrumbs} />
        <h1 className="display mt-8 text-[3rem] md:text-[4.5rem]">{patternsPage.title}</h1>
        <p className="mt-5 text-[0.9375rem] leading-relaxed text-ink-soft">{patternsPage.lead}</p>
        {patternsPublished ? null : (
          <p className="mt-4 text-sm text-clay">{patternsPage.previewNote}</p>
        )}
      </header>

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
  );
}
