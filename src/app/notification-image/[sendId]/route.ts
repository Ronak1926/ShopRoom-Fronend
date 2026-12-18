/**
 * app/notification-image/[sendId]/route.ts — The picture of a sent notification, for the OS tray.
 *
 * The API puts this address in the push, and the customer's device fetches it on its own, with no sign-in. The
 * signature in the address is the only credential: it is checked by the API when it hands over the design, so
 * a wrong one gets a plain 404 and nothing is drawn. A design is pinned to its send, so the picture never
 * changes and can be cached for good. This is a route handler (not a page) because its caller is the
 * operating system, not a browser tab.
 */

import { ImageResponse } from "next/og";
import { API_BASE_URL } from "@/constants/api";
import type { NotificationDesign } from "@/features/notifications/types";
import { EDITOR_CONTEXT } from "@/features/notifications/resolver";
import { drawDesign, PICTURE_SIZE } from "@/lib/notificationImage/drawDesign";
import { collectFontNeeds, loadFonts } from "@/lib/notificationImage/fonts";

// Fetching the fonts and photos of a cold start can take a few seconds.
export const maxDuration = 30;

const SEND_ID = /^[A-Za-z0-9]{8,40}$/;
const SIGNATURE = /^[A-Za-z0-9_-]{43}$/;

const HEADERS = {
  "Content-Type": "image/png",
  "Cache-Control": "public, max-age=31536000, immutable",
  "X-Robots-Tag": "noindex",
};

interface Source {
  design: NotificationDesign;
  shopName: string;
}

const notFound = () => new Response("Not found", { status: 404, headers: { "X-Robots-Tag": "noindex" } });

function isDesign(value: unknown): value is NotificationDesign {
  if (typeof value !== "object" || value === null) return false;
  const { canvas, elements } = value as Partial<NotificationDesign>;
  return (
    typeof canvas?.width === "number" &&
    typeof canvas.height === "number" &&
    canvas.width > 0 &&
    canvas.height > 0 &&
    canvas.width <= 4000 &&
    canvas.height <= 4000 &&
    Array.isArray(elements)
  );
}

async function loadSource(sendId: string, signature: string): Promise<Source | "missing" | "unavailable"> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/public/notification-images/${encodeURIComponent(sendId)}?s=${encodeURIComponent(signature)}`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    return "unavailable";
  }
  if (response.status === 404) return "missing";
  if (!response.ok) return "unavailable";
  const body = (await response.json().catch(() => null)) as { data?: { designJson?: unknown; context?: { shop?: { name?: unknown } } } } | null;
  const design = body?.data?.designJson;
  if (!isDesign(design)) return "missing";
  const shopName = body?.data?.context?.shop?.name;
  return { design, shopName: typeof shopName === "string" ? shopName : EDITOR_CONTEXT.shop.name?.toString() ?? "" };
}

export async function GET(request: Request, { params }: { params: Promise<{ sendId: string }> }) {
  const { sendId } = await params;
  const signature = new URL(request.url).searchParams.get("s") ?? "";
  if (!SEND_ID.test(sendId) || !SIGNATURE.test(signature)) return notFound();

  const source = await loadSource(sendId, signature);
  if (source === "missing") return notFound();
  if (source === "unavailable") return new Response("Try again later", { status: 502 });

  // Everyone who receives this push sees the same picture, so it cannot name the customer: the same
  // placeholder the live banner uses when it has no name applies.
  const ctx = {
    ...EDITOR_CONTEXT,
    shop: { ...EDITOR_CONTEXT.shop, name: source.shopName },
  };
  const fonts = await loadFonts(collectFontNeeds(source.design, ctx));

  // The first pass draws everything; if the drawing library refuses some effect, a second pass leaves out the
  // effects it is most likely to refuse, so the customer still gets the text, colours and photos.
  for (const safe of [false, true]) {
    try {
      const picture = new ImageResponse(drawDesign(source.design, ctx, { ...PICTURE_SIZE, safe }), { ...PICTURE_SIZE, fonts });
      return new Response(await picture.arrayBuffer(), { headers: HEADERS });
    } catch (err) {
      console.error(`Notification picture ${safe ? "failed in safe mode" : "failed, retrying in safe mode"}:`, (err as Error)?.message);
    }
  }
  return new Response("Could not draw this notification", { status: 500 });
}
