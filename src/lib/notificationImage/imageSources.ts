/**
 * lib/notificationImage/imageSources.ts — Which image addresses the picture renderer may download.
 *
 * Drawing a notification means this server fetches every photo in the design. The API only accepts photos from
 * a few known hosts when a design is saved, but a saved version can predate that rule, so the renderer checks
 * again and never fetches anything else: otherwise a design could make this server call any address it names.
 */

const ALLOWED_IMAGE_HOSTS: readonly string[] = [
  "res.cloudinary.com",
  "images.pexels.com",
  "images.unsplash.com",
  "plus.unsplash.com",
];

/** A photo drawn into a notification is never shown wider than this, so there is no reason to download more. */
const MAX_PHOTO_WIDTH = 1200;

/** The address in its normalised form when it is a plain https URL on an allowed host, otherwise null. */
export function allowedImageSource(value: string | undefined | null): string | null {
  if (!value || value.length > 2048) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  return ALLOWED_IMAGE_HOSTS.includes(url.hostname.toLowerCase()) ? url.href : null;
}

/**
 * The address to download a photo from: the same photo, but the stock-photo hosts are asked for a bounded
 * width. A stock original can be 4000 by 6000 pixels and 2 MB, which would slow every send and need a lot of
 * memory to decode, for a picture that is at most 1024 pixels wide.
 */
export function drawableImageSource(value: string | undefined | null): string | null {
  const href = allowedImageSource(value);
  if (!href) return null;
  const url = new URL(href);
  if (url.hostname === "images.pexels.com" || url.hostname.endsWith(".unsplash.com")) {
    const asked = Number(url.searchParams.get("w"));
    if (!(asked > 0 && asked <= MAX_PHOTO_WIDTH)) url.searchParams.set("w", String(MAX_PHOTO_WIDTH));
  }
  return url.href;
}
