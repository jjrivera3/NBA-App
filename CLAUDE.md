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

## UI: Tailwind + shadcn/ui

The site moved off Chakra UI (December 2026) for speed; Chakra, Emotion and
Framer Motion are gone. Don't bring them, or another CSS-in-JS library, back.

- UI is Tailwind classes. Theme colors, fonts and breakpoints are in
  `src/index.css` (`@theme`): `bg-page`, `bg-card`, `border-line`, `text-orange`
  etc. Breakpoints: sm 480, md 860, lg 1200, xl 1400.
- `src/index.css` also keeps the page-wide defaults the site had under Chakra
  (dark `color-scheme`, body text color, default border color `white/16`,
  placeholder color), on top of Tailwind's reset.
- Shared pieces are in `src/components/ui/`: shadcn components (popover, sheet,
  tooltip), `TabBar`/`TabPanel` (the orange-underline tabs; not Radix Tabs, which
  shows the keyboard focus ring on mouse clicks), `Skeleton` (`light`, or `colors`
  for any other background), `Img` (with fallback), `Select` (native select with
  chevron), `SearchIcon`, and `panel` (card classes). `cn()` is in
  `src/lib/utils.ts`; import with `@/...`. ui.shadcn.com may be blocked from
  cloud sessions; shadcn components are plain files and can be written by hand.
- `cn()` uses tailwind-merge, which drops a `leading-*` class when a later
  `text-[size]` class appears: put `leading-*` after the size.
- For a visual change that should keep a page's look, compare screenshots at
  phone, tablet and desktop widths.

## Commits

Commits are authored by the owner. Do not add Claude attribution
(`Co-Authored-By`, session links) to commit messages or PR descriptions.

## Secrets

API keys are server-only (`RAPIDAPI_KEY`, `NBA2K_API_KEY`). Never give them a `VITE_`
prefix or put it in `src/` — `VITE_` variables are bundled into the browser.
