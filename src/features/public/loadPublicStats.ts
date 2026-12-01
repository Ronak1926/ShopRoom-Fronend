import { API_BASE_URL } from "@/constants/api";
import { parsePublicStats, type PublicStats } from "./stats";

/**
 * The real counts for the landing page, read on the server and refreshed hourly, or null when the
 * API cannot be reached in time (the numbers are then simply left out; the page never waits on a
 * slow or sleeping host and never shows a stale placeholder).
 */
export async function loadPublicStats(): Promise<PublicStats | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/public/stats`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
    return res.ok ? parsePublicStats(await res.json()) : null;
  } catch {
    return null;
  }
}
