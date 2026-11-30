import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { greetingName } from "./greetingName.ts";

describe("greetingName", () => {
  it("uses the first word of a real name, as typed", () => {
    assert.equal(greetingName("Asha Patel"), "Asha");
    assert.equal(greetingName("  ravi   kumar "), "ravi");
    assert.equal(greetingName("Meera"), "Meera");
  });

  it("uses the readable start of an email address instead of the whole address", () => {
    assert.equal(greetingName("gohan.taos@datatransfer.site"), "Gohan");
    assert.equal(greetingName("RONAK1926@gmail.com"), "Ronak");
    assert.equal(greetingName("sam_lee+shop@example.com"), "Sam");
  });

  it("returns nothing when there is nothing readable to greet", () => {
    assert.equal(greetingName(""), "");
    assert.equal(greetingName("   "), "");
    assert.equal(greetingName("12345@example.com"), "");
  });
});
