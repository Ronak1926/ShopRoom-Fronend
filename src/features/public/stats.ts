/**
 * features/public/stats.ts — The real headline numbers the landing page may show.
 *
 * They come from the API (GET /api/public/stats): plain counts from the database, never estimated.
 * A number only appears once it is big enough to say something; below that the whole block is left
 * out rather than printing "3 shops". Pure functions only, so they can be tested without a server.
 */

export interface PublicStats {
  shops: number;
  customers: number;
  messages: number;
}

export interface StatItem {
  label: string;
  value: number;
}

/**
 * A count below this is not shown. It is a trust decision, not a technical one: raise it if even
 * "10 shops" would read as small, lower it deliberately if you would rather show early numbers.
 */
export const MIN_SHOWN = 10;

const isCount = (value: unknown): value is number => typeof value === "number" && Number.isInteger(value) && value >= 0;

/** The three counts from an API response body, or null when it is not exactly what was promised. */
export function parsePublicStats(body: unknown): PublicStats | null {
  if (typeof body !== "object" || body === null || !("data" in body)) return null;
  const data = (body as { data: unknown }).data;
  if (typeof data !== "object" || data === null) return null;
  const { shops, customers, messages } = data as Record<string, unknown>;
  return isCount(shops) && isCount(customers) && isCount(messages) ? { shops, customers, messages } : null;
}

/** The numbers worth printing, in display order. Empty when there is nothing to show (or nothing was read). */
export function visibleStats(stats: PublicStats | null): StatItem[] {
  if (!stats) return [];
  const all: StatItem[] = [
    { label: "Shops", value: stats.shops },
    { label: "Customers", value: stats.customers },
    { label: "Messages sent", value: stats.messages },
  ];
  return all.filter((item) => item.value >= MIN_SHOWN);
}
