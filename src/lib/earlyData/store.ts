/**
 * lib/earlyData/store.ts — Handing the early answers (see script.ts) to the page that asked for them.
 *
 * An answer is given out once and only while it is fresh, so it can never be shown later as if it were new data.
 * Only a successful answer is used: for anything else (an error status, a request that failed) the page makes
 * its own request, which fails or succeeds exactly as it would have without any of this.
 */

export interface EarlyResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  text: string;
}

export interface EarlyEntry {
  at: number;
  p: Promise<EarlyResponse>;
}

declare global {
  interface Window {
    __ccEarly?: Record<string, EarlyEntry>;
  }
}

/** Longer than this and the answer is treated as old: the page may have been open a while before it asked. */
export const EARLY_MAX_AGE_MS = 15_000;

/**
 * The early answer for this exact address, if there is one: it resolves to the response, or to null when the
 * early request failed or did not succeed (the caller then asks normally). Returns null at once when there is
 * nothing for this address. Taking an answer removes it.
 */
export function takeEarlyResponse(
  url: string,
  store: Record<string, EarlyEntry> | undefined = typeof window === "undefined" ? undefined : window.__ccEarly,
  now: number = Date.now(),
): Promise<EarlyResponse | null> | null {
  const entry = store?.[url];
  if (!store || !entry) return null;
  delete store[url];
  if (now - entry.at > EARLY_MAX_AGE_MS) return null;
  return entry.p.then(
    (response) => (response.status >= 200 && response.status < 300 ? response : null),
    () => null,
  );
}
