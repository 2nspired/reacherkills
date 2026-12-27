import { describe, expect, it } from "vitest";

import {
  getLoggingNote,
  getReacherKills,
  getReacherStats,
  getSeason,
} from "~/utilities/reacher-data-helper";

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

  it("reports per-episode figures for logged episodes only", () => {
    const stats = getReacherStats();

    expect(stats.totalEpisodes).toBe(24);
    expect(stats.loggedEpisodes).toBe(8);
    expect(stats.totalRKPerEpisode).toHaveLength(8);
    expect(stats.totalRKPerEpisode.filter((ep) => ep.kills > 0)).toHaveLength(
      5,
    );
  });
});

describe("getReacherKills", () => {
  it("charts logged episodes, including those without a Reacher kill", () => {
    expect(getReacherKills().map(({ key, kills }) => [key, kills])).toEqual([
      ["1-1", 0],
      ["1-2", 0],
      ["1-3", 2],
      ["1-4", 4],
      ["1-5", 0],
      ["1-6", 1],
      ["1-7", 4],
      ["1-8", 10],
    ]);
  });
});

describe("getLoggingNote", () => {
  // Two episodes per season: "all", "some" or "none" of them logged.
  const seasons = (...logged: ("all" | "some" | "none")[]) =>
    logged.flatMap((amount, index) => [
      { season: index + 1, killsLogged: amount !== "none" },
      { season: index + 1, killsLogged: amount === "all" },
    ]);

  it("describes today's data", () => {
    expect(getLoggingNote()).toBe(
      "Season 1 only. Seasons 2 and 3 aren't logged yet.",
    );
  });

  it("is null once everything is logged", () => {
    expect(getLoggingNote(seasons("all", "all", "all"))).toBeNull();
  });

  it("handles several logged seasons and a single unlogged one", () => {
    expect(getLoggingNote(seasons("all", "all", "none"))).toBe(
      "Seasons 1 and 2 only. Season 3 isn't logged yet.",
    );
  });

  it("lists three or more seasons", () => {
    expect(getLoggingNote(seasons("all", "none", "none", "none"))).toBe(
      "Season 1 only. Seasons 2, 3, and 4 aren't logged yet.",
    );
  });

  it("doesn't claim a partly logged season is complete", () => {
    expect(getLoggingNote(seasons("all", "some", "none"))).toBe(
      "Season 1 and part of Season 2 only. Season 3 isn't logged yet.",
    );
    expect(getLoggingNote(seasons("some", "none", "none"))).toBe(
      "Part of Season 1 only. Seasons 2 and 3 aren't logged yet.",
    );
    expect(getLoggingNote(seasons("all", "all", "some"))).toBe(
      "Seasons 1 and 2 and part of Season 3 only.",
    );
    expect(getLoggingNote(seasons("some", "some"))).toBe(
      "Parts of Seasons 1 and 2 only.",
    );
  });

  it("handles nothing being logged", () => {
    expect(getLoggingNote(seasons("none", "none"))).toBe(
      "No kills logged yet.",
    );
  });
});
