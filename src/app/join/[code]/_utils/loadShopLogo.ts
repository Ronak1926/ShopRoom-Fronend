const CLOUDINARY_HOST = "res.cloudinary.com";
const MAX_LOGO_BYTES = 1_000_000;

/**
 * A shop's logo as a data URI the share image can draw, or null to show an initial instead.
 *
 * next/og decodes PNG and JPEG only and a failed image load would fail the whole card, so the
 * logo is fetched here first and anything unexpected falls back. Only Cloudinary is trusted
 * (it is where logos are uploaded), and it is asked for a small square PNG of any format.
 */
export async function loadShopLogo(logoUrl: string | null): Promise<string | null> {
  if (!logoUrl) return null;

  let url: URL;
  try {
    url = new URL(logoUrl);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.hostname !== CLOUDINARY_HOST || !url.pathname.includes("/upload/")) return null;

  try {
    const res = await fetch(url.href.replace("/upload/", "/upload/f_png,w_320,h_320,c_fill/"), {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok || !res.headers.get("content-type")?.startsWith("image/png")) return null;

    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.byteLength > MAX_LOGO_BYTES) return null;
    return `data:image/png;base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}
