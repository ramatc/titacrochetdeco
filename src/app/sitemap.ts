import type { MetadataRoute } from "next";
import { bouquetPage } from "@/content/bouquet";
import { hero } from "@/content/home";
import { patternsPage } from "@/content/patterns";
import { bouquetBuilderPublished } from "@/data/bouquet";
import { patternsPublished } from "@/data/patterns";
import { getCategories, getProducts } from "@/lib/catalog";
import { getListedPatterns } from "@/lib/patterns/catalog";
import { absoluteUrl } from "@/lib/site-url";

/*
 * Every indexable page with its images. `lastModified` is omitted on
 * purpose: the catalog has no reliable per-page modification date.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const imageUrls = (sources: (string | undefined)[]) =>
    sources.flatMap((src) => (src ? [absoluteUrl(src)] : []));

  return [
    { url: absoluteUrl("/"), images: imageUrls([hero.photo.src]) },
    { url: absoluteUrl("/catalogo") },
    ...(bouquetBuilderPublished ? [{ url: absoluteUrl(bouquetPage.path) }] : []),
    ...(patternsPublished
      ? [
          { url: absoluteUrl(patternsPage.path) },
          ...getListedPatterns().map((pattern) => ({
            url: absoluteUrl(`${patternsPage.path}/${pattern.slug}`),
            images: imageUrls(pattern.images.map((image) => image.src)),
          })),
        ]
      : []),
    ...getCategories().map((category) => ({
      url: absoluteUrl(`/catalogo/${category.slug}`),
      images: imageUrls([category.cover.src]),
    })),
    ...getProducts().map((product) => ({
      url: absoluteUrl(`/productos/${product.slug}`),
      images: imageUrls(product.images.map((image) => image.src)),
    })),
  ];
}
