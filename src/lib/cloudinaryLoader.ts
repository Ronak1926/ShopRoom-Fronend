/**
 * Image loader for next/image that lets the image host do the resizing.
 *
 * Cloudinary's own CDN can deliver an image already cropped to the width the
 * browser asked for, in the best format it supports (f_auto: AVIF/WebP) at an
 * automatic quality (q_auto). Unsplash and Pexels resize on request too. That is
 * cheaper than routing every image through this app's /_next/image optimiser,
 * which would download the full-size original first. Other URLs are returned
 * unchanged (see lib/imageSizing.ts).
 *
 *   <Image loader={cloudinaryLoader} src={url} fill sizes="…" alt="…" />
 */

import { sizedImageUrl } from "./imageSizing.ts";

export interface ImageLoaderParams {
  src: string;
  width: number;
  quality?: number;
}

export function cloudinaryLoader({ src, width, quality }: ImageLoaderParams): string {
  return sizedImageUrl(src, width, quality);
}
