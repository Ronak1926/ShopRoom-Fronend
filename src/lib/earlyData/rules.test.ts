import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { EARLY_RULES } from "./rules.ts";

describe("early data rules", () => {
  it("every pattern is anchored at both ends, so a page is matched exactly and never by a prefix", () => {
    for (const rule of EARLY_RULES) {
      assert.match(rule.pattern, /^\^.*\$$/, rule.pattern);
      assert.doesNotThrow(() => new RegExp(rule.pattern), rule.pattern);
    }
  });

  it("each rule matches only paths under its own role's area", () => {
    for (const rule of EARLY_RULES) {
      assert.ok(rule.pattern.startsWith(`^/${rule.role}/`), `${rule.pattern} is not under /${rule.role}/`);
    }
  });

  it("every request is a path on the API with no host, and none is listed twice in a rule", () => {
    for (const rule of EARLY_RULES) {
      const paths = rule.requests.map((q) => (typeof q === "string" ? q : q.path));
      for (const path of paths) assert.match(path, /^\/api\/[A-Za-z0-9/_$?&=.-]+$/, path);
      assert.equal(new Set(paths).size, paths.length, `duplicate request in ${rule.pattern}`);
    }
  });

  it("only uses $1 where the pattern has a group to fill it", () => {
    for (const rule of EARLY_RULES) {
      const usesGroup = rule.requests.some((q) => (typeof q === "string" ? q : q.path).includes("$1"));
      const hasGroup = new RegExp(`${rule.pattern}|`).exec("")!.length > 1;
      assert.equal(usesGroup, hasGroup, rule.pattern);
    }
  });

  it("matches the pages it is meant for", () => {
    const hit = (path: string) => EARLY_RULES.filter((r) => new RegExp(r.pattern).test(path)).length;
    for (const path of ["/customer/home", "/customer/room/abc123", "/shopkeeper/dashboard", "/shopkeeper/notifications/history", "/shopkeeper/room/abc123"]) {
      assert.equal(hit(path), 1, path);
    }
    for (const path of ["/", "/customer/login", "/customer/home/extra", "/customer/room/", "/shopkeeper/notifications/studio"]) {
      assert.equal(hit(path), 0, path);
    }
  });
});
