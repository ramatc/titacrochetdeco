import Link from "next/link";
import type { ReactNode } from "react";
import { bouquetPage } from "@/content/bouquet";
import { bouquetBuilderLinked } from "@/data/bouquet";

/** Contextual link to the builder. Renders nothing while links are off. */
export function BouquetLink({ children, className = "" }: { children: ReactNode; className?: string }) {
  if (!bouquetBuilderLinked) return null;
  return (
    <p className={className}>
      {children}{" "}
      <Link href={bouquetPage.path} className="link-inline text-ink">
        {bouquetPage.navLabel}
      </Link>
    </p>
  );
}
