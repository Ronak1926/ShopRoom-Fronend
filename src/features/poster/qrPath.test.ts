import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { qrPathData } from "./qrPath.ts";

describe("qrPathData", () => {
  it("draws each run of dark modules as one rectangle", () => {
    const modules = [
      [true, true, false, true],
      [false, false, false, false],
      [true, false, true, true],
    ];
    assert.equal(qrPathData(modules), "M0 0h2v1h-2zM3 0h1v1h-1zM0 2h1v1h-1zM2 2h2v1h-2z");
  });

  it("draws nothing for an empty or all-light matrix", () => {
    assert.equal(qrPathData([]), "");
    assert.equal(qrPathData([[false, false], [false, false]]), "");
  });

  it("covers exactly the dark modules: rebuilding the grid from the path gives the same grid", () => {
    const modules = Array.from({ length: 12 }, (_, y) => Array.from({ length: 12 }, (_, x) => (x * 7 + y * 13 + x * y) % 3 === 0));
    const rebuilt = modules.map((row) => row.map(() => false));
    for (const [, x, y, w] of qrPathData(modules).matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g).map((m) => [m[0], Number(m[1]), Number(m[2]), Number(m[3])] as const)) {
      for (let i = 0; i < w; i += 1) rebuilt[y][x + i] = true;
    }
    assert.deepEqual(rebuilt, modules);
  });
});
