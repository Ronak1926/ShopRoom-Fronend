import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { allowedImageSource, drawableImageSource } from "./imageSources.ts";

describe("allowedImageSource", () => {
  it("accepts https photos from the known hosts", () => {
    for (const url of [
      "https://res.cloudinary.com/demo/image/upload/hero.jpg",
      "https://images.pexels.com/photos/1/pexels-photo-1.jpeg?auto=compress",
      "https://images.unsplash.com/photo-1?w=800",
      "https://plus.unsplash.com/premium_photo-1",
    ]) {
      assert.equal(allowedImageSource(url), new URL(url).href, url);
    }
  });

  it("refuses every other host, including look-alikes", () => {
    for (const url of [
      "https://evil.example.com/a.png",
      "https://res.cloudinary.com.evil.example/a.png",
      "https://evilres.cloudinary.com/a.png",
      "https://images.unsplash.com.evil.example/a.png",
      "https://localhost/a.png",
      "https://127.0.0.1/a.png",
      "https://169.254.169.254/latest/meta-data",
    ]) {
      assert.equal(allowedImageSource(url), null, url);
    }
  });

  it("refuses anything that is not a plain https address", () => {
    for (const url of [
      "http://res.cloudinary.com/a.png",
      "data:image/png;base64,AAAA",
      "javascript:alert(1)",
      "file:///etc/passwd",
      "https://user:pass@res.cloudinary.com/a.png",
      "https://res.cloudinary.com:8443/a.png",
      "not a url",
      "",
    ]) {
      assert.equal(allowedImageSource(url), null, JSON.stringify(url));
    }
  });

  it("refuses missing and oversized values", () => {
    assert.equal(allowedImageSource(undefined), null);
    assert.equal(allowedImageSource(null), null);
    assert.equal(allowedImageSource(`https://res.cloudinary.com/${"a".repeat(2100)}.png`), null);
  });
});

describe("drawableImageSource", () => {
  it("asks the stock-photo hosts for a bounded width, keeping the rest of the address", () => {
    const pexels = new URL(drawableImageSource("https://images.pexels.com/photos/7920188/pexels-photo-7920188.jpeg?auto=compress&cs=tinysrgb")!);
    assert.equal(pexels.searchParams.get("w"), "1200");
    assert.equal(pexels.searchParams.get("auto"), "compress");
    assert.equal(new URL(drawableImageSource("https://images.unsplash.com/photo-1?w=9000&q=75")!).searchParams.get("w"), "1200");
  });

  it("leaves a width that is already small enough alone", () => {
    assert.equal(new URL(drawableImageSource("https://images.unsplash.com/photo-1?w=900&q=75")!).searchParams.get("w"), "900");
  });

  it("does not change Cloudinary addresses, and still refuses anything not allowed", () => {
    const cloudinary = "https://res.cloudinary.com/demo/image/upload/hero.jpg";
    assert.equal(drawableImageSource(cloudinary), cloudinary);
    assert.equal(drawableImageSource("https://evil.example.com/a.png?w=1"), null);
    assert.equal(drawableImageSource(undefined), null);
  });
});
