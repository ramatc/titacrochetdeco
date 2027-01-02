import { freePatterns, patterns, patternSalesOpen, patternsPublished } from "@/data/patterns";
import type { FreePattern, Pattern } from "@/types/pattern";

/** Patterns that can be opened and bought. Drafts only until the sale opens. */
export function getPatterns(): Pattern[] {
  return patterns.filter((pattern) => !patternSalesOpen || !pattern.draft);
}

/** Patterns for sale shown in the section: none while it is published but the sale is not open. */
export function getListedPatterns(): Pattern[] {
  return patternsPublished && !patternSalesOpen ? [] : getPatterns();
}

export function getFreePatterns(): FreePattern[] {
  return freePatterns.filter((pattern) => !patternsPublished || !pattern.draft);
}

export function getPattern(slug: string): Pattern | undefined {
  return getPatterns().find((pattern) => pattern.slug === slug);
}
