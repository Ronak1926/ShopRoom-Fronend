import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { groupByDay } from "./groupByDay.ts";

const at = (day: number, hour: number) => ({ sentAt: new Date(2026, 10, day, hour).toISOString() });
const NOW = new Date(2026, 10, 27, 15);

describe("groupByDay", () => {
  it("puts each update in today, yesterday, this week or earlier, keeping the order", () => {
    const items = [at(27, 14), at(27, 1), at(26, 23), at(24, 9), at(21, 9), at(5, 9)]; // the 21st is 6 days back: still this week
    const groups = groupByDay(items, NOW);
    assert.deepEqual(groups.map((g) => [g.label, g.items.length]), [["Today", 2], ["Yesterday", 1], ["This week", 2], ["Earlier", 1]]);
    assert.equal(groups[0].items[0], items[0]);
  });

  it("treats the calendar day, not the last 24 hours, as the boundary", () => {
    const justAfterMidnight = new Date(2026, 10, 27, 0, 5);
    const lateYesterday = at(26, 23);
    const groups = groupByDay([lateYesterday], justAfterMidnight);
    assert.equal(groups[0].label, "Yesterday");
  });

  it("leaves out empty groups and copes with nothing", () => {
    assert.deepEqual(groupByDay([], NOW), []);
    assert.deepEqual(groupByDay([at(27, 9)], NOW).map((g) => g.label), ["Today"]);
  });

  it("does not put a time slightly in the future in the past", () => {
    const groups = groupByDay([{ sentAt: new Date(2026, 10, 27, 16).toISOString() }], NOW);
    assert.equal(groups[0].label, "Today");
  });
});
