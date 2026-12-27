import { describe, expect, it } from "vitest";

import { getReacherStats, getSeason } from "~/utilities/reacher-data-helper";

describe("getSeason", () => {
  it("counts only that season's deaths", () => {
    expect(getSeason(1)?.totalDeaths).toBe(64);
    expect(getSeason(2)?.totalDeaths).toBe(0);
    expect(getSeason(3)?.totalDeaths).toBe(0);
  });
});

describe("getReacherStats", () => {
  it("counts only Reacher's own confirmed kills", () => {
    const stats = getReacherStats();

    expect(stats.totalRK).toBe(21);
    expect(stats.totalKills).toBe(56);
    expect(stats.totalDeaths).toBe(64);
  });
});
