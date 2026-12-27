import { describe, expect, it } from "vitest";

import { getReacherStats } from "~/utilities/reacher-data-helper";

describe("getReacherStats", () => {
  it("counts only Reacher's own confirmed kills", () => {
    const stats = getReacherStats();

    expect(stats.totalRK).toBe(21);
    expect(stats.totalKills).toBe(56);
    expect(stats.totalDeaths).toBe(64);
  });
});
