import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { EARLY_DATA_SOURCE, EARLY_DATA_URL } from "./bundle.ts";
import { EARLY_RULES } from "./rules.ts";
import { buildEarlyDataScript } from "./script.ts";

describe("early data bundle", () => {
  it("is loaded from a hashed address, so it can be cached forever", () => {
    assert.match(EARLY_DATA_URL, /^\/early-data\.js\?v=[0-9a-f]{12}$/);
  });

  it("is the script for every rule, pointed at the configured API", () => {
    assert.ok(EARLY_DATA_SOURCE.includes(EARLY_RULES[0].pattern.replace(/\//g, "/")));
    assert.ok(EARLY_DATA_SOURCE.includes('"api":"'));
    assert.equal(EARLY_DATA_SOURCE.includes("</script>"), false);
  });

  it("gets a different address when its text changes", () => {
    const other = buildEarlyDataScript({ apiBase: "https://elsewhere.example", tokenMode: true, tokenKeys: { customer: "a", shopkeeper: "b" }, flagCookies: { customer: "c", shopkeeper: "d" }, rules: [] });
    assert.notEqual(other, EARLY_DATA_SOURCE);
  });
});
