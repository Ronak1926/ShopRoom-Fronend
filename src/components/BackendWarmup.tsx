"use client";

import { useEffect } from "react";
import { API_BASE_URL } from "@/constants/api";
import { getCookie } from "@/utils/cookieUtils";
import { SESSION_FLAG } from "@/utils/sessionFlags";

/**
 * The API's host puts an idle server to sleep, and so does the database behind it; the first request after that
 * waits many seconds for both to wake. A visitor's first real request (signing in, loading their rooms) should
 * not be that one, so once the browser is idle the page sends a bare readiness ping (it touches the database
 * with a single `SELECT 1`): no cookies, no data, and the answer is never read. It is best-effort by design: if it
 * fails nothing is lost, the real request simply does the waking. Renders nothing.
 *
 * Skipped for someone who is signed in: their page is about to call the API anyway, so the ping would only be
 * one more request competing with the real ones.
 */
export default function BackendWarmup() {
  useEffect(() => {
    if (getCookie(SESSION_FLAG.customer) || getCookie(SESSION_FLAG.shopkeeper)) return;
    const ping = () => {
      fetch(`${API_BASE_URL}/readyz`, { mode: "no-cors", credentials: "omit", cache: "no-store" }).catch(() => undefined);
    };
    if (typeof window.requestIdleCallback === "function") {
      const handle = window.requestIdleCallback(ping, { timeout: 4000 });
      return () => window.cancelIdleCallback(handle);
    }
    const timer = window.setTimeout(ping, 2000);
    return () => window.clearTimeout(timer);
  }, []);

  return null;
}
