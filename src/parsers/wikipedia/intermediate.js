import { extractAll, extractOne } from "../../utils/html.js";

export function parseWikipediaIntermediate(html) {
  const bodyMatch = html.match(
    /<div class="mw-content-ltr mw-parser-output"[\s\S]*?>([\s\S]*?)<\/div>\s*<\/div>\s*<\/main>/i
  );
  const bodyHtml = bodyMatch ? bodyMatch[1] : html;
  const paragraphs = extractAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi, bodyHtml).filter(
    (paragraph) => paragraph.length > 40
  );

  return {
    strategy: "intermediate",
    site: "wikipedia",
    title:
      extractOne(/<span class="mw-page-title-main">([\s\S]*?)<\/span>/i, html) ||
      extractOne(/<title>([\s\S]*?) - Wikipedia<\/title>/i, html),
    shortDescription:
      extractOne(/<(?:div|p) class="[^"]*\bshortdescription\b[^"]*"[^>]*>([\s\S]*?)<\/(?:div|p)>/i, html) ||
      null,
    firstParagraph: paragraphs[0] || null,
    sectionHeadings: [
      ...extractAll(
        /<div class="[^"]*\bmw-heading\b[^"]*"[^>]*>\s*<h[2-6][^>]*>([\s\S]*?)<\/h[2-6]>/gi,
        html
      ),
      ...extractAll(/<span class="mw-headline"[^>]*>([\s\S]*?)<\/span>/gi, html)
    ].filter((heading) => heading !== "Contents"),
    canonicalUrl: extractOne(/<link rel="canonical" href="([^"]+)"/i, html)
  };
}
