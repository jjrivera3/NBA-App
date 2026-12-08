# NBA App (Heat Check Hub)

React + Vite frontend (`src/`), deployed on Vercel from `main`, with a
RapidAPI proxy in `api/proxy.ts` (Vercel function) and a live-updates
WebSocket server in `server/` (hosted separately). See README.md.

## Workflow

Simple on purpose: changes are tested locally (`npm run dev`), then pushed
straight to `main`, which deploys to production on Vercel. No pull requests,
no staging. Low traffic, so a broken deploy is acceptable; roll back from
Vercel → Deployments → previous deploy → Promote to Production.

Before a change is pushed, run:
- `npm run build` (typecheck + build) from the repo root
- `npx eslint <changed files>` — don't add new lint errors (old ones exist)
- `npm run build` in `server/` if anything there changed

## Commits

Commits are authored by the owner. Do not add Claude attribution
(`Co-Authored-By`, session links) to commit messages or PR descriptions.

## Secrets

API keys are server-only (`RAPIDAPI_KEY`, `NBA2K_API_KEY`). Never give them a `VITE_`
prefix or put it in `src/` — `VITE_` variables are bundled into the browser.
