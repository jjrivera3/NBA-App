import { ReactNode } from "react";
import usePageMeta from "../hooks/usePageMeta";

const EMAIL = "joseph@heatcheckhub.com";

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="flex flex-col gap-2">
    <h2 className="text-[18px] leading-[1.33] font-bold text-white md:leading-[1.2]">{title}</h2>
    {children}
  </section>
);

const List = ({ children }: { children: ReactNode }) => <ul className="flex list-disc flex-col gap-1.5 pl-5">{children}</ul>;

const Mail = () => (
  <a href={`mailto:${EMAIL}`} className="text-orange hover:underline">
    {EMAIL}
  </a>
);

/** What the site collects and why, in plain terms. Update it when that changes (sign-in, for one). */
const PrivacyPolicy = () => {
  usePageMeta("Privacy Policy", "What Heat Check Hub collects, why, and the choices you have.");
  return (
    <div className="mx-auto max-w-[860px] p-6 text-gray-200">
      <div className="flex flex-col gap-5">
        <div>
          <h1 className="text-[24px] leading-[1.33] font-bold text-orange md:leading-[1.2]">Privacy Policy</h1>
          <p className="text-[14px] text-gray-400">Last updated December 9, 2026</p>
        </div>

        <p>
          Heat Check Hub (heatcheckhub.com) is an NBA stats site run by Joseph Rivera. This page explains what information the site
          collects when you visit, and what it's used for.
        </p>

        <Section title="The short version">
          <List>
            <li>You don't need an account, and the site has no sign-up or forms.</li>
            <li>We use Google Analytics to see which pages people visit, so we know what to improve.</li>
            <li>We don't sell your information or use it for advertising.</li>
          </List>
        </Section>

        <Section title="What we collect">
          <p>
            <strong className="text-white">Analytics.</strong> Google Analytics records the pages you view, how you got here (for example a
            search engine or a link), your browser and device type, and your approximate location (country or city, worked out from your IP
            address). It uses cookies to tell visits apart. We see this as totals and trends, not as information about you personally.
          </p>
          <p>
            <strong className="text-white">Server logs.</strong> Like most websites, our hosting providers keep short-term technical logs of
            requests (such as IP address, browser and the page requested) to keep the site running and secure.
          </p>
          <p>
            <strong className="text-white">Emails you send us.</strong> If you email us, we'll have your email address and whatever you write,
            and use it only to reply.
          </p>
        </Section>

        <Section title="Services we rely on">
          <List>
            <li>
              <strong className="text-white">Google Analytics</strong>, for the visit statistics described above.
            </li>
            <li>
              <strong className="text-white">Vercel</strong> and <strong className="text-white">Railway</strong>, which host the site and
              its live scores.
            </li>
            <li>
              <strong className="text-white">Sports data providers</strong> (through RapidAPI) for stats, scores and schedules. Our server
              asks them for the data, so your information isn't sent to them.
            </li>
            <li>
              <strong className="text-white">Images</strong> such as player photos and team logos load from outside sites like ESPN. As
              with any image on the web, those sites can see your IP address and browser when your browser fetches them.
            </li>
          </List>
          <p>Each of these has its own privacy policy, which covers what they do with the information they receive.</p>
        </Section>

        <Section title="Your choices">
          <List>
            <li>
              You can block or delete cookies in your browser settings, or install Google's{" "}
              <a href="https://tools.google.com/dlpage/gaoptout" className="text-orange hover:underline" target="_blank" rel="noreferrer">
                Analytics opt-out add-on
              </a>
              . The site works the same either way.
            </li>
            <li>
              To ask a question about your information, or to have an email you sent us deleted, write to <Mail />.
            </li>
          </List>
        </Section>

        <Section title="Children">
          <p>The site isn't aimed at children under 13, and we don't knowingly collect personal information from them.</p>
        </Section>

        <Section title="Changes to this policy">
          <p>
            If the site changes what it collects (for example, if we add accounts), we'll update this page before that change goes live
            and change the date at the top.
          </p>
        </Section>

        <Section title="Contact">
          <p>
            Questions about this policy: <Mail />
          </p>
        </Section>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
