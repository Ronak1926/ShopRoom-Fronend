/**
 * lib/earlyData/bundle.ts — The early-data script as a file the page can load, and the address to load it from.
 *
 * It is served as its own script (app/early-data.js/route.ts) and loaded `async`, not written into the page. A
 * script written into the page waits for every stylesheet before it to finish loading, which on a slow phone is
 * about a second; an async script does not. The address carries a hash of the script's text, so it can be cached
 * forever and still changes the moment the rules, the API address or the sign-in mode change.
 */

import { createHash } from "node:crypto";
import { API_BASE_URL } from "../../constants/api.ts";
import { SESSION_FLAG } from "../../utils/sessionFlags.ts";
import { SESSION_STORAGE_KEY, TOKEN_MODE } from "../../utils/sessionMode.ts";
import { EARLY_RULES } from "./rules.ts";
import { buildEarlyDataScript } from "./script.ts";

export const EARLY_DATA_SOURCE = buildEarlyDataScript({
  apiBase: API_BASE_URL.replace(/\/+$/, ""),
  tokenMode: TOKEN_MODE,
  tokenKeys: SESSION_STORAGE_KEY,
  flagCookies: SESSION_FLAG,
  rules: EARLY_RULES,
});

export const EARLY_DATA_URL = `/early-data.js?v=${createHash("sha256").update(EARLY_DATA_SOURCE).digest("hex").slice(0, 12)}`;
