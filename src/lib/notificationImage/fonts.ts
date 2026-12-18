/**
 * lib/notificationImage/fonts.ts — Fonts for the picture of a notification.
 *
 * The live banner uses the browser's own fonts; the picture is drawn on the server, which has none, so each
 * face the design asks for is downloaded (WOFF from the fontsource CDN, the only format the drawing library
 * reads besides TTF and OTF) and kept in memory. The Latin file does not hold the rupee sign, so the extended
 * file is added only when the text needs it. A face that cannot be fetched is left out and that text is drawn
 * in the library's built-in font, which is plain but never blank.
 */

import type { CompositionNode, NotificationDesign, RenderContext } from "../../features/notifications/types.ts";
import { resolveVariables } from "../../features/notifications/resolver.ts";

export const DEFAULT_FAMILY = "Manrope";

const FAMILIES: Readonly<Record<string, { id: string; weights: readonly number[] }>> = {
  Inter: { id: "inter", weights: [100, 200, 300, 400, 500, 600, 700, 800, 900] },
  Poppins: { id: "poppins", weights: [100, 200, 300, 400, 500, 600, 700, 800, 900] },
  Roboto: { id: "roboto", weights: [100, 300, 400, 500, 700, 900] },
  Montserrat: { id: "montserrat", weights: [100, 200, 300, 400, 500, 600, 700, 800, 900] },
  "Open Sans": { id: "open-sans", weights: [300, 400, 500, 600, 700, 800] },
  Lato: { id: "lato", weights: [100, 300, 400, 700, 900] },
  "Playfair Display": { id: "playfair-display", weights: [400, 500, 600, 700, 800, 900] },
  "DM Sans": { id: "dm-sans", weights: [100, 200, 300, 400, 500, 600, 700, 800, 900] },
  Manrope: { id: "manrope", weights: [200, 300, 400, 500, 600, 700, 800] },
  "Plus Jakarta Sans": { id: "plus-jakarta-sans", weights: [200, 300, 400, 500, 600, 700, 800] },
};

export interface FontNeed {
  family: string;
  /** The weight the design asks for, 100 to 900. */
  weight: number;
  /** True when some text in this face has a character the Latin file lacks (₹ for example). */
  extended: boolean;
}

export interface LoadedFont {
  name: string;
  data: ArrayBuffer;
  weight: 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900;
  style: "normal";
}

/** A character outside the Latin file: Latin Extended-A/B, extended additional, and currency signs such as ₹. */
const NEEDS_EXTENDED = /[Ā-ʯḀ-ỿ₠-₫₭-⃀Ⱡ-Ɀ꜠-ꟿ]/;

export function knownFamily(name: string | undefined): string {
  return name && Object.hasOwn(FAMILIES, name) ? name : DEFAULT_FAMILY;
}

/** The CSS font stack for a face: its Latin file first, then its extended file. */
export function fontStackFor(name: string | undefined): string {
  const family = knownFamily(name);
  return `${family}, ${family} Ext`;
}

/** The nearest weight the family ships; a tie goes to the heavier one. */
export function nearestWeight(family: string, wanted: number): number {
  const weights = FAMILIES[knownFamily(family)].weights;
  return weights.reduce((best, w) => {
    const d = Math.abs(w - wanted);
    const bestD = Math.abs(best - wanted);
    return d < bestD || (d === bestD && w > best) ? w : best;
  });
}

function textOf(node: CompositionNode, ctx: RenderContext): string {
  const c = node.content;
  return resolveVariables(String(c?.text ?? c?.label ?? c?.value ?? ""), ctx);
}

/** Every face the design's text needs, once each. The root's own face (the default) is always included. */
export function collectFontNeeds(design: NotificationDesign, ctx: RenderContext): FontNeed[] {
  const needs = new Map<string, FontNeed>();
  const add = (family: string, weight: number, text: string) => {
    const key = `${family}@${weight}`;
    const existing = needs.get(key);
    const extended = NEEDS_EXTENDED.test(text);
    if (existing) existing.extended ||= extended;
    else needs.set(key, { family, weight, extended });
  };
  add(DEFAULT_FAMILY, 400, "");

  const walk = (node: CompositionNode) => {
    const text = textOf(node, ctx);
    if (text) add(knownFamily(node.style?.fontFamily), node.style?.fontWeight ?? 400, text);
    node.children?.forEach(walk);
  };
  design.elements.forEach(walk);
  return [...needs.values()];
}

function fontUrl(family: string, subset: "latin" | "latin-ext", weight: number): string {
  const { id } = FAMILIES[family];
  return `https://cdn.jsdelivr.net/fontsource/fonts/${id}@5/${subset}-${nearestWeight(family, weight)}-normal.woff`;
}

const downloads = new Map<string, Promise<ArrayBuffer | null>>();

function download(url: string): Promise<ArrayBuffer | null> {
  let pending = downloads.get(url);
  if (!pending) {
    pending = fetch(url, { cache: "force-cache", signal: AbortSignal.timeout(5000) })
      .then((response) => (response.ok ? response.arrayBuffer() : null))
      .catch(() => null);
    downloads.set(url, pending);
    // A failure is not kept: the next picture tries again.
    void pending.then((data) => {
      if (data === null && downloads.get(url) === pending) downloads.delete(url);
    });
  }
  return pending;
}

export async function loadFonts(needs: FontNeed[]): Promise<LoadedFont[]> {
  const jobs = needs.flatMap(({ family, weight, extended }) => {
    const asked = Math.min(900, Math.max(100, Math.round(weight / 100) * 100)) as LoadedFont["weight"];
    const files: { name: string; url: string }[] = [{ name: family, url: fontUrl(family, "latin", weight) }];
    if (extended) files.push({ name: `${family} Ext`, url: fontUrl(family, "latin-ext", weight) });
    return files.map(async ({ name, url }) => {
      const data = await download(url);
      return data ? ({ name, data, weight: asked, style: "normal" } satisfies LoadedFont) : null;
    });
  });
  return (await Promise.all(jobs)).filter((font): font is LoadedFont => font !== null);
}
