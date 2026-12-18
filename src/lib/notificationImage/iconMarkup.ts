/**
 * lib/notificationImage/iconMarkup.ts — A design's icon as a standalone SVG picture.
 *
 * The design stores an icon NAME and the live banner draws the matching @mui/icons-material component. The
 * picture is drawn by a library that takes plain images, so the component is asked what it draws (an SVG
 * path) without rendering a React tree, and that path is wrapped into a data URI in the wanted colour.
 */

import { isValidElement, type ReactElement, type ReactNode } from "react";
import { getIcon } from "@/features/notifications/icons";

const SAFE_COLOR = /^(#[0-9a-fA-F]{3,8}|rgba?\([0-9.,\s%]+\)|[a-zA-Z]{3,20})$/;

type IconWithRender = { type?: { render?: (props: object, ref: null) => ReactElement<{ children?: ReactNode }> } };

const attribute = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function markup(node: ReactNode): string {
  if (Array.isArray(node)) return node.map(markup).join("");
  if (!isValidElement(node)) return "";
  const { type, props } = node as ReactElement<Record<string, unknown>>;
  const inner = markup(props.children as ReactNode);
  if (typeof type !== "string") return inner;
  const attributes = Object.entries(props)
    .filter(([name, value]) => name !== "children" && (typeof value === "string" || typeof value === "number"))
    .map(([name, value]) => ` ${attribute(name)}="${escape(String(value))}"`)
    .join("");
  return inner ? `<${type}${attributes}>${inner}</${type}>` : `<${type}${attributes}/>`;
}

/** A data URI for the named icon in the given colour, or null when the name is unknown or cannot be drawn. */
export function iconDataUri(name: string | undefined, color: string | undefined): string | null {
  const icon = getIcon(name) as IconWithRender | null;
  const render = icon?.type?.render;
  if (!render) return null;
  try {
    const body = markup(render({}, null).props.children);
    if (!body) return null;
    const fill = color && SAFE_COLOR.test(color) ? color : "#111827";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${fill}">${body}</svg>`;
    return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  } catch {
    return null;
  }
}

export { SAFE_COLOR };
