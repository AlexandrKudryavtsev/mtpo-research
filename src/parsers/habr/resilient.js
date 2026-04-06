import {
  extractAll,
  extractOne,
  findJsonLdByType
} from "../../utils/html.js";

export function parseHabrResilient(html) {
  const article = findJsonLdByType(html, "Article");

  return {
    strategy: "resilient",
    site: "habr",
    title:
      article?.headline ||
      extractOne(/<meta property="og:title" content="([^"]+)"/i, html) ||
      extractOne(/data-test-id="articleTitle"[^>]*><span>([\s\S]*?)<\/span><\/h1>/i, html) ||
      extractOne(/<title>([\s\S]*?)\s*(?:&#x2F;|\/)\s*Хабр<\/title>/i, html),
    summary:
      extractOne(/<meta property="og:description" content="([^"]+)"/i, html) ||
      extractOne(/<meta name="twitter:description" content="([^"]+)"/i, html) ||
      article?.description,
    author:
      article?.author?.name ||
      extractOne(/"author":\{"alias":"[^"]+","fullname":"([^"]+)"/i, html) ||
      null,
    publishedAt: article?.datePublished || extractOne(/"datePublished":"([^"]+)"/i, html),
    hubs:
      (Array.isArray(article?.about) ? article.about : []).map((item) =>
        String(item).trim()
      ).filter(Boolean).length > 0
        ? article.about.map((item) => String(item).trim()).filter(Boolean)
        : extractAll(
            /class="tm-publication-hub__link"[^>]*>\s*(?:<!--\[-->)?<span>([\s\S]*?)<\/span>/gi,
            html
          ),
    canonicalUrl: extractOne(/<link href="([^"]+)" rel="canonical"/i, html)
  };
}
