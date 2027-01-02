import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { patternsPage } from "@/content/patterns";
import { patterns, patternSalesOpen, patternsPublished } from "@/data/patterns";
import { formatAmount } from "@/lib/format";
import { getPattern } from "@/lib/patterns/catalog";
import { hiddenUntil, pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, jsonLdGraph, patternSchema } from "@/lib/structured-data";
import { BuyPatternForm } from "@/components/patterns/BuyPatternForm";
import { ProductGallery } from "@/components/product/ProductGallery";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";

export function generateStaticParams() {
  return patterns.map((pattern) => ({ slug: pattern.slug }));
}

export async function generateMetadata({ params }: PageProps<"/patrones/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const pattern = getPattern(slug);
  if (!pattern) return {};

  return {
    ...pageMetadata({
      title: pattern.headline,
      description: pattern.description,
      path: `${patternsPage.path}/${pattern.slug}`,
      image: pattern.images[0],
    }),
    ...hiddenUntil(patternsPublished && patternSalesOpen),
  };
}

// URL data is read inside <Suspense> so navigations show the layout instantly.
export default function PatternPage({ params }: PageProps<"/patrones/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[80svh]" />}>
      <PatternContent params={params} />
    </Suspense>
  );
}

async function PatternContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pattern = getPattern(slug);
  if (!pattern) notFound();

  const path = `${patternsPage.path}/${pattern.slug}`;
  const breadcrumbs = [
    { name: "Inicio", path: "/" },
    { name: patternsPage.navLabel, path: patternsPage.path },
    { name: pattern.name, path },
  ];
  const details = [
    { term: "Nivel", value: pattern.level },
    { term: "Materiales", value: pattern.materials },
    { term: "Medidas", value: pattern.finishedSize },
    { term: "Formato", value: pattern.pages ? `PDF de ${pattern.pages} páginas` : "PDF" },
    { term: "Entrega", value: "Por mail, cuando se acredita el pago" },
  ].filter((detail) => detail.value);

  return (
    <article className="page-container pb-16 pt-6 md:pb-20 md:pt-10">
      <JsonLd data={jsonLdGraph(patternSchema(pattern, path), breadcrumbSchema(breadcrumbs))} />
      <Breadcrumbs items={breadcrumbs} className="mb-6 md:mb-10" />
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <ProductGallery images={pattern.images} name={pattern.name} />
        </div>
        <div className="lg:col-span-5">
          <h1 className="display text-[2.5rem] md:text-[3.25rem]">{pattern.headline}</h1>
          <p className="mt-4 text-lg tabular-nums text-ink">{formatAmount(pattern.price)}</p>
          <p className="mt-8 max-w-md text-[0.9375rem] leading-relaxed text-ink-soft">{pattern.description}</p>
          <dl className="mt-10 border-t border-line">
            {details.map((detail) => (
              <div
                key={detail.term}
                className="grid grid-cols-[6.5rem_1fr] gap-4 border-b border-line py-4 text-sm"
              >
                <dt className="text-ink-soft">{detail.term}</dt>
                <dd className="text-ink">{detail.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-xs leading-relaxed text-ink-soft">
            Es un archivo digital con las instrucciones para tejer: no incluye la pieza terminada ni los materiales.
          </p>
          <BuyPatternForm slug={pattern.slug} />
        </div>
      </div>
    </article>
  );
}
