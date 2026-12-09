import { useEffect } from "react";

const SITE = "Heat Check Hub";
export const SITE_DESCRIPTION =
  "Live NBA scores, standings, player stats and NBA 2K ratings, plus side-by-side player and team comparisons.";

const setMeta = (selector: string, content: string) => document.querySelector(selector)?.setAttribute("content", content);

/**
 * Sets the browser tab title and the page's description (what Google shows
 * under the title in results) while the calling page is shown, and puts the
 * site's defaults back when it unmounts. Pass no title (e.g. while data loads)
 * to keep the site name.
 */
export default function usePageMeta(title?: string, description?: string) {
  useEffect(() => {
    const full = title ? `${title} | ${SITE}` : SITE;
    document.title = full;
    setMeta('meta[name="description"]', description ?? SITE_DESCRIPTION);
    setMeta('meta[property="og:title"]', full);
    setMeta('meta[property="og:description"]', description ?? SITE_DESCRIPTION);
    return () => {
      document.title = SITE;
      setMeta('meta[name="description"]', SITE_DESCRIPTION);
      setMeta('meta[property="og:title"]', SITE);
      setMeta('meta[property="og:description"]', SITE_DESCRIPTION);
    };
  }, [title, description]);
}
