import type { Metadata } from "next";
import { BouquetBuilder } from "@/components/bouquet/BouquetBuilder";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { bouquetPage } from "@/content/bouquet";
import { hero } from "@/content/home";
import { bouquetBuilderPublished } from "@/data/bouquet";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, jsonLdGraph } from "@/lib/structured-data";

export const metadata: Metadata = {
  ...pageMetadata({
    title: bouquetPage.metaTitle,
    description: bouquetPage.metaDescription,
    path: bouquetPage.path,
    image: hero.photo,
  }),
  ...(bouquetBuilderPublished ? {} : { robots: { index: false, follow: false } }),
};

const breadcrumbs = [
  { name: "Inicio", path: "/" },
  { name: "Ramos y Flores", path: "/catalogo/ramos-y-flores" },
  { name: bouquetPage.navLabel, path: bouquetPage.path },
];

export default function BouquetPage() {
  return (
    <>
      <JsonLd data={jsonLdGraph(breadcrumbSchema(breadcrumbs))} />
      <BouquetBuilder>
        <Breadcrumbs items={breadcrumbs} className="pt-6 lg:pt-10" />
        <h1 className="display mt-5 text-[2.5rem] md:text-[3.25rem]">{bouquetPage.title}</h1>
        <p className="mt-3 max-w-lg text-[0.9375rem] leading-relaxed text-ink-soft">{bouquetPage.lead}</p>
      </BouquetBuilder>
    </>
  );
}
