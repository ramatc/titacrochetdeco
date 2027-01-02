import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { patternsPage, purchasePages, type PurchaseState } from "@/content/patterns";
import { instagram } from "@/content/site";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Tu compra", robots: { index: false, follow: false } };

export function generateStaticParams() {
  return Object.keys(purchasePages).map((estado) => ({ estado }));
}

export default function PurchasePage({ params }: PageProps<"/patrones/compra/[estado]">) {
  return (
    <Suspense fallback={<div className="min-h-[60svh]" />}>
      <PurchaseContent params={params} />
    </Suspense>
  );
}

async function PurchaseContent({ params }: { params: Promise<{ estado: string }> }) {
  const { estado } = await params;
  if (!Object.hasOwn(purchasePages, estado)) notFound();
  const page = purchasePages[estado as PurchaseState];

  return (
    <section className="page-container flex min-h-[60svh] flex-col items-start justify-center py-24">
      <h1 className="display text-[3rem] md:text-[4.5rem]">{page.title}</h1>
      <p className="mt-5 max-w-md text-[0.9375rem] leading-relaxed text-ink-soft">{page.text}</p>
      <p className="mt-4 max-w-md text-[0.9375rem] leading-relaxed text-ink-soft">
        ¿Necesitás ayuda?{" "}
        <a href={instagram.directUrl} target="_blank" rel="noopener noreferrer" className="link-inline text-ink">
          Escribinos por Instagram
        </a>
      </p>
      <ButtonLink href={patternsPage.path} className="mt-10">
        Ver patrones
      </ButtonLink>
    </section>
  );
}
