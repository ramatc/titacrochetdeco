import { Download } from "lucide-react";
import { patternsPage } from "@/content/patterns";
import { buttonClasses } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import type { FreePattern } from "@/types/pattern";

export function FreePatternCard({ pattern, priority }: { pattern: FreePattern; priority: boolean }) {
  const details = [pattern.level, pattern.finishedSize, pattern.materials].filter(Boolean);

  return (
    <li className="flex flex-col">
      <Photo
        photo={pattern.image}
        className="aspect-[4/5]"
        sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
        priority={priority}
      />
      <h3 className="mt-4 text-[0.9375rem] font-semibold leading-snug text-ink">{pattern.name}</h3>
      <p className="mt-1 text-sm leading-relaxed text-ink-soft">{details.join(" · ")}</p>
      <div className="mt-auto pt-4">
        <a
          href={pattern.file}
          download
          aria-label={`${patternsPage.free.cta}: ${pattern.name}`}
          className={buttonClasses("secondary", "w-full px-3! sm:w-auto sm:px-6!")}
        >
          <Download className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          {patternsPage.free.cta}
        </a>
      </div>
    </li>
  );
}
