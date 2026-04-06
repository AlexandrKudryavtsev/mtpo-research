import { extractAll, extractOne } from "../../utils/html.js";

export function parseMdnResilient(html) {
  const sectionHeadings = extractAll(
    /<h2 id="[^"]+"[^>]*>[\s\S]*?(?:<a [^>]*>)?([\s\S]*?)(?:<\/a>)?<\/h2>/gi,
    html
  ).filter(
    (heading) => heading !== "Feedback" && heading !== "Help improve MDN"
  );

  return {
    strategy: "resilient",
    site: "mdn",
    title:
      extractOne(/<h1>([\s\S]*?)<\/h1>/i, html) ||
      extractOne(/<meta name="og:title" content="([^"]+)"/i, html)?.replace(
        /\s*\|\s*MDN$/i,
        ""
      ) ||
      extractOne(/<title>([\s\S]*?)\s*\|\s*MDN<\/title>/i, html),
    summary:
      extractOne(/<meta name="description" content="([^"]+)"/i, html) ||
      extractOne(/<meta name="og:description" content="([^"]+)"/i, html),
    sectionHeadings,
    lastModified:
      extractOne(/<time datetime="([^"]+)"/i, html) ||
      extractOne(/article-footer__last-modified[\s\S]*?<time datetime="([^"]+)"/i, html),
    canonicalUrl:
      extractOne(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i, html) ||
      extractOne(/<link[^>]+href="([^"]+)"[^>]+rel="canonical"/i, html) ||
      extractOne(/<meta name="og:url" content="([^"]+)"/i, html)
  };
}
