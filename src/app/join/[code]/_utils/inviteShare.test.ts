import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { clipName, drawable, inviteDescription, inviteTitle, memberLabel, nameFontSize } from "./inviteShare.ts";

const share = { shopName: "Sharma Bakery", category: "Bakery", city: "Surat", logoUrl: null, membersCount: 12 };

describe("drawable", () => {
  it("keeps Latin text, digits, accents and typographic punctuation", () => {
    for (const text of ["Sharma Bakery", "Café No. 5", "Joe’s – Fresh & Co.", "Store 24x7"]) {
      assert.equal(drawable(text), text);
    }
  });

  it("drops anything the font cannot draw, so no empty boxes reach the image", () => {
    for (const text of ["શ્રી જલારામ સ્ટોર", "श्री स्टोर", "Cake Studio 🎂", "Mumbai ₹ Mart"]) {
      assert.equal(drawable(text), "");
    }
  });
});

describe("clipName", () => {
  it("leaves short names alone and trims the edges", () => {
    assert.equal(clipName("  Sharma Bakery "), "Sharma Bakery");
  });

  it("clips a long name to 48 characters with an ellipsis", () => {
    const clipped = clipName("A".repeat(80));
    assert.equal(clipped.length, 48);
    assert.ok(clipped.endsWith("…"));
  });
});

describe("nameFontSize", () => {
  it("shrinks as the name grows", () => {
    assert.deepEqual([10, 20, 30, 48].map((n) => nameFontSize("x".repeat(n))), [80, 64, 52, 44]);
  });
});

describe("memberLabel", () => {
  it("pluralises and groups digits", () => {
    assert.equal(memberLabel(1), "1 member");
    assert.equal(memberLabel(12), "12 members");
    assert.equal(memberLabel(12345), "12,345 members");
  });
});

describe("invite copy", () => {
  it("names the shop in the title", () => {
    assert.equal(inviteTitle("Sharma Bakery"), "Join Sharma Bakery on CounterCircle");
  });

  it("describes the shop with its category and city", () => {
    assert.match(inviteDescription(share), /^Sharma Bakery \(Bakery, Surat\) is on CounterCircle\. Join their room/);
  });

  it("promises the welcome offer when the shop has one switched on", () => {
    assert.equal(
      inviteDescription({ ...share, offerTitle: "10% off your first purchase" }),
      "Sharma Bakery (Bakery, Surat) is on CounterCircle. Join their room and get 10% off your first purchase, plus updates on new arrivals, offers and restocks.",
    );
  });

  it("falls back to the usual description for no offer, a missing one, or a blank one", () => {
    const plain = inviteDescription(share);
    for (const offerTitle of [null, undefined, "", "   "]) assert.equal(inviteDescription({ ...share, offerTitle }), plain);
  });

  it("skips the brackets when the shop has no category or city", () => {
    assert.match(inviteDescription({ ...share, category: "", city: " " }), /^Sharma Bakery is on CounterCircle\./);
  });
});
