import { extractAll, extractOne } from "../../utils/html.js";

export function parseMdnFragile(html) {
  const canonicalUrl =
    extractOne(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i, html) ||
    extractOne(/<link[^>]+href="([^"]+)"[^>]+rel="canonical"/i, html);

  return {
    strategy: "fragile",
    site: "mdn",
    title: extractOne(/<h1>([\s\S]*?)<\/h1>/i, html),
    summary: extractOne(/<meta name="og:description" content="([^"]+)"/i, html),
    sectionHeadings: extractAll(
      /<h2 id="[^"]+" class="heading">[\s\S]*?<a class="heading-anchor" href="[^"]+">([\s\S]*?)<\/a><\/h2>/gi,
      html
    ),
    lastModified: extractOne(
      /<p class="article-footer__last-modified">[\s\S]*?<time datetime="([^"]+)"/i,
      html
    ),
    canonicalUrl
  };
}
