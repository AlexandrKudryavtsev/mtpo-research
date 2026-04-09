import { extractAll, extractOne } from "../../utils/html.js";

export function parseHabrTextAnchor(html) {
  return {
    strategy: "textAnchor",
    site: "habr",
    title:
      extractOne(/data-test-id="articleTitle"[^>]*><span>([\s\S]*?)<\/span><\/h1>/i, html) ||
      extractOne(/<meta property="og:title" content="([^"]+)"/i, html) ||
      extractOne(/<title>([\s\S]*?)\s*(?:&#x2F;|\/)\s*Хабр<\/title>/i, html),
    summary:
      extractOne(/<meta name="twitter:description" content="([^"]+)"/i, html) ||
      extractOne(/<meta property="og:description" content="([^"]+)"/i, html),
    author:
      extractOne(/"author":\{"@type":"Person","name":"([^"]+)"/i, html) ||
      extractOne(/"author":\{"alias":"[^"]+","fullname":"([^"]+)"/i, html),
    publishedAt: extractOne(/"datePublished":"([^"]+)"/i, html),
    hubs:
      extractOne(/"about":\[(.*?)\]/i, html)
        ?.split(",")
        .map((item) => item.replace(/^"+|"+$/g, "").trim())
        .filter(Boolean) || [],
    canonicalUrl: extractOne(/<link href="([^"]+)" rel="canonical"/i, html)
  };
}
