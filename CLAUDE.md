# NBA App (Heat Check Hub)

React + Vite frontend (`src/`), deployed on Vercel from `main`, with a
RapidAPI proxy in `api/proxy.ts` (Vercel function) and a backend in `server/`
(NestJS + Prisma/Postgres + Clerk auth + live-updates WebSocket, hosted on
Railway). See README.md.

## Workflow

Simple on purpose: changes are tested locally (`npm run dev`), then pushed
straight to `main`, which deploys to production on Vercel. No pull requests,
no staging. Low traffic, so a broken deploy is acceptable; roll back from
Vercel → Deployments → previous deploy → Promote to Production.

Before a change is pushed, run:
- `npm run build` (typecheck + build) from the repo root
- `npx eslint <changed files>` — don't add new lint errors (old ones exist)
- `npm run build` in `server/` if anything there changed, and `npm test` there
  (set `TEST_DATABASE_URL` to a `*_test` database to run the API tests too)
- Schema changes: edit `server/prisma/schema.prisma`, run `npm run db:migrate`
  in `server/`, and commit the new migration folder

## UI: moving from Chakra UI to Tailwind + shadcn/ui

The site is being moved off Chakra UI one page at a time, for speed (Chakra,
Emotion and Framer Motion only leave the bundle once nothing uses them).

- New and rewritten UI uses Tailwind classes. Don't add new Chakra code.
- Theme colors, fonts and breakpoints are in `src/index.css` (`@theme`):
  `bg-page`, `bg-card`, `border-line`, `text-orange` etc. Breakpoints match the
  old Chakra ones (sm 480, md 860, lg 1200, xl 1400).
- Shared pieces are in `src/components/ui/`: shadcn components (popover, sheet,
  tooltip), `TabBar`/`TabPanel` (the orange-underline tabs; not Radix Tabs, which
  shows the keyboard focus ring on mouse clicks), `Skeleton` (`light`, or `colors` for any
  other background), `Img` (with
  fallback), `Select` (native select with chevron), `SearchIcon`, and `panel` (card classes). `cn()` is in
  `src/lib/utils.ts`; import with `@/...`. ui.shadcn.com may be blocked from
  cloud sessions; shadcn components are plain files and can be written by hand.
- Tailwind's reset (preflight) is off and utilities are unlayered while Chakra is
  still loaded (see the comment in `src/index.css`); switch to
  `@import "tailwindcss";` when Chakra is removed.
- Done: navbar, footer, layout, search, team menu, home page, player page
  (`RatingRadar` too, which the compare pages share), Scores page, box score
  page (`Compare/MirrorRow` too), team pages (roster, schedule, team stats,
  depth chart; `StatStrip` too), standings, about, privacy policy, error page,
  compare pages (players and teams), 2K rankings. Left: removing Chakra.
- Matching Chakra exactly: `<Heading>` is line-height 1.33, and 1.2 from md up;
  `<Text>` and plain buttons inherit 1.5; `variant="link"` buttons are
  `leading-[normal]`; `noOfLines={1}` is `line-clamp-1 text-ellipsis`;
  `whiteAlpha.300` is `white/16` (Chakra's alphas aren't the numbers).
- Each migrated page should look the same as before: compare screenshots at
  phone, tablet and desktop widths.

## Commits

Commits are authored by the owner. Do not add Claude attribution
(`Co-Authored-By`, session links) to commit messages or PR descriptions.

## Secrets

API keys are server-only (`RAPIDAPI_KEY`, `NBA2K_API_KEY`). Never give them a `VITE_`
prefix or put it in `src/` — `VITE_` variables are bundled into the browser.
