const pending = new Map<string, Promise<unknown>>();

/**
 * Components on one screen often ask for the same data at the same moment (the bell and the page both want the
 * feed). While one request for a key is on its way they share it instead of each sending their own; once it
 * settles, the next call asks again, so nothing is ever served from the past.
 */
export function shareInFlight<T>(key: string, load: () => Promise<T>): Promise<T> {
  const running = pending.get(key) as Promise<T> | undefined;
  if (running) return running;

  const request = load().finally(() => {
    if (pending.get(key) === request) pending.delete(key);
  });
  pending.set(key, request);
  return request;
}
