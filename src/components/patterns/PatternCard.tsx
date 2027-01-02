import Link from "next/link";
import { patternsPage } from "@/content/patterns";
import { formatAmount } from "@/lib/format";
import { Photo } from "@/components/ui/Photo";
import type { Pattern } from "@/types/pattern";

export function PatternCard({ pattern, priority }: { pattern: Pattern; priority: boolean }) {
  return (
    <li>
      <Link href={`${patternsPage.path}/${pattern.slug}`} className="group block">
        <Photo
          photo={pattern.images[0]}
          className="aspect-[4/5]"
          sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
          priority={priority}
          zoomOnHover
        />
        <div className="mt-4 flex flex-col gap-1">
          <h3 className="text-[0.9375rem] font-semibold leading-snug text-ink">{pattern.name}</h3>
          <p className="text-sm text-ink-soft">{pattern.level}</p>
          <p className="text-sm font-semibold tabular-nums text-ink-soft">{formatAmount(pattern.price)}</p>
        </div>
      </Link>
    </li>
  );
}
