const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateBingeTime } = require("../lib/calculator");

test("typical case: weekend", () => {
  const result = calculateBingeTime({
    episodes: 8,
    episodeLength: 50,
    hoursPerDay: 4,
    startDate: "2026-12-10",
  });

  assert.equal(result.totalMinute, 400);
  assert.equal(result.totalTime, "6:40");
  assert.equal(result.daysNeeded, 2);
  assert.equal(result.finishDate, "2026-12-11");
  assert.equal(result.category, "weekend");
});

test("typical case: long run", () => {
  const result = calculateBingeTime({
    episodes: 62,
    episodeLength: 47,
    hoursPerDay: 3,
    startDate: "2026-12-10",
  });

  assert.equal(result.totalMinute, 2914);
  assert.equal(result.totalTime, "48:34");
  assert.equal(result.daysNeeded, 17);
  assert.equal(result.finishDate, "2026-12-26");
  assert.equal(result.category, "long run");
});

test("exactly 2 days is weekend", () => {
  const result = calculateBingeTime({
    episodes: 8,
    episodeLength: 60,
    hoursPerDay: 4,
    startDate: "2026-12-10",
  });

  assert.equal(result.daysNeeded, 2);
  assert.equal(result.category, "weekend");
});

test("3 days is week", () => {
  const result = calculateBingeTime({
    episodes: 9,
    episodeLength: 60,
    hoursPerDay: 4,
    startDate: "2026-12-10",
  });
  assert.equal(result.daysNeeded, 3);
  assert.equal(result.category, "week");
});

test("exactly 7 days is week", () => {
  const result = calculateBingeTime({
    episodes: 14,
    episodeLength: 60,
    hoursPerDay: 2,
    startDate: "2026-12-10",
  });
  assert.equal(result.daysNeeded, 7);
  assert.equal(result.category, "week");
});

test("8 days is long run", () => {
  const result = calculateBingeTime({
    episodes: 15,
    episodeLength: 60,
    hoursPerDay: 2,
    startDate: "2026-12-10",
  });
  assert.equal(result.daysNeeded, 8);
  assert.equal(result.category, "long run");
});

test("finish date moves to next year", () => {
  const result = calculateBingeTime({
    episodes: 3,
    episodeLength: 60,
    hoursPerDay: 1,
    startDate: "2026-12-30",
  });

  assert.equal(result.daysNeeded, 3);
  assert.equal(result.finishDate, "2027-01-01");
});
