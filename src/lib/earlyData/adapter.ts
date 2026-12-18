/**
 * lib/earlyData/adapter.ts — Lets the API client answer a GET from an early response (see store.ts) when there is
 * one for that exact address, and otherwise do exactly what it always did.
 */

import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { takeEarlyResponse, type EarlyResponse } from "./store.ts";

/**
 * @param base    the adapter that really sends requests
 * @param addressOf  the full address a request will be sent to (`axios.getUri`), which is the key early answers are filed under
 */
export function withEarlyResponses(
  base: AxiosAdapter,
  addressOf: (config: InternalAxiosRequestConfig) => string,
  take: (url: string) => Promise<EarlyResponse | null> | null = takeEarlyResponse,
): AxiosAdapter {
  return (config) => {
    if (config.method?.toLowerCase() !== "get") return base(config);
    const early = take(addressOf(config));
    if (!early) return base(config);
    return early.then((response) => {
      if (!response) return base(config);
      // The body goes back as text: the client's own response transform parses it, as it would for a real answer.
      const answer: AxiosResponse = {
        data: response.text,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
        config,
        request: undefined,
      };
      return answer;
    });
  };
}
