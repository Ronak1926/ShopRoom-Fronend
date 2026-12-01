import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { shareMessage, whatsappUrl } from "./shareMessage.ts";

const link = "https://counter.example/join/AB23CD45";

describe("shareMessage", () => {
  it("has a shopkeeper invite their customers, naming the shop and ending with the link", () => {
    const text = shareMessage({ audience: "shopkeeper", shopName: "Fresh Pantry", link });
    assert.match(text, /^Fresh Pantry is now on CounterCircle!/);
    assert.ok(text.endsWith(`\n${link}`));
  });

  it("has a customer tell a friend about the shop, never calling it 'my shop'", () => {
    const text = shareMessage({ audience: "customer", shopName: "Fresh Pantry", link });
    assert.match(text, /^Join Fresh Pantry on CounterCircle/);
    assert.doesNotMatch(text, /my shop/i);
  });

  it("puts the welcome offer in the message when there is one", () => {
    assert.match(shareMessage({ audience: "shopkeeper", shopName: "Fresh Pantry", link, offerTitle: "10% off your first purchase" }), /get 10% off your first purchase/);
    assert.match(shareMessage({ audience: "customer", shopName: "Fresh Pantry", link, offerTitle: "10% off your first purchase" }), /get 10% off your first purchase/);
  });

  it("ignores a blank offer or shop name", () => {
    assert.equal(shareMessage({ audience: "customer", shopName: "Fresh Pantry", link, offerTitle: "  " }), shareMessage({ audience: "customer", shopName: "Fresh Pantry", link }));
    assert.doesNotMatch(shareMessage({ audience: "customer", shopName: "  ", link }), /^Join {2}/);
  });

  it("still reads naturally when the shop's name is not known", () => {
    assert.match(shareMessage({ audience: "shopkeeper", link }), /^Join my shop's room/);
    assert.match(shareMessage({ audience: "customer", link }), /^Join this shop's room/);
  });
});

describe("whatsappUrl", () => {
  it("carries the whole message, encoded, including line breaks and symbols", () => {
    const url = whatsappUrl("Join 100% free & easy\nhttps://x.example/join/AB");
    assert.ok(url.startsWith("https://wa.me/?text="));
    assert.equal(decodeURIComponent(url.slice("https://wa.me/?text=".length)), "Join 100% free & easy\nhttps://x.example/join/AB");
  });
});
