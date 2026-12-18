/**
 * A request that is started ahead of the component that needs it, and handed over to that component when it
 * mounts. It is for chains such as "load the room, and only then the chat inside it": the second request does
 * not depend on the first, so the page starts both together and the chat takes the answer that is already on
 * its way. An answer is handed out once and only while it is fresh, so it can never be shown later as new data.
 */

const MAX_AGE_MS = 10_000;

const started = new Map<string, { at: number; request: Promise<unknown> }>();

/** Starts `load` now and keeps it for the first `takeHandoff` of the same key. A key already waiting is left alone. */
export function startHandoff<T>(key: string, load: () => Promise<T>, now: number = Date.now()): void {
  const waiting = started.get(key);
  if (waiting && now - waiting.at <= MAX_AGE_MS) return;
  const request = load();
  // Nobody may ever take it (the page was left): that must not surface as an unhandled rejection.
  request.catch(() => undefined);
  started.set(key, { at: now, request });
}

/** The request started for this key, if it is still fresh. Taking it removes it. */
export function takeHandoff<T>(key: string, now: number = Date.now()): Promise<T> | null {
  const waiting = started.get(key);
  if (!waiting) return null;
  started.delete(key);
  return now - waiting.at <= MAX_AGE_MS ? (waiting.request as Promise<T>) : null;
}
