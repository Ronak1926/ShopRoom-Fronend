import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MIN_SHOWN, parsePublicStats, visibleStats } from "./stats.ts";

describe("parsePublicStats", () => {
  it("reads the three counts from the API's response", () => {
    assert.deepEqual(parsePublicStats({ data: { shops: 12, customers: 340, messages: 5120 } }), { shops: 12, customers: 340, messages: 5120 });
  });

  it("refuses anything that is not exactly three whole, non-negative numbers", () => {
    assert.equal(parsePublicStats(null), null);
    assert.equal(parsePublicStats("12"), null);
    assert.equal(parsePublicStats({}), null);
    assert.equal(parsePublicStats({ data: null }), null);
    assert.equal(parsePublicStats({ data: { shops: 1, customers: 2 } }), null);
    assert.equal(parsePublicStats({ data: { shops: "12", customers: 2, messages: 3 } }), null);
    assert.equal(parsePublicStats({ data: { shops: -1, customers: 2, messages: 3 } }), null);
    assert.equal(parsePublicStats({ data: { shops: 1.5, customers: 2, messages: 3 } }), null);
  });
});

describe("visibleStats", () => {
  it("shows every number that is big enough, in a fixed order", () => {
    assert.deepEqual(visibleStats({ shops: 40, customers: 900, messages: 15000 }), [
      { label: "Shops", value: 40 },
      { label: "Customers", value: 900 },
      { label: "Messages sent", value: 15000 },
    ]);
  });

  it("leaves out a number that is still too small to say anything, and keeps the others", () => {
    const shown = visibleStats({ shops: MIN_SHOWN - 1, customers: MIN_SHOWN, messages: 3 });
    assert.deepEqual(shown, [{ label: "Customers", value: MIN_SHOWN }]);
  });

  it("shows nothing when nothing could be read, or when everything is still tiny", () => {
    assert.deepEqual(visibleStats(null), []);
    assert.deepEqual(visibleStats({ shops: 0, customers: 0, messages: 0 }), []);
  });
});
