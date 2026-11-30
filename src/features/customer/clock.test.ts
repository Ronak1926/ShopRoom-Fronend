import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatClock, localUtcOffsetMinutes, minutesToTime, timeToMinutes } from "./clock.ts";

describe("clock helpers", () => {
  it("converts minutes to HH:MM and back", () => {
    assert.equal(minutesToTime(0), "00:00");
    assert.equal(minutesToTime(22 * 60), "22:00");
    assert.equal(minutesToTime(7 * 60 + 5), "07:05");
    assert.equal(minutesToTime(1439), "23:59");
    for (const m of [0, 59, 60, 420, 1320, 1439]) assert.equal(timeToMinutes(minutesToTime(m)), m);
  });

  it("wraps values that fall outside a day", () => {
    assert.equal(minutesToTime(1440), "00:00");
    assert.equal(minutesToTime(-60), "23:00");
  });

  it("rejects anything that is not a time", () => {
    for (const bad of ["", "24:00", "12:60", "7pm", "12", "ab:cd", "1:5"]) assert.equal(timeToMinutes(bad), null, bad);
    assert.equal(timeToMinutes("7:05"), 425);
  });

  it("writes a 12 hour clock", () => {
    assert.equal(formatClock(0), "12:00 am");
    assert.equal(formatClock(7 * 60 + 5), "7:05 am");
    assert.equal(formatClock(12 * 60), "12:00 pm");
    assert.equal(formatClock(22 * 60 + 30), "10:30 pm");
  });

  it("reports the offset east of UTC as positive, with no negative zero", () => {
    const india = { getTimezoneOffset: () => -330 } as Date;
    const utc = { getTimezoneOffset: () => 0 } as Date;
    const newYork = { getTimezoneOffset: () => 300 } as Date;
    assert.equal(localUtcOffsetMinutes(india), 330);
    assert.equal(Object.is(localUtcOffsetMinutes(utc), 0), true);
    assert.equal(localUtcOffsetMinutes(newYork), -300);
  });
});
