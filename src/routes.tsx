import { ComponentType } from "react";
import { createBrowserRouter } from "react-router-dom";
import Layout from "./pages/Layout";
import ErrorPage from "./pages/ErrorPage";
import HomePage from "./pages/HomePage";
import RouteChangeTracker from "./RouteChangeTracker";

// Every page except the home page is code-split: its JavaScript (and any
// heavy library only it uses, like the chart and table libraries) downloads
// the first time someone opens it, not on every visit. While it loads, the
// router keeps showing the current page.
const page = (load: () => Promise<{ default: ComponentType }>) => () =>
  load().then((module) => ({ Component: module.default }));

const router = createBrowserRouter([
  {
    path: "/",
    element: <RouteChangeTracker />, // Track route changes here
    errorElement: <ErrorPage />,
    children: [
      {
        element: <Layout />, // Layout wrapper
        children: [
          { index: true, element: <HomePage /> },
          { path: ":teamAbv", element: <HomePage /> },
          // Run It: hidden until launch (no nav link; noindex in api/_site.ts).
          { path: "run-it", lazy: page(() => import("./pages/RunIt/Hub")) },
          { path: "run-it/new", lazy: page(() => import("./pages/RunIt/Build")) },
          { path: "run-it/:runId", lazy: page(() => import("./pages/RunIt/RunPage")) },
          {
            path: "standings",
            lazy: page(() => import("./pages/StandingsPage")),
          },
          {
            path: "scoreboard/:dateParam?",
            lazy: page(() => import("./components/Scoreboard/Scoreboard")),
          },
          {
            path: ":teamAbv/schedule",
            lazy: page(() => import("./components/TeamSchedule")),
          },
          {
            path: ":teamAbv/depth-chart",
            lazy: page(() => import("./components/DepthChart")),
          },
          {
            path: ":teamAbv/:playerName",
            lazy: page(() => import("./pages/PlayerDetailPage")),
          },
          {
            path: "boxscore/:gameId",
            lazy: page(() => import("./components/BoxScore")),
          },
          {
            path: "compare-players",
            lazy: page(() => import("./pages/ComparePlayers")),
          },
          {
            path: "compare-teams",
            lazy: page(() => import("./pages/CompareTeams")),
          },
          {
            path: "2k-rankings",
            lazy: page(() => import("./pages/TwoKRankings")),
          },
          {
            path: ":teamAbv/team-stats",
            lazy: page(() => import("./components/TeamStatsPage")),
          },
          {
            path: "privacypolicy",
            lazy: page(() => import("./components/PrivacyPolicy")),
          },
          { path: "about", lazy: page(() => import("./components/AboutPage")) },
        ],
      },
    ],
  },
]);

export default router;
