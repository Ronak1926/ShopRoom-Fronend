/**
 * lib/imageSizing.ts — Asking the image host for the width a picture is actually shown at.
 *
 * A photo from a stock site or an upload is often 4,000 pixels wide and over a megabyte, and a card or a
 * thumbnail shows it at a few hundred pixels or fewer. Cloudinary, Unsplash and Pexels all resize on request,
 * so the browser only downloads what it can use. Any other address is returned unchanged.
 */

const CLOUDINARY_UPLOAD_URL = /^(https:\/\/res\.cloudinary\.com\/[^/?#]+\/image\/upload\/)(.+)$/;

/** Widths a preview is rounded up to, so many different sizes share a few cached copies. */
const WIDTH_STEPS = [96, 160, 256, 384, 512, 640, 828, 1080, 1200] as const;

/** The smallest standard width that covers `pixels`. */
export function bucketWidth(pixels: number): number {
  const wanted = Number.isFinite(pixels) ? Math.max(1, pixels) : WIDTH_STEPS[WIDTH_STEPS.length - 1];
  return WIDTH_STEPS.find((step) => step >= wanted) ?? WIDTH_STEPS[WIDTH_STEPS.length - 1];
}

function isStockHost(hostname: string): boolean {
  return hostname === "images.pexels.com" || hostname === "images.unsplash.com" || hostname === "plus.unsplash.com";
}

/**
 * The same picture asked for at `width` pixels. Cloudinary also gets the best format and automatic quality.
 * Unsplash and Pexels get their `w` parameter set; where the address also fixes a height (a crop), the height
 * is scaled with the width so the crop keeps its shape.
 */
export function sizedImageUrl(src: string, width: number, quality?: number): string {
  const rounded = Math.max(1, Math.round(width));

  const cloudinary = CLOUDINARY_UPLOAD_URL.exec(src);
  if (cloudinary) {
    const [, base, rest] = cloudinary;
    // c_limit only ever shrinks: a small original is never upscaled.
    return `${base}f_auto,q_${quality ?? "auto"},c_limit,w_${rounded}/${rest}`;
  }

  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return src;
  }
  if (url.protocol !== "https:" || !isStockHost(url.hostname)) return src;

  const params = url.searchParams;
  const oldWidth = Number(params.get("w"));
  const oldHeight = Number(params.get("h"));
  params.set("w", String(rounded));
  if (oldHeight > 0 && oldWidth > 0) params.set("h", String(Math.max(1, Math.round((oldHeight * rounded) / oldWidth))));
  // Pexels multiplies the width by `dpr`; the width above is already the pixels wanted.
  params.delete("dpr");
  return url.href;
}

/** True for pictures that are vector or generated, which have no pixel size to ask for. */
export function isVectorSource(src: string): boolean {
  try {
    const { hostname, pathname } = new URL(src);
    return hostname === "api.dicebear.com" || pathname.toLowerCase().endsWith(".svg");
  } catch {
    return false;
  }
}
