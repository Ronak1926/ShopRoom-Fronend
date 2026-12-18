import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bucketWidth, isVectorSource, sizedImageUrl } from "./imageSizing.ts";

describe("bucketWidth", () => {
  it("rounds up to the next standard width and never past the largest", () => {
    assert.equal(bucketWidth(19), 96);
    assert.equal(bucketWidth(96), 96);
    assert.equal(bucketWidth(97), 160);
    assert.equal(bucketWidth(516), 640);
    assert.equal(bucketWidth(5000), 1200);
  });

  it("copes with nonsense", () => {
    assert.equal(bucketWidth(0), 96);
    assert.equal(bucketWidth(-40), 96);
    assert.equal(bucketWidth(Number.NaN), 1200);
    assert.equal(bucketWidth(Number.POSITIVE_INFINITY), 1200);
  });
});

describe("sizedImageUrl", () => {
  it("sets Cloudinary's width, format and quality, keeping any transformation already there", () => {
    assert.equal(
      sizedImageUrl("https://res.cloudinary.com/demo/image/upload/v1/a.jpg", 300),
      "https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,c_limit,w_300/v1/a.jpg",
    );
    assert.equal(
      sizedImageUrl("https://res.cloudinary.com/demo/image/upload/e_grayscale/v1/a.jpg", 100.4, 60),
      "https://res.cloudinary.com/demo/image/upload/f_auto,q_60,c_limit,w_100/e_grayscale/v1/a.jpg",
    );
  });

  it("sets Unsplash's width and keeps the rest of the address", () => {
    const out = new URL(sizedImageUrl("https://images.unsplash.com/photo-1?w=900&q=75&auto=format&fit=crop", 256));
    assert.equal(out.searchParams.get("w"), "256");
    assert.equal(out.searchParams.get("q"), "75");
    assert.equal(out.searchParams.get("fit"), "crop");
  });

  it("scales a cropped height with the width so the crop keeps its shape", () => {
    const out = new URL(sizedImageUrl("https://images.unsplash.com/photo-1?w=900&h=400&fit=crop", 450));
    assert.equal(out.searchParams.get("w"), "450");
    assert.equal(out.searchParams.get("h"), "200");
  });

  it("adds a width to an Unsplash address that had none, leaving the height alone", () => {
    const out = new URL(sizedImageUrl("https://plus.unsplash.com/premium_photo-1?h=400", 300));
    assert.equal(out.searchParams.get("w"), "300");
    assert.equal(out.searchParams.get("h"), "400");
  });

  it("sets Pexels' width and drops its pixel-ratio multiplier", () => {
    const out = new URL(sizedImageUrl("https://images.pexels.com/photos/7920188/pexels-photo-7920188.jpeg?auto=compress&cs=tinysrgb&dpr=2", 384));
    assert.equal(out.searchParams.get("w"), "384");
    assert.equal(out.searchParams.get("dpr"), null);
    assert.equal(out.searchParams.get("auto"), "compress");
  });

  it("returns every other address unchanged", () => {
    for (const src of [
      "https://api.dicebear.com/9.x/initials/svg?seed=A",
      "http://images.unsplash.com/photo-1?w=800",
      "https://images.unsplash.com.evil.example/photo-1?w=800",
      "https://evilimages.unsplash.com/photo-1",
      "http://res.cloudinary.com/demo/image/upload/v1/a.jpg",
      "https://res.cloudinary.com.evil.example/demo/image/upload/v1/a.jpg",
      "https://res.cloudinary.com/demo/image/fetch/https://evil.example/x.png",
      "https://res.cloudinary.com/demo/video/upload/v1/a.mp4",
      "data:image/png;base64,iVBORw0KGgo=",
      "blob:https://shoproom.example/1234",
      "/local/image.png",
      "not a url",
      "",
    ]) {
      assert.equal(sizedImageUrl(src, 640), src, JSON.stringify(src));
    }
  });

  it("never asks for a width below one pixel", () => {
    assert.match(sizedImageUrl("https://res.cloudinary.com/demo/image/upload/v1/a.jpg", 0), /w_1\//);
    assert.equal(new URL(sizedImageUrl("https://images.unsplash.com/photo-1", -5)).searchParams.get("w"), "1");
  });
});

describe("isVectorSource", () => {
  it("recognises generated and SVG pictures", () => {
    assert.equal(isVectorSource("https://api.dicebear.com/7.x/initials/svg?seed=A"), true);
    assert.equal(isVectorSource("https://example.com/logo.SVG"), true);
  });

  it("treats photos and bad input as not vector", () => {
    assert.equal(isVectorSource("https://images.unsplash.com/photo-1?w=800"), false);
    assert.equal(isVectorSource("https://res.cloudinary.com/demo/image/upload/v1/a.jpg"), false);
    assert.equal(isVectorSource("not a url"), false);
  });
});
