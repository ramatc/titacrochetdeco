import { patterns, patternsPublished } from "@/data/patterns";
import type { Pattern } from "@/types/pattern";

/** Patterns on sale. Drafts are only visible before launch. */
export function getPatterns(): Pattern[] {
  return patterns.filter((pattern) => !patternsPublished || !pattern.draft);
}

export function getPattern(slug: string): Pattern | undefined {
  return getPatterns().find((pattern) => pattern.slug === slug);
}
