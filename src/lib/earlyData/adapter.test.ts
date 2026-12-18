import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { withEarlyResponses } from "./adapter.ts";
import type { EarlyResponse } from "./store.ts";

const config = (method: string, url = "/api/x"): InternalAxiosRequestConfig => ({ method, url, headers: {} }) as unknown as InternalAxiosRequestConfig;
const address = (c: InternalAxiosRequestConfig) => `https://api.example.test${c.url}`;
const early = (text: string, status = 200): EarlyResponse => ({ status, statusText: "OK", headers: { "content-type": "application/json" }, text });

function setup(take: (url: string) => Promise<EarlyResponse | null> | null) {
  const sent: string[] = [];
  const base: AxiosAdapter = async (c) => {
    sent.push(`${c.method} ${c.url}`);
    return { data: "from the network", status: 200, statusText: "OK", headers: {}, config: c } as AxiosResponse;
  };
  return { sent, adapter: withEarlyResponses(base, address, take) };
}

describe("withEarlyResponses", () => {
  it("answers a GET from the early response, as the response text, without sending anything", async () => {
    const { sent, adapter } = setup((url) => (url === "https://api.example.test/api/x" ? Promise.resolve(early('{"n":1}')) : null));
    const c = config("get");
    const answer = await adapter(c);
    assert.equal(answer.data, '{"n":1}');
    assert.equal(answer.status, 200);
    assert.equal(answer.config, c);
    assert.deepEqual(answer.headers, { "content-type": "application/json" });
    assert.deepEqual(sent, []);
  });

  it("matches the method whatever its case", async () => {
    const { sent, adapter } = setup(() => Promise.resolve(early("{}")));
    await adapter(config("GET"));
    assert.deepEqual(sent, []);
  });

  it("sends the request as usual when there is no early response", async () => {
    const { sent, adapter } = setup(() => null);
    assert.equal((await adapter(config("get"))).data, "from the network");
    assert.deepEqual(sent, ["get /api/x"]);
  });

  it("sends the request as usual when the early request did not succeed", async () => {
    const { sent, adapter } = setup(() => Promise.resolve(null));
    assert.equal((await adapter(config("get"))).data, "from the network");
    assert.deepEqual(sent, ["get /api/x"]);
  });

  it("never uses an early response for a write", async () => {
    let asked = false;
    const { sent, adapter } = setup(() => {
      asked = true;
      return Promise.resolve(early("{}"));
    });
    for (const method of ["post", "put", "patch", "delete"]) await adapter(config(method));
    assert.equal(asked, false);
    assert.equal(sent.length, 4);
  });
});
