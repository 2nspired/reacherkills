import { describe, expect, it } from "vitest";
import { type z } from "zod";

import deathsData from "~/data/deaths-flat-data.json";
import episodesData from "~/data/episodes-flat-data.json";
import { deathSchema, episodeSchema, seasonSchema } from "~/data/schema";
import seasonsData from "~/data/seasons-flat-data.json";
import xpConfig from "~/data/xp-config.json";

// Each check collects every bad row, so one run lists everything to fix.
const expectNoProblems = (problems: string[]) => {
  if (problems.length > 0) expect.fail(`\n${problems.join("\n")}`);
};

const deathLabel = (index: number) => {
  const death = deathsData[index]!;
  return `deaths[${index}] S${death.season}E${death.episode} "${death.name}"`;
};

const episodeLabel = (index: number) => {
  const episode = episodesData[index]!;
  return `episodes[${index}] S${episode.season}E${episode.episode} "${episode.episodeName}"`;
};

const seasonLabel = (index: number) =>
  `seasons[${index}] S${seasonsData[index]!.season}`;

const schemaProblems = (
  schema: z.ZodTypeAny,
  rows: unknown[],
  label: (index: number) => string,
) =>
  rows.flatMap((row, index) => {
    const result = schema.safeParse(row);
    if (result.success) return [];

    return result.error.issues.map((issue) => {
      const received = issue.path.reduce<unknown>(
        (value, key) => (value as Record<PropertyKey, unknown>)?.[key],
        row,
      );
      const field = issue.path.join(".");
      return field
        ? `${label(index)}: ${field} is ${JSON.stringify(received)}. ${issue.message}`
        : `${label(index)}: ${issue.message}`;
    });
  });

const findEpisode = (season: number, episode: number) =>
  episodesData.find((row) => row.season === season && row.episode === episode);

const toSeconds = (timecode: string) =>
  timecode.split(":").reduce((total, part) => total * 60 + Number(part), 0);

describe("rows match their schema", () => {
  it("deaths", () => {
    expectNoProblems(schemaProblems(deathSchema, deathsData, deathLabel));
  });

  it("episodes", () => {
    expectNoProblems(schemaProblems(episodeSchema, episodesData, episodeLabel));
  });

  it("seasons", () => {
    expectNoProblems(schemaProblems(seasonSchema, seasonsData, seasonLabel));
  });
});

describe("rows refer to each other correctly", () => {
  it("every death is in a known episode", () => {
    expectNoProblems(
      deathsData.flatMap((death, index) =>
        findEpisode(death.season, death.episode)
          ? []
          : [
              `${deathLabel(index)}: there is no S${death.season}E${death.episode} in episodes-flat-data.json`,
            ],
      ),
    );
  });

  it("every episode is in a known season", () => {
    expectNoProblems(
      episodesData.flatMap((episode, index) =>
        seasonsData.some((season) => season.season === episode.season)
          ? []
          : [
              `${episodeLabel(index)}: there is no season ${episode.season} in seasons-flat-data.json`,
            ],
      ),
    );
  });

  it("every season's episodeCount matches its episode rows", () => {
    expectNoProblems(
      seasonsData.flatMap((season, index) => {
        const rows = episodesData.filter(
          (episode) => episode.season === season.season,
        ).length;
        return rows === season.episodeCount
          ? []
          : [
              `${seasonLabel(index)}: episodeCount is ${season.episodeCount}, but episodes-flat-data.json has ${rows} rows`,
            ];
      }),
    );
  });
});

describe("kills are plausible", () => {
  it("every timecode is within its episode", () => {
    expectNoProblems(
      deathsData.flatMap((death, index) => {
        const episode = findEpisode(death.season, death.episode);
        // Unknown episodes and malformed timecodes are reported above.
        if (!episode || !death.timecode) return [];
        return toSeconds(death.timecode) > episode.episodeLength * 60
          ? [
              `${deathLabel(index)}: timecode ${death.timecode} is past the end of the ${episode.episodeLength}-minute episode`,
            ]
          : [];
      }),
    );
  });

  it("every kill by Jack Reacher has a method that earns XP", () => {
    const scored = new Set(xpConfig.coreMethods.map((entry) => entry.method));
    expectNoProblems(
      deathsData.flatMap((death, index) =>
        death.isKilled &&
        death.killer === "Jack Reacher" &&
        !scored.has(death.method)
          ? [
              `${deathLabel(index)}: method "${death.method}" has no XP value in xp-config.json coreMethods`,
            ]
          : [],
      ),
    );
  });

  it("episodes can't be verified before they're logged", () => {
    expectNoProblems(
      episodesData.flatMap((episode, index) =>
        episode.killsVerified && !episode.killsLogged
          ? [`${episodeLabel(index)}: killsVerified is true, killsLogged false`]
          : [],
      ),
    );
  });

  it("episodes that aren't logged yet have no deaths", () => {
    expectNoProblems(
      deathsData.flatMap((death, index) =>
        findEpisode(death.season, death.episode)?.killsLogged === false
          ? [
              `${deathLabel(index)}: S${death.season}E${death.episode} has killsLogged: false in episodes-flat-data.json`,
            ]
          : [],
      ),
    );
  });
});
