import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { shareInFlight } from "./sharedRequest.ts";

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe("shareInFlight", () => {
  it("sends one request for callers that overlap, and gives all of them the answer", async () => {
    const gate = deferred<string>();
    let sent = 0;
    const load = () => {
      sent += 1;
      return gate.promise;
    };

    const all = Promise.all([shareInFlight("feed", load), shareInFlight("feed", load), shareInFlight("feed", load)]);
    gate.resolve("fresh");

    assert.deepEqual(await all, ["fresh", "fresh", "fresh"]);
    assert.equal(sent, 1);
  });

  it("asks again once the earlier request has finished, so a later call never gets old data", async () => {
    let sent = 0;
    const load = async () => {
      sent += 1;
      return sent;
    };

    assert.equal(await shareInFlight("rooms", load), 1);
    assert.equal(await shareInFlight("rooms", load), 2);
  });

  it("keeps different keys apart", async () => {
    const [a, b] = await Promise.all([shareInFlight("a", async () => "a"), shareInFlight("b", async () => "b")]);
    assert.deepEqual([a, b], ["a", "b"]);
  });

  it("hands a failure to every waiting caller and then allows a retry", async () => {
    const gate = deferred<string>();
    let sent = 0;
    const load = () => {
      sent += 1;
      return gate.promise;
    };

    const first = shareInFlight("billing", load);
    const second = shareInFlight("billing", load);
    gate.reject(new Error("offline"));

    await assert.rejects(first, /offline/);
    await assert.rejects(second, /offline/);
    assert.equal(sent, 1);

    assert.equal(await shareInFlight("billing", async () => "back"), "back");
  });
});
