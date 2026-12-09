import usePageMeta from "../hooks/usePageMeta";

const AboutPage = () => {
  usePageMeta("About", "What Heat Check Hub is: NBA scores, stats, standings and NBA 2K ratings in one place.");
  return (
    <div className="mx-auto mt-8 rounded-md bg-gray-800 p-6 text-gray-200 shadow-xl">
      <h1 className="mb-6 text-center text-[18px] leading-[1.33] font-bold text-orange md:text-[24px] md:leading-[1.2]">About Heat Check Hub</h1>
      <div className="flex flex-col items-center gap-4 text-center md:text-left">
        <p className="text-[14px] md:text-[18px]">
          Hello, I’m <strong style={{ color: "#f8991d" }}>Joseph Rivera</strong>
          , an NBA enthusiast and software engineer with a passion for
          basketball and technology. I created{" "}
          <strong style={{ color: "#f8991d" }}>Heat Check Hub</strong> as a
          one-stop destination for NBA fans to access the latest player stats,
          2K ratings, schedules, live scores, and news.
        </p>
        <p className="mt-5 text-[14px] md:text-[18px]">
          Heat Check Hub isn’t just a website — it’s a community for die-hard
          basketball fans. Whether you're analyzing player performance, diving
          into advanced statistics, or just keeping up with the latest games,
          Heat Check Hub has you covered.
        </p>
        <p className="mt-5 text-[14px] md:text-[18px]">
          One of the standout features of Heat Check Hub is the ability to
          compare player stats and 2K ratings side-by-side. Whether you're
          debating who the better player is or strategizing for your next game,
          this tool helps bring insights to your discussions.
        </p>
        <p className="mt-5 text-[14px] md:text-[18px]">
          My mission is to make NBA data accessible and engaging for fans like
          you. Whether you're a casual viewer or a stats junkie, Heat Check Hub
          is designed to enhance your basketball experience.
        </p>
        <p className="mt-5 text-[14px] md:text-[18px]">
          Have questions, feedback, or just want to talk hoops? Feel free to
          reach out — I’d love to hear from you!
        </p>
        <div className="mt-4 w-full text-center">
          <a
            href="mailto:joseph@heatcheckhub.com"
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
