import { cache } from "react";
import { z } from "zod";
import { API_BASE_URL } from "@/constants/api";
import type { InviteShare } from "./inviteShare";

// Codes are 8 characters today; the lenient range keeps previews working if that ever changes
// while still keeping junk out of the request path.
const CODE_PATTERN = /^[A-Za-z0-9]{4,32}$/;

const previewSchema = z.object({
  shop: z.object({
    shopName: z.string(),
    category: z.string(),
    city: z.string(),
    logoUrl: z.string().nullable(),
  }),
  membersCount: z.number(),
  // Absent until the API that sends welcome offers is deployed, so it must never make a preview fail.
  offer: z.object({ title: z.string() }).nullish(),
});

/**
 * What a shared invite link shows, read on the server for the page's tags and its share image.
 * It is the same public endpoint the invite page itself calls. Cached for a few minutes so a
 * link being shared widely does not hit the API (and its rate limit) on every crawl.
 * Returns null for an unknown code or when the API cannot be reached: the link then
 * gets the generic invite preview instead of an error.
 */
export const getInviteShare = cache(async (code: string): Promise<InviteShare | null> => {
  if (!CODE_PATTERN.test(code)) return null;

  try {
    const res = await fetch(`${API_BASE_URL}/api/shop/invite/${encodeURIComponent(code)}`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    });
    if (res.status === 404) return null;
    if (!res.ok) {
      console.error("Invite preview for share tags failed with status", res.status);
      return null;
    }

    const parsed = previewSchema.safeParse(await res.json());
    if (!parsed.success) return null;
    const { shop, membersCount, offer } = parsed.data;
    return { shopName: shop.shopName, category: shop.category, city: shop.city, logoUrl: shop.logoUrl, membersCount, offerTitle: offer?.title ?? null };
  } catch (err) {
    console.error("Invite preview for share tags failed:", (err as Error)?.message);
    return null;
  }
});
