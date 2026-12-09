// Every page's HTML. The app is a single-page app, so every URL is served the
// same index.html; this fills in that page's title, description and
// link-preview tags first, so search engines and link previews (iMessage, X,
// Discord, Slack, which don't run JavaScript) see the right ones, and answers
// 404 for URLs that aren't pages. vercel.json sends every non-file, non-API
// URL here.

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { metaFor, ORIGIN, PageMeta, SITE } from "./_site.js";

interface Req {
  headers: Record<string, string | string[] | undefined>;
  url?: string;
}
interface Res {
  status(code: number): Res;
  setHeader(name: string, value: string): unknown;
  send(body: string): void;
}

let template: string | null = null;

/** The built index.html: bundled with this function (vercel.json includeFiles), or fetched as a static file. */
async function getTemplate(): Promise<string> {
  if (template) return template;
  try {
    template = await readFile(join(process.cwd(), "dist", "index.html"), "utf8");
  } catch {
    const res = await fetch(`${ORIGIN}/index.html`);
    if (!res.ok) throw new Error(`index.html: ${res.status}`);
    template = await res.text();
  }
  return template;
}

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** index.html with this page's tags. */
export function render(html: string, meta: PageMeta): string {
  const title = escape(meta.title ? `${meta.title} | ${SITE}` : SITE);
  const description = escape(meta.description);
  const setContent = (doc: string, attr: string, value: string) =>
    doc.replace(new RegExp(`(<meta\\s+${attr}\\s+content=")[^"]*(")`), `$1${value}$2`);

  let out = html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
  out = setContent(out, 'name="description"', description);
  out = setContent(out, 'property="og:title"', title);
  out = setContent(out, 'property="og:description"', description);
  out = setContent(out, 'property="og:image"', escape(meta.image));
  out = setContent(out, 'name="twitter:card"', meta.largeImage ? "summary_large_image" : "summary");
  if (!meta.largeImage) {
    // The default image's 1200x630 size doesn't apply to a logo or headshot.
    out = out.replace(/\s*<meta property="og:image:(width|height)" content="\d+" \/>/g, "");
  }

  const url = meta.canonical ? escape(ORIGIN + encodeURI(meta.canonical)) : "";
  const extra = url
    ? `<link rel="canonical" href="${url}" />\n    <meta property="og:url" content="${url}" />`
    : `<meta name="robots" content="noindex" />`;
  return out.replace("</title>", `</title>\n    ${extra}`);
}

export default async function handler(req: Req, res: Res) {
  // vercel.json passes the original path as ?path=...
  const url = new URL(req.url ?? "/", "http://internal");
  const pathname = "/" + (url.searchParams.get("path") ?? url.pathname).replace(/^\/+/, "");

  let html: string;
  try {
    html = await getTemplate();
  } catch {
    res.status(500).setHeader("cache-control", "no-store");
    res.send("Something went wrong loading the page. Please refresh.");
    return;
  }

  const meta = await metaFor(pathname);
  res.status(meta.status);
  res.setHeader("content-type", "text/html; charset=utf-8");
  // Short edge cache: a new deploy clears it anyway, and player names come
  // from a 30-minute cache. Browsers always revalidate.
  res.setHeader("cache-control", "public, max-age=0, s-maxage=600, stale-while-revalidate=3600");
  res.send(render(html, meta));
}
