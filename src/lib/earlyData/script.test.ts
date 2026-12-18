import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { describe, it } from "node:test";
import { EARLY_RULES, type EarlyRule } from "./rules.ts";
import { buildEarlyDataScript, type EarlyDataConfig } from "./script.ts";
import type { EarlyEntry } from "./store.ts";

const BASE: EarlyDataConfig = {
  apiBase: "https://api.example.test",
  tokenMode: false,
  tokenKeys: { customer: "cc_session_customer", shopkeeper: "cc_session_shopkeeper" },
  flagCookies: { customer: "token", shopkeeper: "shopkeeper_token" },
  rules: EARLY_RULES,
};

interface Env {
  path: string;
  search?: string;
  cookie?: string;
  local?: Record<string, string>;
  session?: Record<string, string>;
  fetchThrows?: boolean;
}

interface Call {
  url: string;
  init: { headers: Record<string, string>; credentials: string };
}

function run(config: EarlyDataConfig, env: Env) {
  const calls: Call[] = [];
  const window: { __ccEarly?: Record<string, EarlyEntry> } = {};
  const sandbox = {
    window,
    location: { pathname: env.path, search: env.search ?? "" },
    document: { cookie: env.cookie ?? "" },
    localStorage: { getItem: (key: string) => env.local?.[key] ?? null },
    sessionStorage: { getItem: (key: string) => env.session?.[key] ?? null },
    fetch: (url: string, init: Call["init"]) => {
      if (env.fetchThrows) throw new Error("no network stack");
      calls.push({ url, init });
      return Promise.resolve({
        status: 200,
        statusText: "OK",
        headers: { forEach: (visit: (value: string, key: string) => void) => visit("application/json", "content-type") },
        text: () => Promise.resolve('{"ok":true}'),
      });
    },
  };
  runInNewContext(buildEarlyDataScript(config), sandbox);
  return { calls, store: window.__ccEarly };
}

describe("early data script", () => {
  it("starts a signed-in customer's page requests in cookie mode, with the credentials and header the client sends", () => {
    const { calls, store } = run(BASE, { path: "/customer/updates", cookie: "theme=dark; token=abc123" });
    assert.deepEqual(calls.map((c) => c.url), ["https://api.example.test/api/notifications/feed", "https://api.example.test/api/customers/me/rooms"]);
    for (const call of calls) {
      assert.equal(call.init.credentials, "include");
      assert.equal(call.init.headers["X-Session-Mode"], "cookie");
      assert.equal(call.init.headers.Authorization, undefined);
    }
    assert.deepEqual(Object.keys(store ?? {}), calls.map((c) => c.url));
  });

  it("sends the stored token as a Bearer header, and no cookies, in token mode", () => {
    const { calls } = run({ ...BASE, tokenMode: true }, { path: "/customer/updates", cookie: "token=abc123", local: { cc_session_customer: "jwt.value.here" } });
    assert.equal(calls.length, 2);
    for (const call of calls) {
      assert.equal(call.init.credentials, "omit");
      assert.equal(call.init.headers.Authorization, "Bearer jwt.value.here");
      assert.equal(call.init.headers["X-Session-Mode"], undefined);
    }
  });

  it("sends nothing when the stored token is missing in token mode", () => {
    assert.equal(run({ ...BASE, tokenMode: true }, { path: "/customer/updates", cookie: "token=abc123" }).calls.length, 0);
  });

  it("sends nothing for a visitor who is not signed in, or signed in as the other kind of account", () => {
    assert.equal(run(BASE, { path: "/customer/home", cookie: "theme=dark" }).calls.length, 0);
    assert.equal(run(BASE, { path: "/customer/home", cookie: "shopkeeper_token=abc" }).calls.length, 0, "a shopkeeper flag must not open a customer page's requests");
    assert.equal(run(BASE, { path: "/shopkeeper/billing", cookie: "token=abc" }).calls.length, 0);
  });

  it("does not mistake a longer cookie name for the flag", () => {
    assert.equal(run(BASE, { path: "/customer/home", cookie: "old_token=abc; shopkeeper_token=def" }).calls.length, 0);
  });

  it("sends nothing on pages that are not listed", () => {
    for (const path of ["/", "/pricing", "/customer/login", "/shopkeeper/login", "/customer/room", "/customer/room/a/b", "/shopkeeper/notifications/studio"]) {
      assert.equal(run(BASE, { path, cookie: "token=abc; shopkeeper_token=def" }).calls.length, 0, path);
    }
  });

  it("fills in the room id taken from the address", () => {
    const { calls } = run(BASE, { path: "/customer/room/cmpq_Th-9", cookie: "token=abc" });
    assert.deepEqual(calls.map((c) => c.url.replace("https://api.example.test", "")), [
      "/api/notifications/feed",
      "/api/rooms/cmpq_Th-9",
      "/api/customers/me/coupons",
      "/api/rooms/cmpq_Th-9/messages?page=0&limit=50",
    ]);
  });

  it("does not take a room id that could be something else", () => {
    assert.equal(run(BASE, { path: "/customer/room/x%2F..%2Fadmin", cookie: "token=abc" }).calls.length, 0);
  });

  it("skips the request for the shop's room when this tab already remembers it", () => {
    const withMemory = run(BASE, { path: "/shopkeeper/billing", cookie: "shopkeeper_token=s", session: { shopkeeper_room_id: "room1" } });
    assert.deepEqual(withMemory.calls.map((c) => c.url.replace("https://api.example.test", "")), ["/api/shopkeeper/billing"]);
    const without = run(BASE, { path: "/shopkeeper/billing", cookie: "shopkeeper_token=s" });
    assert.deepEqual(without.calls.map((c) => c.url.replace("https://api.example.test", "")), ["/api/shopkeeper/billing", "/api/shop/me"]);
  });

  it("sends nothing for the members page when the address carries a search", () => {
    assert.equal(run(BASE, { path: "/shopkeeper/members", search: "?q=anita", cookie: "shopkeeper_token=s" }).calls.length, 0);
    assert.ok(run(BASE, { path: "/shopkeeper/members", cookie: "shopkeeper_token=s" }).calls.length > 0);
  });

  it("files each answer under its address and resolves it to the status, headers and text", async () => {
    const { store } = run(BASE, { path: "/customer/map", cookie: "token=abc" });
    const entry = store?.["https://api.example.test/api/customers/me"];
    assert.ok(entry);
    // The object is made inside the sandbox's own realm, so it is compared by its contents, not its prototype.
    const answer = await entry.p;
    assert.deepEqual(JSON.parse(JSON.stringify(answer)), { status: 200, statusText: "OK", headers: { "content-type": "application/json" }, text: '{"ok":true}' });
    assert.equal(typeof entry.at, "number");
  });

  it("never throws, and sets nothing up, when the browser cannot send requests", () => {
    const { calls, store } = run(BASE, { path: "/customer/home", cookie: "token=abc", fetchThrows: true });
    assert.equal(calls.length, 0);
    assert.equal(store, undefined);
  });

  it("cannot be broken out of by the configuration", () => {
    const hostile: EarlyRule = { role: "customer", pattern: "^/x$", requests: ["/api/</script><script>alert(1)</script>"] };
    const source = buildEarlyDataScript({ ...BASE, rules: [hostile] });
    assert.equal(source.includes("</script>"), false);
    assert.equal(source.includes("<!--"), false);
  });
});
