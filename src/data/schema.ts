import { z } from "zod";

import xpConfig from "~/data/xp-config.json";

// --------------------------------------------------------------
// DATA SCHEMAS
// --------------------------------------------------------------
// The shape of every row in the *-flat-data.json files, checked by
// data.test.ts. To use a new method, weapon, etc., add it here first.

const tagsOf = (entries: { tag: string }[]) =>
  entries.map((entry) => entry.tag) as [string, ...string[]];

// MM:SS or H:MM:SS. Only the leading part may be a single digit.
const timecodePattern = /^(\d{1,2}|\d:[0-5]\d):[0-5]\d$/;

const releaseDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD");
const link = z.string().startsWith("https://");
const seasonNumber = z.number().int().positive();
const episodeNumber = z.number().int().positive();

export const deathSchema = z.strictObject({
  season: seasonNumber,
  episode: episodeNumber,
  name: z.string().min(1),
  alias: z.string().min(1).nullable(),
  sex: z.enum(["male", "female", "unknown"]),
  isNight: z.boolean().nullable(),
  killer: z.string().min(1),
  affiliation: z.string().min(1).nullable(),
  timecode: z
    .string()
    .regex(timecodePattern, "Expected MM:SS or H:MM:SS")
    .nullable(),
  // A gunshot to the head is "shot" with "head" in methodLocation. There is
  // no "headshot" method; the bonus for it is derived in xp-helper.ts.
  method: z.enum([
    "accident",
    "blunt force",
    "burned",
    "cancer",
    "crushed",
    "cut",
    "drown",
    "electrocuted",
    "exploded",
    "fell",
    "heart attack",
    "poisoned",
    "shot",
    "snapped",
    "stabbed",
    "strangled",
    "suffocated",
    "throat slit",
    "tortured",
    "unknown",
  ]),
  methodCount: z.union([z.number().int().positive(), z.literal("unknown")]),
  methodLocation: z.array(
    z.enum([
      "abdomen",
      "back",
      "body",
      "chest",
      "groin",
      "head",
      "leg",
      "neck",
      "throat",
    ]),
  ),
  weapon: z.enum([
    "boat",
    "bomb",
    "bone saw",
    "bookcase",
    "cane",
    "car",
    "cement",
    "crowbar",
    "door",
    "elevator",
    "fire",
    "fists",
    "foot",
    "gun",
    "helicopter",
    "hydraulics",
    "knife",
    "knife, gun",
    "memo spike",
    "missile",
    "nails",
    "none",
    "pipe",
    "propane tank",
    "railing",
    "syringe",
    "tie",
    "toilet lid",
    "train tracks",
    "trowel",
    "unknown",
    "winch cable",
  ]),
  noise: z.enum(["silent", "audible", "loud", "unknown"]),
  envMods: z.array(z.enum(tagsOf(xpConfig.envMods))),
  isKilled: z.boolean(),
  witnessKill: z.boolean(),
  notes: z.string().min(1).nullable(),
  style: z.enum(tagsOf(xpConfig.executionStyles)).nullable(),
});

export const episodeSchema = z.strictObject({
  season: seasonNumber,
  episode: episodeNumber,
  episodeName: z.string().min(1),
  primeSummary: z.string().min(1),
  summary: z.string().min(1),
  releaseDate,
  episodeLength: z.number().positive(),
  // Whether this episode's kills have been entered in deaths-flat-data.json.
  // Explicit because a logged episode can have no Reacher kills.
  killsLogged: z.boolean(),
  // Whether someone has watched the episode to confirm its kills and fill in
  // timecodes. False when they come from fan wikis.
  killsVerified: z.boolean(),
  epsiodeLink: link.nullable(),
});

export const seasonSchema = z.strictObject({
  season: seasonNumber,
  primeSummary: z.string().min(1),
  shortSummary: z.string().min(1),
  releaseDate,
  episodeCount: z.number().int().positive(),
  episodeLink: link.nullable(),
});

export type Death = z.infer<typeof deathSchema>;
export type Episode = z.infer<typeof episodeSchema>;
export type Season = z.infer<typeof seasonSchema>;
