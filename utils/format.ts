import { format } from "date-fns";

/**
 * Format a date value (Date object, ISO string, or nullish) for display.
 * Handles values that may come from @nuxt/content frontmatter (Date) or
 * from the SSR payload (ISO string).
 */
export function formatDate(
  value: string | Date | null | undefined,
  pattern = "dd MMM, yyyy"
): string {
  if (value === null || value === undefined || value === "") return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return format(date, pattern);
}

/** Extract the last path segment from a content `_path` (used as the slug). */
export function slugFromPath(path: string): string {
  return path.split("/").filter(Boolean).pop() ?? "";
}

/** Normalize any date-ish value to an ISO-8601 string ("" when invalid). */
export function toIsoString(value: string | Date | null | undefined): string {
  if (value === null || value === undefined || value === "") return "";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}
