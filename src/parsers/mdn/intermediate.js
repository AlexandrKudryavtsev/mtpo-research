import { extractAll, extractOne } from "../../utils/html.js";

export function parseMdnIntermediate(html) {
  const canonicalUrl =
    extractOne(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i, html) ||
    extractOne(/<link[^>]+href="([^"]+)"[^>]+rel="canonical"/i, html);

  return {
    strategy: "intermediate",
    site: "mdn",
    title:
      extractOne(/<h1>([\s\S]*?)<\/h1>/i, html) ||
      extractOne(/<meta name="og:title" content="([^"]+)"/i, html) ||
      extractOne(/<title>([\s\S]*?)\s*\|\s*MDN<\/title>/i, html),
    summary:
      extractOne(/<meta name="description" content="([^"]+)"/i, html) ||
      extractOne(/<meta name="og:description" content="([^"]+)"/i, html),
    sectionHeadings: extractAll(
      /<h2 id="[^"]+" class="heading">[\s\S]*?(?:<a class="heading-anchor" href="[^"]+">)?([\s\S]*?)(?:<\/a>)?<\/h2>/gi,
      html
    ).filter((heading) => heading !== "Help improve MDN"),
    lastModified: extractOne(
      /article-footer__last-modified[\s\S]*?<time datetime="([^"]+)"/i,
      html
    ),
    canonicalUrl
  };
}
