# reacherkills

Fan site that logs every on-screen kill in the Prime Video series _Reacher_. One static page, no database: everything is computed from JSON files in `src/data`. Live at reacherkills.com, deployed by Vercel from `main`.

## Commands

| Task                                 | Command                          |
| ------------------------------------ | -------------------------------- |
| First-time setup                     | `npm ci && cp .env.example .env` |
| Dev server                           | `npm run dev`                    |
| Verify a change (lint, types, tests) | `npm run check`                  |
| Check kill data only                 | `npm test`                       |
| Production build                     | `npm run build`                  |

- The app won't start or build without `.env`. The placeholders in `.env.example` are enough for local work.
- `npm run check` must pass before every commit. Run `npm run build` too when you change dependencies, config or routes.
- Don't run `npm run build` and `npm run check` at the same time. Both write to `.next/types`.

## Layout

| Path                                   | What's there                                                         |
| -------------------------------------- | -------------------------------------------------------------------- |
| `src/data/*-flat-data.json`            | Source of truth for seasons, episodes and deaths                     |
| `src/data/schema.ts`                   | Allowed fields and values for that data                              |
| `src/data/xp-config.json`              | XP values for methods, modifiers, combos and styles                  |
| `src/utilities/reacher-data-helper.ts` | All stats. Components call these instead of reading JSON             |
| `src/utilities/xp-helper.ts`           | XP scoring                                                           |
| `src/app/(main)/page.tsx`              | The live page                                                        |
| `src/app/(main)/_components/`          | Page sections; charts are in `stats/`                                |
| `src/app/experiments/`                 | Scratch page. It's publicly reachable, so nothing private goes here  |
| `src/components/ui/`                   | shadcn components. `chart.tsx` is kept as generated and isn't linted |

## Logging kills

Each death is one object in `src/data/deaths-flat-data.json`. `src/data/schema.ts` defines the allowed fields and values, and `npm test` checks every row and names the one that's wrong.

- **Only log what a source or a viewing confirms.** Use `null` or `"unknown"` for anything you can't confirm. Never guess a timecode, method or killer.
- Credit Reacher with exactly `"killer": "Jack Reacher"`. Shared kills don't count towards his total.
- `isKilled: false` is for deaths that happened before the show or weren't killings. They don't count as kills.
- `timecode` is `MM:SS` or `H:MM:SS` from the start of the Prime Video episode.
- A gunshot to the head is `"method": "shot"` with `"head"` in `methodLocation`. The headshot bonus is worked out from that, so there is no `headshot` method.
- For a new method, weapon or location, add it to `schema.ts`. If Reacher uses the method, give it an XP value in `xp-config.json` too.
- When every kill in an episode is in, set `"killsLogged": true` on that episode in `episodes-flat-data.json`. Until then the site says the season isn't logged yet, rather than showing zero kills.
- `killsVerified` means someone watched the episode, confirmed its kills and filled in timecodes. Only set it to `true` when the person doing that says so. While it's `false`, the site says those kills come from fan wikis.
- Season 1 was logged by watching. Seasons 2 to 4 were drafted from two fan wikis, which agree on who killed whom far more often than on where someone was hit. Record a hit location from a wiki only when both give it.

## Conventions

- Tailwind 4 is configured in `src/styles/globals.css` with `@theme`. Add tokens there, not in `tailwind.config.ts`.
- Fonts: `font-bebas` for headings, `font-sometype` for numbers and body copy.
- Import from `~/`, which maps to `src/`.
- Components are Server Components unless they need state, effects or Recharts.
- TypeScript stays below 6.1, the newest version `eslint-config-next` supports.
- PostHog and Vercel Analytics scripts only work when deployed. Locally, `Unexpected token '<'` in the console comes from the Vercel script and is expected.

## Checking your work in a running app

With `npm run dev` running, the `next-devtools` MCP server (configured in `.mcp.json`) reports compile issues, runtime errors, logs and routes. Browser warnings and errors also print in the dev server's terminal. If a dev server is already running, use it instead of starting another.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
