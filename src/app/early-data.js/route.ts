/**
 * app/early-data.js/route.ts — The script that sends a signed-in page's first requests before its JavaScript has
 * loaded (see lib/earlyData). Its address carries a hash of its text, so it is cached for good.
 */

import { EARLY_DATA_SOURCE } from "@/lib/earlyData/bundle";

export const dynamic = "force-static";

export function GET() {
  return new Response(EARLY_DATA_SOURCE, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Robots-Tag": "noindex",
    },
  });
}
