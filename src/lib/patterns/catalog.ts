import { freePatterns, patterns, patternsPublished } from "@/data/patterns";
import type { FreePattern, Pattern } from "@/types/pattern";

/** Drafts are only visible before launch. */
const isVisible = (pattern: { draft?: boolean }) => !patternsPublished || !pattern.draft;

/** Patterns on sale. */
export function getPatterns(): Pattern[] {
  return patterns.filter(isVisible);
}

export function getFreePatterns(): FreePattern[] {
  return freePatterns.filter(isVisible);
}

export function getPattern(slug: string): Pattern | undefined {
  return getPatterns().find((pattern) => pattern.slug === slug);
}
