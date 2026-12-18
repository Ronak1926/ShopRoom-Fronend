import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { startHandoff, takeHandoff } from "./handoff.ts";

describe("handoff", () => {
  it("gives the started request to the first taker, once", async () => {
    let sent = 0;
    startHandoff("a", async () => ++sent, 1000);
    assert.equal(await takeHandoff<number>("a", 1100), 1);
    assert.equal(takeHandoff("a", 1100), null);
    assert.equal(sent, 1);
  });

  it("does not start a second request for a key that is already waiting", () => {
    let sent = 0;
    startHandoff("b", async () => ++sent, 1000);
    startHandoff("b", async () => ++sent, 1500);
    assert.equal(sent, 1);
    takeHandoff("b", 1600);
  });

  it("starts a new request once the waiting one has gone stale", async () => {
    let sent = 0;
    startHandoff("c", async () => ++sent, 1000);
    startHandoff("c", async () => ++sent, 20_000);
    assert.equal(sent, 2);
    assert.equal(await takeHandoff<number>("c", 20_100), 2);
  });

  it("refuses a request that is too old, and removes it", () => {
    startHandoff("d", async () => 1, 1000);
    assert.equal(takeHandoff("d", 1000 + 10_001), null);
    assert.equal(takeHandoff("d", 1000 + 10_001), null);
  });

  it("returns null for a key that was never started", () => {
    assert.equal(takeHandoff("never"), null);
  });

  it("keeps different keys apart", async () => {
    startHandoff("x", async () => "x", 1000);
    startHandoff("y", async () => "y", 1000);
    assert.equal(await takeHandoff<string>("y", 1100), "y");
    assert.equal(await takeHandoff<string>("x", 1100), "x");
  });

  it("does not leave an unhandled rejection when a started request fails and nobody takes it", async () => {
    let unhandled = false;
    const listener = () => { unhandled = true; };
    process.on("unhandledRejection", listener);
    startHandoff("e", () => Promise.reject(new Error("offline")), 1000);
    await new Promise((resolve) => setTimeout(resolve, 20));
    process.off("unhandledRejection", listener);
    assert.equal(unhandled, false);
    takeHandoff("e", 1100);
  });

  it("passes a failure to whoever takes it", async () => {
    startHandoff("f", () => Promise.reject(new Error("offline")), 1000);
    await assert.rejects(takeHandoff("f", 1100)!, /offline/);
  });
});
