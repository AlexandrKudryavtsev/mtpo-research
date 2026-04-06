import { extractAll, extractOne } from "../../utils/html.js";

export function parseHabrFragile(html) {
  return {
    strategy: "fragile",
    site: "habr",
    title: extractOne(/<title>([\s\S]*?)\s*&#x2F;\s*Хабр<\/title>/i, html),
    summary: extractOne(/<meta property="og:description" content="([^"]+)"/i, html),
    author: extractOne(/"author":\{"@type":"Person","name":"([^"]+)"/i, html),
    publishedAt: extractOne(/"datePublished":"([^"]+)"/i, html),
    hubs:
      extractOne(/"about":\[(.*?)\]/i, html)
        ?.split(",")
        .map((item) => item.replace(/^"+|"+$/g, "").trim())
        .filter(Boolean) || [],
    canonicalUrl: extractOne(/<link href="([^"]+)" rel="canonical"/i, html)
  };
}
