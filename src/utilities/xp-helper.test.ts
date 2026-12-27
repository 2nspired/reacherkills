import { describe, expect, it } from "vitest";

import deathsData from "~/data/deaths-flat-data.json";
import { getLevel, getTotalXP, getXPStats } from "~/utilities/xp-helper";

const headshotKill = {
  ...deathsData.find((death) => death.killer === "Jack Reacher")!,
  method: "shot",
  methodLocation: ["chest", "head"],
  envMods: [] as string[],
  style: null,
};

const envXP = (overrides: Partial<typeof headshotKill>) =>
  getTotalXP({ deathData: [{ ...headshotKill, ...overrides }] }).envXP;

describe("headshot bonus", () => {
  it("goes to a kill shot in the head", () => {
    expect(envXP({})).toBe(100);
  });

  it("needs both a shot and the head", () => {
    expect(envXP({ methodLocation: ["chest"] })).toBe(0);
    expect(envXP({ method: "blunt force" })).toBe(0);
  });

  it("adds to the mods already listed", () => {
    expect(envXP({ envMods: ["night"] })).toBe(120);
  });

  it("isn't given twice when the row already lists it", () => {
    expect(envXP({ envMods: ["headshot"] })).toBe(100);
  });
});

describe("Reacher's XP", () => {
  it("includes 5 headshots in the breakdown", () => {
    const stats = getXPStats({});

    expect(stats.env).toContainEqual({
      tag: "headshot",
      count: 5,
      singleXP: 100,
      totalXP: 500,
    });
    expect(stats.envXP).toBe(520);
    expect(stats.totalXP).toBe(3615);
  });

  it("is the same in the total and the breakdown", () => {
    const { totalXP, coreXP, envXP, comboXP, styleXP } = getXPStats({});

    expect(getTotalXP({ deathData: deathsData })).toEqual({
      totalXP,
      coreXP,
      envXP,
      comboXP,
      styleXP,
    });
  });
});

describe("getLevel", () => {
  it.each([
    [0, 1],
    [399, 1],
    [400, 1],
    [799, 1],
    [800, 2],
    [3599, 8],
    [3600, 9],
  ])("%i XP is level %i", (totalXP, level) => {
    expect(getLevel(totalXP)).toBe(level);
  });

  it("puts Reacher at level 9", () => {
    expect(getLevel(getXPStats({}).totalXP)).toBe(9);
  });
});
