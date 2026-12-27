import { existsSync } from "node:fs";

import { describe, expect, it } from "vitest";

import episodesData from "~/data/episodes-flat-data.json";
import {
  getLoggingNote,
  getLongestKillStreak,
  getReacherKills,
  getReacherStats,
  getReacherWeapons,
  getSeason,
  getSourceNote,
} from "~/utilities/reacher-data-helper";

// Season 1 is complete, so its figures are pinned. Figures that change as
// seasons are logged are compared with the data instead.

describe("getSeason", () => {
  it("counts only that season's deaths", () => {
    expect(getSeason(1)).toMatchObject({
      totalDeaths: 64,
      totalKills: 56,
      totalReacherKills: 21,
    });
  });
});

describe("getReacherStats", () => {
  const logged = episodesData.filter((episode) => episode.killsLogged);

  it("reports per-episode figures for logged episodes only", () => {
    const stats = getReacherStats();

    expect(stats.totalEpisodes).toBe(episodesData.length);
    expect(stats.loggedEpisodes).toBe(logged.length);
    expect(
      stats.totalRKPerEpisode.map(({ season, episode }) => [season, episode]),
    ).toEqual(logged.map(({ season, episode }) => [season, episode]));
  });

  it("adds up to Reacher's total", () => {
    const stats = getReacherStats();
    const sum = stats.totalRKPerEpisode.reduce((n, ep) => n + ep.kills, 0);

    expect(sum).toBe(stats.totalRK);
  });
});

describe("getReacherKills", () => {
  it("charts logged episodes, including those without a Reacher kill", () => {
    const seasonOne = getReacherKills().filter((ep) => ep.season === 1);

    expect(seasonOne.map(({ key, kills }) => [key, kills])).toEqual([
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

describe("getLongestKillStreak", () => {
  it("counts consecutive episodes with kills", () => {
    expect(getLongestKillStreak([0, 0, 2, 4, 0, 1, 4, 10])).toBe(3);
    expect(getLongestKillStreak([])).toBe(0);
  });

  it("doesn't carry a streak across episodes that aren't logged", () => {
    expect(getLongestKillStreak([1, 4, 10, null, null, 3, 2])).toBe(3);
  });
});

describe("getLoggingNote", () => {
  // Two episodes per season: "all", "some" or "none" of them logged.
  const seasons = (...logged: ("all" | "some" | "none")[]) =>
    logged.flatMap((amount, index) => [
      { season: index + 1, killsLogged: amount !== "none" },
      { season: index + 1, killsLogged: amount === "all" },
    ]);

  it("handles one logged season and several unlogged ones", () => {
    expect(getLoggingNote(seasons("all", "none", "none"))).toBe(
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

describe("getSourceNote", () => {
  const episode = (
    season: number,
    killsLogged: boolean,
    killsVerified: boolean,
  ) => ({ season, killsLogged, killsVerified });

  it("names seasons with kills nobody has checked by watching", () => {
    expect(
      getSourceNote([
        episode(1, true, true),
        episode(2, true, false),
        episode(3, true, true),
        episode(3, true, false),
      ]),
    ).toBe(
      "Seasons 2 and 3 logged from fan wikis. Not yet checked against the show.",
    );
  });

  it("ignores unlogged episodes and is null once everything is checked", () => {
    expect(
      getSourceNote([episode(1, true, true), episode(2, false, false)]),
    ).toBeNull();
  });
});

describe("weapon rankings", () => {
  it("leave out kills with an unknown weapon", () => {
    const names = [...getReacherWeapons(), ...getReacherStats().weapons].map(
      ({ weapon }) => weapon,
    );
    expect(names).not.toContain("unknown");
  });

  it("have an icon for the two weapons shown in the loadout", () => {
    getReacherStats()
      .weapons.slice(0, 2)
      .forEach(({ weapon }) => {
        expect(existsSync(`public/icons/${weapon}.png`), weapon).toBe(true);
      });
  });
});
