# NBA Player Stats App

Welcome to **HEAT CHECK HUB**, your go-to source for the latest NBA player stats, 2K ratings, live game scores, schedules, standings, and player news. Dive deep into detailed statistics, compare real-life performance with 2K ratings, and stay updated with everything NBA. Stay in the game with us!

## Features

- 🏀 **Player Details**: Displays detailed information about individual NBA players, including their stats and team.
- 🏆 **Team Information**: Shows team details including the team logo, city, and name.
- 📊 **Player Stats**: Provides key stats for each player, including points per game (PPG), rebounds per game (RPG), assists per game (APG), field goal percentage (FG%), and more.
- 🏅 **Live Game Stats & Scores**: Displays live scores and real-time player stats from ongoing NBA games.
- 📅 **Current Season Scores & Standings**: Shows scores from the current NBA season, along with up-to-date team standings.
- 📰 **NBA News**: Stay informed with the latest news from the NBA, including game results, player updates, and other basketball-related stories.
- 🎮 **Compare with 2K Stats**: Compare player stats with their corresponding stats in the popular NBA 2K video game series.
- 🎨 **Modern UI**: Built with Tailwind CSS and shadcn/ui for a clean, responsive design.

## Technologies Used

- **React**: Frontend library for building the user interface.
- **Tailwind CSS + shadcn/ui**: Styling and UI components.
- **React Router**: For navigating between player and team pages.
- **Axios** (or Fetch): For fetching data from a public NBA API.
- **Zustand**: A state management library for managing global state in the app.
- **React Query**: A data fetching and caching library to manage API data and synchronize it with the UI.
- **React Charts**: Library used for rendering charts to visualize player stats and team data.
- **JavaScript/TypeScript**: Used for logic and data handling.

## APIs Used

The app utilizes the following APIs for fetching NBA data:

1. [**API-Basketball-NBA**](https://rapidapi.com/belchiorarkad-FqvHs2EDOtP/api/api-basketball-nba)  
   Provides comprehensive basketball data, including live scores, schedules, and team/player stats.

2. [**Tank01 Fantasy Stats**](https://rapidapi.com/tank01/api/tank01-fantasy-stats)  
   Offers player statistics, including advanced stats and fantasy performance.

3. [**Basketball-Head API**](https://rapidapi.com/kdb-sports-kdb-sports-default/api/basketball-head)  
   Delivers team and player-specific data, including game details and scoring summaries.

## Demo

You can view a live demo of the application [here](https://www.heatcheckhub.com)

## Screenshots

Homepage
![Homepage](./src/assets/Heat%20Check%20Hub%20Cover.png)

## Installation

To get started with the NBA Player Stats App locally, follow these steps:

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/nba-app.git
```

### 2. Install Dependencies

```bash
cd nba-app
npm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the project root (it is git-ignored):

```bash
RAPIDAPI_KEY=your_rapidapi_key_here
NBA2K_API_KEY=your_nba2kapi_key_here
```

- `RAPIDAPI_KEY`: game scores, box scores, stats ([RapidAPI](https://rapidapi.com))
- `NBA2K_API_KEY`: NBA 2K player ratings ([nba2kapi.com](https://www.nba2kapi.com), free). Served by `api/ratings.ts` (all ratings) and `api/player2k.ts` (one player's badges, rating history, archetype, wingspan).

Set the same variables in Vercel → Settings → Environment Variables for production.

Do **not** prefix them with `VITE_`: anything starting with `VITE_` is bundled into the browser JavaScript. The keys are only used server-side (the `api/` functions, which `npm run dev` also runs locally).

### 4. Start the Development Server

```bash
npm run dev
```

### 5. (Optional) Start the Backend Server

The server in `server/` serves accounts (`/api/...`) and live updates (`/live`). Without it the app still works: live scores fall back to polling. It needs a Postgres database.

```bash
cd server
npm install
cp .env.example .env   # set DATABASE_URL, and RAPIDAPI_KEY / Clerk keys as needed
npm run db:migrate     # create the tables
npm run start:dev      # listens on http://localhost:8787
```

The Vite dev server proxies `/live` to it automatically.

## Backend Server

`server/` is one NestJS app (TypeScript, ESM) with:

- **Postgres through Prisma.** The schema is `server/prisma/schema.prisma`; migrations are in `server/prisma/migrations/`. Change the schema, then run `npm run db:migrate` to create a migration. `npm run db:studio` opens a table browser. Production applies migrations on start (`prisma migrate deploy`).
- **Clerk sign-in.** Every route needs a Clerk session token (`Authorization: Bearer <token>`) unless it is marked `@Public()`. `GET /api/me` returns the signed-in user, creating their row on first visit.
- **Accounts.** `PATCH /api/me` saves the welcome screen (username, unique ignoring case; optional favorite team; "13 or older") and later profile edits.
- **Run It** (`server/src/runs/`). `POST /api/runs` starts a run, `POST /api/runs/:id/accept` answers one, `GET /api/runs` lists yours with your record, `GET /api/runs/:id` works with or without sign-in (the challenge link), and `DELETE /api/runs/:id` cancels one nobody answered. The server checks each five itself: overalls from the site's `/api/ratings` (`RATINGS_URL`), the cap, positions, and that every player's game hasn't started. Fives stay hidden until the first tip-off. Every 30 seconds `RunScorer` locks runs at tip-off (or expires unanswered ones), rebuilds each five's stat lines from the live box-score topics, and settles the winner when every game is final. The rules are in `server/src/runs/rules.ts`, mirrored for the pages in `src/runit/lineup.ts`.
- **Live updates** over a WebSocket at `/live`. Clients subscribe to topics such as `scoreboard:20261208` or `boxscore:<gameId>`. The server polls RapidAPI **once per topic**, however many people are watching, and pushes each change to every subscriber:
  - every 15s while a game is live, every 60s close to tip-off, every 10min otherwise
  - topics nobody is watching are not polled
- `GET /health` checks the database and shows connected clients, active topics and the upstream call count.

On the frontend, `src/services/live-socket.ts` keeps one shared socket, and `useLiveTopic` writes pushed data into the React Query cache, so components update without polling. If the socket drops, the hooks fall back to polling.

| Command (in `server/`) | What it does |
| --- | --- |
| `npm run start:dev` | Run with reload |
| `npm run build` | Generate the Prisma client and compile |
| `npm run typecheck` | Typecheck only |
| `npm test` | Unit tests; the API tests also run when `TEST_DATABASE_URL` points at a database whose name ends in `_test` (its data is wiped) |
| `npm run db:migrate` | Create and apply a migration after a schema change |

Environment variables (see `server/.env.example`): `DATABASE_URL`, `CLERK_SECRET_KEY` (and optionally `CLERK_JWT_KEY` to verify tokens without a network call), `RAPIDAPI_KEY`, `ALLOWED_ORIGINS`, `PORT`, `RATINGS_URL` (defaults to the live site's). Only `ALLOWED_ORIGINS` is required in production. Without `DATABASE_URL` and a Clerk key the server runs live updates only: `/health` reports `database: "not configured"` and account routes answer 503 until both are set.

**Deploying:** Vercel functions can't hold WebSockets or database connections well, so `server/` runs on Railway (one service plus a Railway Postgres database, in one project). It's configured in the Railway dashboard (Railway's config-as-code files are deprecated):

- Railway → New Project → GitHub Repository → this repo. In the service's **Settings**:
  - Source → **Root Directory** `/server`; turn on **Wait for CI**
  - Build → **Watch Paths** `/server/**` (only server changes redeploy it)
  - Deploy → **Healthcheck Path** `/health`; Restart Policy **On Failure**
  - Leave the build and start commands empty: Railway runs `npm run build` and `npm start` from `server/package.json` (`npm start` applies database migrations first)
- In the same project, add a **Postgres** database (New → Database → PostgreSQL).
- Variables on the server service: `DATABASE_URL=${{Postgres.DATABASE_URL}}`, `NODE_ENV=production`, `CLERK_SECRET_KEY` (Clerk dashboard → API keys), `RAPIDAPI_KEY`, and `ALLOWED_ORIGINS=https://www.heatcheckhub.com,https://heatcheckhub.com,https://nba-app-ivory.vercel.app`. Railway sets `PORT` itself.
- Settings → Networking → Generate Domain. Check it at `https://<domain>/health`.
- In Vercel, set `VITE_LIVE_URL=wss://<domain>/live` and redeploy. This URL is public; it's not a secret.
- Sign-in: in Vercel, set `VITE_CLERK_PUBLISHABLE_KEY` (Clerk dashboard → API keys, `pk_...`; public) and redeploy. Without it the site has no sign-in button. The site calls the server's REST API at the same host as `VITE_LIVE_URL` (`https://<domain>/api`); set `VITE_API_URL` only to point it elsewhere.
- The RapidAPI key lives in three places: Vercel, Railway and your local `.env`. When you rotate it, update all three.

## Contributing

We welcome contributions to improve the NBA Player Stats App! Follow these steps:

1. Fork the repository.
2. Create a new branch: git checkout -b feature/YourFeatureName.
3. Make your changes and commit them: git commit -m "Add some feature".
4. Push to the branch: git push origin feature/YourFeatureName.
5. Submit a pull request.

## Contact

For questions or feedback, reach out to: joseph@heatcheckhub.com
