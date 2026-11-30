import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { pageMetadata, shareTags } from "./seo.ts";

describe("pageMetadata", () => {
  const meta = pageMetadata({ title: "Pricing", description: "Plans.", path: "/pricing" });

  it("keeps the plain title so the layout's template adds the site name once", () => {
    assert.equal(meta.title, "Pricing");
  });

  it("states the page's own canonical URL", () => {
    assert.deepEqual(meta.alternates, { canonical: "/pricing" });
  });

  it("gives the shared link the page's title, description and URL, not the layout's", () => {
    assert.equal(meta.openGraph?.title, "Pricing | CounterCircle");
    assert.equal(meta.openGraph?.description, "Plans.");
    assert.equal(meta.openGraph?.url, "/pricing");
    assert.equal(meta.twitter?.title, "Pricing | CounterCircle");
    assert.equal(meta.twitter?.description, "Plans.");
  });

  it("asks for a large image card", () => {
    assert.equal((meta.twitter as { card?: string }).card, "summary_large_image");
  });
});

describe("shareTags", () => {
  it("sets no URL when there is no path, so an inheriting page does not claim another page's address", () => {
    const tags = shareTags({ title: "T", description: "D" });
    assert.equal("url" in (tags.openGraph ?? {}), false);
  });
});
