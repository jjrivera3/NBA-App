import { useEffect } from "react";

const SITE = "Heat Check Hub";

/**
 * Sets the browser tab title while the calling page is shown, and puts the
 * site name back when it unmounts, so a title doesn't follow you to the next page.
 * Pass nothing (e.g. while data loads) to leave the site name.
 */
export default function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE}` : SITE;
    return () => {
      document.title = SITE;
    };
  }, [title]);
}
