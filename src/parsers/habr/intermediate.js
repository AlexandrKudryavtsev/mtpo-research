import { extractAll, extractOne } from "../../utils/html.js";

export function parseHabrIntermediate(html) {
  const aboutRaw = extractOne(/"about":\[(.*?)\]/i, html);

  return {
    strategy: "intermediate",
    site: "habr",
    title:
      extractOne(/<meta property="og:title" content="([^"]+)"/i, html) ||
      extractOne(/data-test-id="articleTitle"[^>]*><span>([\s\S]*?)<\/span><\/h1>/i, html) ||
      extractOne(/<title>([\s\S]*?)\s*(?:&#x2F;|\/)\s*Хабр<\/title>/i, html),
    summary:
      extractOne(/<meta property="og:description" content="([^"]+)"/i, html) ||
      extractOne(/<meta name="twitter:description" content="([^"]+)"/i, html),
    author:
      extractOne(/"author":\{"@type":"Person","name":"([^"]+)"/i, html) ||
      extractOne(/"author":\{"alias":"[^"]+","fullname":"([^"]+)"/i, html),
    publishedAt: extractOne(/"datePublished":"([^"]+)"/i, html),
    hubs:
      (aboutRaw
        ?.split(",")
        .map((item) => item.replace(/^"+|"+$/g, "").trim())
        .filter(Boolean) ||
        extractAll(
          /class="tm-publication-hub__link"[^>]*>\s*(?:<!--\[-->)?<span>([\s\S]*?)<\/span>/gi,
          html
        )),
    canonicalUrl: extractOne(/<link href="([^"]+)" rel="canonical"/i, html)
  };
}
