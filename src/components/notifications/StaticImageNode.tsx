"use client";

/**
 * components/notifications/StaticImageNode.tsx — Renders a literal, uploaded
 * or stock image (node.asset.url), as opposed to the dynamic per-send
 * product-photo binding renderLeaf resolves via resolveProductImage. Handles
 * non-destructive crop, CSS filters and a colour/gradient overlay. Masking
 * (clipShape) and border-radius are applied by the caller's outer wrapper via
 * buildNodeStyle, same mechanism badges already use.
 */

import { useContext, type CSSProperties } from "react";
import type { CompositionNode } from "@/features/notifications/types";
import { bucketWidth, sizedImageUrl } from "@/lib/imageSizing";
import { imageCropStyle, imageFilterCss, imageOverlayStyle } from "./nodeStyle";
import { PreviewScaleContext } from "./previewScale";

/**
 * Pixels asked for per CSS pixel shown. Fixed (not read from the screen) so the server and the browser agree. A
 * full-width card on a phone is about 360 CSS pixels: 1.5 asks for a 640-pixel photo (about 100 KB) rather than the
 * 828-pixel one (about 150 KB) that 2 would, which on a sharp screen is a difference only a side-by-side shows.
 */
const DENSITY = 1.5;

export default function StaticImageNode({ node }: { node: CompositionNode }) {
  const asset = node.asset!;
  const image = node.image ?? {};
  const scale = useContext(PreviewScaleContext);
  // The image is drawn wider than its box when it is cropped, so the width it needs is the box's divided by the crop.
  const shownWidth = (image.crop ? node.frame.width / image.crop.width : node.frame.width) * scale;
  const src = sizedImageUrl(asset.url!, bucketWidth(shownWidth * DENSITY));

  const imgStyle: CSSProperties = image.crop
    ? imageCropStyle(image.crop)
    : { width: "100%", height: "100%", objectFit: image.fit ?? "cover", objectPosition: image.position ?? "center" };

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- user-uploaded/stock URL, not a static asset */}
      <img
        src={src}
        alt={asset.attribution?.photographer ? `Photo by ${asset.attribution.photographer}` : ""}
        style={{ ...imgStyle, opacity: image.opacity ?? 1, filter: imageFilterCss(image.filters) }}
      />
      {image.overlay && <div style={imageOverlayStyle(image.overlay)} />}
    </div>
  );
}
