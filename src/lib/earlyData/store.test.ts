import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { EARLY_MAX_AGE_MS, takeEarlyResponse, type EarlyEntry, type EarlyResponse } from "./store.ts";

const URL_A = "https://api.example.test/api/a";
const ok = (text = "{}"): EarlyResponse => ({ status: 200, statusText: "OK", headers: {}, text });

function storeWith(response: Promise<EarlyResponse>, at = 1000): Record<string, EarlyEntry> {
  return { [URL_A]: { at, p: response } };
}

describe("takeEarlyResponse", () => {
  it("hands over a successful answer, once", async () => {
    const store = storeWith(Promise.resolve(ok('{"a":1}')));
    assert.equal((await takeEarlyResponse(URL_A, store, 1500))?.text, '{"a":1}');
    assert.equal(takeEarlyResponse(URL_A, store, 1500), null, "a second asker gets nothing: it must make its own request");
  });

  it("waits for an answer that has not arrived yet", async () => {
    let arrive!: (response: EarlyResponse) => void;
    const store = storeWith(new Promise((resolve) => (arrive = resolve)));
    const taken = takeEarlyResponse(URL_A, store, 1100);
    assert.ok(taken);
    arrive(ok("late"));
    assert.equal((await taken)?.text, "late");
  });

  it("gives nothing for an address that was not requested early", () => {
    assert.equal(takeEarlyResponse("https://api.example.test/api/other", storeWith(Promise.resolve(ok())), 1100), null);
    assert.equal(takeEarlyResponse(URL_A, undefined), null);
  });

  it("refuses an answer that is too old, and still removes it", () => {
    const store = storeWith(Promise.resolve(ok()), 1000);
    assert.equal(takeEarlyResponse(URL_A, store, 1000 + EARLY_MAX_AGE_MS + 1), null);
    assert.equal(URL_A in store, false);
  });

  it("accepts an answer exactly at the age limit", async () => {
    const store = storeWith(Promise.resolve(ok("edge")), 1000);
    assert.equal((await takeEarlyResponse(URL_A, store, 1000 + EARLY_MAX_AGE_MS))?.text, "edge");
  });

  it("resolves to null for anything but a success, so the page asks for itself", async () => {
    for (const status of [301, 400, 401, 403, 404, 429, 500, 503]) {
      const store = storeWith(Promise.resolve({ ...ok(), status }));
      assert.equal(await takeEarlyResponse(URL_A, store, 1100), null, String(status));
    }
  });

  it("resolves to null when the early request failed outright", async () => {
    const store = storeWith(Promise.reject(new TypeError("Failed to fetch")));
    assert.equal(await takeEarlyResponse(URL_A, store, 1100), null);
  });
});
