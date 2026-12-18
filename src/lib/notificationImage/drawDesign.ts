/**
 * lib/notificationImage/drawDesign.ts — A notification design as one still picture.
 *
 * A push shown by the operating system can carry a single flat image, so the animated design cannot play
 * there. This draws the design's resting frame (what the card previews show, with the entry animations
 * finished) as a tree for next/og, following the live renderer's rules in
 * components/notifications/NotificationRenderer.tsx so the two look alike: same geometry, same styles, same
 * shape and decoration assets. The picture is 2:1 like the banner; a design of another shape is fitted inside
 * it on its own background colour.
 *
 * The design is enlarged by multiplying every pixel value, not with a CSS transform: the drawing library
 * applies a transform to boxes and text but not to photos, which would leave them at their small size.
 * It is also stricter than a browser, so a "safe" pass drops the effects most likely to be refused
 * (filters, clip paths, shadows) for a design that cannot be drawn in full.
 */

import { createElement as h, type CSSProperties, type ReactElement, type ReactNode } from "react";
import { buildNodeStyle, flexStyle, gradientCss, imageFilterCss, leafOverflowStyle, verticalAlignItems } from "@/components/notifications/nodeStyle";
import { CSS_ASSETS, SVG_ASSETS } from "@/features/notifications/assets";
import { resolveProductImage, resolveVariables } from "@/features/notifications/resolver";
import type { Background, CompositionNode, NotificationDesign, RenderContext } from "@/features/notifications/types";
import { DEFAULT_FAMILY, fontStackFor } from "./fonts";
import { SAFE_COLOR, iconDataUri } from "./iconMarkup";
import { drawableImageSource } from "./imageSources";

export const PICTURE_SIZE = { width: 1024, height: 512 } as const;

interface Pass {
  ctx: RenderContext;
  /** Leave out filters, clip paths and shadows. */
  safe: boolean;
  /** Output pixels per design pixel. */
  scale: number;
}

const HEX6 = /^#[0-9a-fA-F]{6}$/;
const color = (value: string | undefined, fallback: string) => (value && SAFE_COLOR.test(value) ? value : fallback);

/** Style properties whose number is a length in pixels (unitless ones such as lineHeight and opacity are not). */
const LENGTHS = new Set([
  "left", "top", "right", "bottom", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight",
  "fontSize", "gap", "letterSpacing", "borderRadius", "borderWidth",
  "padding", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft",
  "margin", "marginTop", "marginRight", "marginBottom", "marginLeft",
]);

const round = (value: number) => Math.round(value * 100) / 100;

/**
 * The finished style for one element: properties set to undefined removed (a browser ignores them, the drawing
 * library trips over them) and every pixel length multiplied by the output scale.
 */
function finish(style: CSSProperties, pass: Pass): CSSProperties {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(style)) {
    if (value === undefined || value === null) continue;
    if (typeof value === "number" && LENGTHS.has(key)) out[key] = round(value * pass.scale);
    else if (typeof value === "string" && value.includes("px")) {
      out[key] = value.replace(/(-?\d*\.?\d+)px/g, (_match, amount: string) => `${round(Number(amount) * pass.scale)}px`);
    } else out[key] = value;
  }
  return out as CSSProperties;
}

const px = (value: number, pass: Pass) => round(value * pass.scale);

/** What the library cannot draw is dropped; every box is a flex box, which it requires of anything with children. */
function tidy(style: CSSProperties, pass: Pass, family: string | undefined): CSSProperties {
  const out: Record<string, unknown> = { ...style };
  for (const key of ["zIndex", "backdropFilter", "WebkitBackdropFilter", "WebkitTextStroke", "mixBlendMode", "fontFamily"]) delete out[key];
  if (pass.safe) for (const key of ["filter", "clipPath", "boxShadow", "textShadow"]) delete out[key];
  if (family) out.fontFamily = fontStackFor(family);
  return { display: "flex", ...out } as CSSProperties;
}

function canvasBackground(background: Background | undefined): CSSProperties {
  if (background?.type === "IMAGE") {
    const url = drawableImageSource(background.imageUrl);
    if (url) {
      return {
        backgroundColor: color(background.color, "#FFFFFF"),
        backgroundImage: `url("${url}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      };
    }
  }
  if (background?.type === "GRADIENT" && background.gradient) return { backgroundImage: gradientCss(background.gradient) };
  return { backgroundColor: color(background?.color, "#FFFFFF") };
}

/** The solid colour under letterboxed space: the background's own colour, or the first stop of its gradient. */
function letterboxColor(background: Background | undefined): string {
  if (background?.type === "GRADIENT") return color(background.gradient?.stops[0]?.color, "#FFFFFF");
  return color(background?.color, "#FFFFFF");
}

function drawStaticImage(node: CompositionNode, pass: Pass): ReactElement | null {
  const url = drawableImageSource(node.asset?.url);
  if (!url) return null;
  const { width, height } = node.frame;
  const image = node.image ?? {};
  const crop = image.crop;
  const size = crop ? { width: width / crop.width, height: height / crop.height } : { width, height };
  const filter = pass.safe ? undefined : imageFilterCss(image.filters);
  const style: CSSProperties = {
    ...(crop
      ? { position: "absolute", left: -(crop.x / crop.width) * width, top: -(crop.y / crop.height) * height }
      : { objectFit: image.fit ?? "cover", objectPosition: image.position ?? "center" }),
    opacity: image.opacity ?? 1,
    ...(filter ? { filter } : null),
  };
  const overlay = image.overlay
    ? h("div", {
        style: finish(
          {
            display: "flex",
            position: "absolute",
            left: 0,
            top: 0,
            width,
            height,
            opacity: image.overlay.opacity ?? 1,
            ...(image.overlay.gradient ? { backgroundImage: gradientCss(image.overlay.gradient) } : { backgroundColor: color(image.overlay.color, "#000000") }),
          },
          pass,
        ),
      })
    : null;
  return h(
    "div",
    { style: finish({ display: "flex", position: "relative", width, height, overflow: "hidden" }, pass) },
    h("img", { src: url, width: px(size.width, pass), height: px(size.height, pass), style: finish(style, pass) }),
    overlay,
  );
}

function drawDecoration(node: CompositionNode, base: CSSProperties, pass: Pass): ReactElement | null {
  const id = node.asset?.assetId ?? "";
  const tint = color(node.style?.color, "#FFFFFF");
  const painted = (extra: CSSProperties) => h("div", { key: node.id, style: finish({ ...base, ...extra }, pass) });

  if (CSS_ASSETS.has(id) && pass.safe) return null;

  if (id === "glow" || id === "product-glow" || id === "spotlight" || id === "radial-light") {
    if (!HEX6.test(tint)) return painted({});
    return painted({ backgroundImage: `radial-gradient(circle at 50% 45%, ${tint}59 0%, ${tint}24 46%, ${tint}00 72%)` });
  }
  if (id === "gradient-orb") {
    if (!HEX6.test(tint)) return painted({});
    return painted({ borderRadius: "50%", backgroundImage: `radial-gradient(circle at 35% 30%, ${tint}CC 0%, ${tint}66 45%, ${tint}00 75%)`, filter: "blur(6px)" });
  }
  if (id === "vignette") {
    return painted({ backgroundImage: "radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(15,23,42,0.32) 100%)" });
  }
  if (id === "product-shadow" || id === "soft-shadow") {
    return painted({ borderRadius: "50%", backgroundColor: "rgba(15,23,42,0.18)", filter: "blur(9px)" });
  }
  if (id.startsWith("shape-")) {
    const radius = id === "shape-circle" || id === "shape-ellipse" ? "50%" : id === "shape-rounded" ? 16 : id === "shape-line" ? 999 : 0;
    return painted({ backgroundColor: tint, borderRadius: radius });
  }
  const svg = Object.hasOwn(SVG_ASSETS, id) ? SVG_ASSETS[id] : undefined;
  if (svg) {
    const src = `data:image/svg+xml;base64,${Buffer.from(svg.replaceAll("currentColor", tint)).toString("base64")}`;
    return h(
      "div",
      { key: node.id, style: finish(base, pass) },
      h("img", { src, width: px(node.frame.width, pass), height: px(node.frame.height, pass) }),
    );
  }
  return painted({});
}

function leafContent(node: CompositionNode, pass: Pass): ReactNode[] {
  const c = node.content ?? {};
  switch (node.type) {
    case "PRODUCT_IMAGE":
    case "IMAGE": {
      if (node.asset?.type === "IMAGE" && node.asset.url) return [drawStaticImage(node, pass)];
      const variable = c.variable ?? (c.source === "DYNAMIC" ? c.text : undefined);
      const src = drawableImageSource(resolveProductImage(variable, pass.ctx));
      if (src) {
        return [h("img", { src, width: px(node.frame.width, pass), height: px(node.frame.height, pass), style: { objectFit: node.image?.fit ?? "contain" } })];
      }
      return [h("span", { style: finish({ fontSize: 11, fontWeight: 600, color: "#94A3B8" }, pass) }, "Product image")];
    }
    case "ICON":
    case "AVATAR":
    case "LOGO": {
      const size = px(Math.min(node.frame.width, node.frame.height), pass);
      const src = iconDataUri(c.icon, node.style?.color);
      return src ? [h("img", { src, width: size, height: size })] : [];
    }
    case "BADGE":
    case "LABEL": {
      const text = resolveVariables(String(c.text ?? ""), pass.ctx);
      const position = c.iconPosition ?? (c.icon ? "left" : "none");
      const size = px(c.iconSize ?? (node.style?.fontSize ?? 12) + 2, pass);
      const src = position === "none" ? null : iconDataUri(c.icon, node.style?.color);
      const icon = src ? h("img", { key: "icon", src, width: size, height: size }) : null;
      if (!icon) return text ? [text] : [];
      if (position === "only") return [icon];
      return position === "right" ? [text, icon] : [icon, text];
    }
    case "CIRCLE":
    case "RECTANGLE":
    case "LINE":
    case "SHAPE":
    case "SPARKLE":
    case "DIVIDER":
    case "GRADIENT":
    case "PROGRESS_BAR":
      return [];
    default: {
      const text = resolveVariables(String(c.text ?? c.label ?? c.value ?? ""), pass.ctx);
      return text ? [text] : [];
    }
  }
}

function drawNode(node: CompositionNode, inFlow: boolean, pass: Pass): ReactElement | null {
  if (node.visible === false) return null;
  const base = tidy(buildNodeStyle(node, inFlow), pass, node.style?.fontFamily);

  const isStaticImage = node.asset?.type === "IMAGE" && !!node.asset.url;
  if (!isStaticImage && (node.type === "DECORATION" || node.type === "PARTICLES" || node.asset)) return drawDecoration(node, base, pass);

  const children = node.children ?? [];
  if (children.length) {
    const flows = !!node.layout?.direction;
    // Positioned siblings stack by z-index (the library has no z-index, only document order); siblings in a flex
    // row or column keep their order, which is also their layout.
    const ordered = flows ? children : [...children].sort((a, b) => (a.frame.zIndex ?? 0) - (b.frame.zIndex ?? 0));
    const style = finish({ ...base, ...(flows ? flexStyle(node.layout!) : null) }, pass);
    return h("div", { key: node.id, style }, ...ordered.map((child) => drawNode(child, flows, pass)));
  }

  const align = node.style?.textAlign ?? "center";
  const overflow = leafOverflowStyle(node.style);
  const style = finish(
    {
      ...base,
      display: "flex",
      alignItems: verticalAlignItems(node.style?.verticalAlign),
      justifyContent: align === "right" ? "flex-end" : align === "left" ? "flex-start" : "center",
      gap: 6,
      ...overflow,
      ...(overflow.overflow === "clip" ? { overflow: "hidden" } : null),
    },
    pass,
  );
  return h("div", { key: node.id, style }, ...leafContent(node, pass));
}

/** The design as a next/og tree, `width` x `height` pixels, with the design fitted inside and centred. */
export function drawDesign(design: NotificationDesign, ctx: RenderContext, size: { width: number; height: number; safe: boolean }): ReactElement {
  const { width: canvasWidth, height: canvasHeight, background } = design.canvas;
  const scale = Math.min(size.width / canvasWidth, size.height / canvasHeight);
  const pass: Pass = { ctx, safe: size.safe, scale };
  const ordered = [...design.elements].sort((a, b) => (a.frame.zIndex ?? 0) - (b.frame.zIndex ?? 0));

  return h(
    "div",
    {
      style: {
        display: "flex",
        position: "relative",
        alignItems: "center",
        justifyContent: "center",
        width: size.width,
        height: size.height,
        backgroundColor: letterboxColor(background),
        fontFamily: fontStackFor(DEFAULT_FAMILY),
        fontWeight: 400,
        fontSize: px(16, pass),
        color: "#0f172a",
      } satisfies CSSProperties,
    },
    h(
      "div",
      { style: finish({ display: "flex", position: "relative", width: canvasWidth, height: canvasHeight, overflow: "hidden", ...canvasBackground(background) }, pass) },
      ...ordered.map((element) => drawNode(element, false, pass)),
    ),
  );
}
