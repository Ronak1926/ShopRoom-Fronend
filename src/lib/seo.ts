import type { Metadata } from "next";
import { SITE_NAME } from "./site.ts";

interface ShareTagsInput {
  /** The full title as it should appear on a shared link. */
  title: string;
  description: string;
  /** Path of the page, e.g. "/pricing", resolved against `metadataBase`. Leave it out to set no URL. */
  path?: string;
}

/**
 * Open Graph and Twitter tags for a page.
 *
 * Next replaces nested metadata objects such as `openGraph` instead of merging them, so a page
 * that does not state its own inherits the root layout's title, description and URL. Every
 * public page therefore builds its tags here. The share image is not set here: it comes from
 * the nearest `opengraph-image` file.
 */
export function shareTags({ title, description, path }: ShareTagsInput): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_IN", ...(path ? { url: path } : {}), title, description },
    twitter: { card: "summary_large_image", title, description },
  };
}

interface PageMetadataInput {
  /** The page's own title. The root layout's template adds the site name for the browser tab. */
  title: string;
  description: string;
  path: string;
}

/** Title, description, canonical URL and share tags for an indexable page. */
export function pageMetadata({ title, description, path }: PageMetadataInput): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    ...shareTags({ title: `${title} | ${SITE_NAME}`, description, path }),
  };
}
