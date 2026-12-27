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
  // Season 1 is complete, so these figures don't change as kills are added.
  const seasonOne = deathsData.filter((death) => death.season === 1);

  it("includes 5 headshots in Season 1", () => {
    // 5 headshots at 100 XP, plus one night kill at 20 XP
    expect(getTotalXP({ deathData: seasonOne })).toMatchObject({
      envXP: 520,
      totalXP: 3615,
    });
  });

  it("is the same in the total and the breakdown", () => {
    const { env, totalXP, coreXP, envXP, comboXP, styleXP } = getXPStats({});

    expect(getTotalXP({ deathData: deathsData })).toEqual({
      totalXP,
      coreXP,
      envXP,
      comboXP,
      styleXP,
    });
    expect(env.reduce((sum, mod) => sum + mod.totalXP, 0)).toBe(envXP);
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
});
