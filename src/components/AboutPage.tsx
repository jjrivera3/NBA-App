import { Link } from "react-router-dom";
import usePageMeta from "../hooks/usePageMeta";

const EMAIL = "joseph@codewithjoe.io";

const FEATURES: { title: string; to?: string; text: string }[] = [
  {
    title: "Scores and box scores",
    to: "/scoreboard",
    text: "Every game, live and final, with full box scores, team stats, game flow and shot charts.",
  },
  {
    title: "Player pages",
    text: "Season and career stats, game logs and NBA 2K ratings for every player in the league.",
  },
  {
    title: "Team pages",
    text: "Rosters, schedules, team stats with league ranks, depth charts and injury reports for all 30 teams.",
  },
  {
    title: "Standings",
    to: "/standings",
    text: "Both conferences with records, games back and streaks.",
  },
  {
    title: "Compare",
    to: "/compare-players",
    text: "Put two players or two teams side by side: averages, shooting, recent form, head-to-head games and 2K ratings.",
  },
  {
    title: "NBA 2K rankings",
    to: "/2k-rankings",
    text: "Every player's 2K ratings, sortable by overall or by shooting, inside scoring, playmaking, defense, athleticism and rebounding.",
  },
];

const AboutPage = () => {
  usePageMeta("About", "What Heat Check Hub is: NBA scores, stats, standings and NBA 2K ratings in one place.");
  return (
    <div className="mx-auto mt-8 max-w-[860px] rounded-md bg-gray-800 p-6 text-gray-200 shadow-xl md:p-8">
      <h1 className="mb-6 text-center text-[18px] leading-[1.33] font-bold text-orange md:text-[24px] md:leading-[1.2]">About Heat Check Hub</h1>
      <div className="flex flex-col gap-5 text-[14px] md:text-[17px]">
        <p>
          Hi, I'm <strong className="text-orange">Joseph Rivera</strong>, a software engineer and lifelong hoops fan. I built{" "}
          <strong className="text-orange">Heat Check Hub</strong> because I wanted one fast, clean place to follow the NBA: the scores,
          the numbers behind them and the 2K ratings everyone loves to argue about.
        </p>

        <div>
          <h2 className="mb-3 text-[16px] font-bold text-white md:text-[19px]">What you'll find here</h2>
          <ul className="flex flex-col gap-3">
            {FEATURES.map((f) => (
              <li key={f.title} className="rounded-md border border-line bg-card px-4 py-3">
                {f.to ? (
                  <Link to={f.to} className="font-semibold text-orange hover:underline">
                    {f.title}
                  </Link>
                ) : (
                  <span className="font-semibold text-orange">{f.title}</span>
                )}
                <p className="mt-0.5 text-gray-300">{f.text}</p>
              </li>
            ))}
          </ul>
        </div>

        <p>
          The site keeps up with the season: scores update live during games, stats follow every night's results and 2K ratings
          refresh weekly. More features are on the way.
        </p>

        <p>
          Questions, feedback, found a bug, or just want to talk hoops? Email me at{" "}
          <a href={`mailto:${EMAIL}`} className="text-orange hover:underline">
            {EMAIL}
          </a>
          . I'd love to hear from you.
        </p>

        <div className="mt-1 text-center">
          <a
            href={`mailto:${EMAIL}`}
            className="inline-flex h-12 min-w-12 items-center justify-center rounded-md bg-orange px-6 text-[18px] leading-[1.2] font-semibold text-black"
          >
            Contact Me
          </a>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
