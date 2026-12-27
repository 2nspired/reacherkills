import { describe, expect, it } from "vitest";

import { deathSchema, episodeSchema, seasonSchema } from "~/data/schema";

const death = {
  season: 1,
  episode: 3,
  name: "Ramirez",
  alias: null,
  sex: "male",
  isNight: null,
  killer: "Jack Reacher",
  affiliation: null,
  timecode: "43:41",
  method: "shot",
  methodCount: 1,
  methodLocation: ["back"],
  weapon: "gun",
  noise: "loud",
  envMods: ["night"],
  isKilled: true,
  witnessKill: true,
  notes: null,
  style: "one-shot",
};

const accepts = (overrides: Record<string, unknown>) =>
  deathSchema.safeParse({ ...death, ...overrides }).success;

describe("deathSchema", () => {
  it("accepts a valid row", () => {
    expect(accepts({})).toBe(true);
  });

  it.each([
    ["sex", "mail"],
    ["method", "shott"],
    ["methodLocation", ["hed"]],
    ["weapon", "gunn"],
    ["noise", "lowd"],
    ["envMods", ["nite"]],
    ["style", "one-shott"],
  ])("rejects an unknown %s", (field, value) => {
    expect(accepts({ [field]: value })).toBe(false);
  });

  it("rejects headshot as a method, because it is a shot to the head", () => {
    expect(accepts({ method: "headshot" })).toBe(false);
    expect(accepts({ method: "shot", methodLocation: ["head"] })).toBe(true);
  });

  it("takes env mods and styles from xp-config, not just those used so far", () => {
    expect(accepts({ envMods: ["toothbrush", "headshot"] })).toBe(true);
    expect(accepts({ style: "walkaway" })).toBe(true);
    expect(accepts({ style: null })).toBe(true);
  });

  it("accepts a count or the word unknown as methodCount", () => {
    expect(accepts({ methodCount: "unknown" })).toBe(true);
    expect(accepts({ methodCount: "two" })).toBe(false);
    expect(accepts({ methodCount: 0 })).toBe(false);
  });

  it("rejects misspelled and missing fields", () => {
    expect(accepts({ wepon: "gun" })).toBe(false);
    expect(accepts({ killer: undefined })).toBe(false);
  });

  it.each([null, "0:10", "07:13", "59:59", "1:02:03"])(
    "accepts timecode %s",
    (timecode) => {
      expect(accepts({ timecode })).toBe(true);
    },
  );

  it.each(["", "710", "7:1", "12:60", "1:60:00", "1:2:03", "00:00:0", "7:10 "])(
    "rejects timecode '%s'",
    (timecode) => {
      expect(accepts({ timecode })).toBe(false);
    },
  );
});

describe("episodeSchema and seasonSchema", () => {
  const episode = {
    season: 2,
    episode: 1,
    episodeName: "ATM",
    primeSummary: "Summary",
    summary: "Longer summary",
    releaseDate: "2023-12-14",
    episodeLength: 56,
    killsLogged: false,
    killsVerified: false,
    epsiodeLink: "https://www.amazon.com/",
  };

  it("requires killsLogged on every episode", () => {
    expect(episodeSchema.safeParse(episode).success).toBe(true);
    expect(
      episodeSchema.safeParse({ ...episode, killsLogged: undefined }).success,
    ).toBe(false);
  });

  it("rejects unknown season fields", () => {
    const season = {
      season: 1,
      primeSummary: "Summary",
      shortSummary: "Short",
      releaseDate: "2022-02-03",
      episodeCount: 8,
      episodeLink: "https://www.amazon.com/",
    };
    expect(seasonSchema.safeParse(season).success).toBe(true);
    expect(seasonSchema.safeParse({ ...season, extra: 1 }).success).toBe(false);
  });
});
