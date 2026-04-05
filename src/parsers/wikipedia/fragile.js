import { extractAll, extractOne } from "../../utils/html.js";

export function parseWikipediaFragile(html) {
  const bodyMatch = html.match(
    /<div class="mw-content-ltr mw-parser-output"[\s\S]*?>([\s\S]*?)<\/div>\s*<\/div>\s*<\/main>/i
  );
  const bodyHtml = bodyMatch ? bodyMatch[1] : "";

  const paragraphs = extractAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi, bodyHtml).filter(
    (paragraph) => paragraph.length > 40
  );

  return {
    strategy: "fragile",
    site: "wikipedia",
    title: extractOne(
      /<h1 id="firstHeading" class="firstHeading mw-first-heading"><span class="mw-page-title-main">([\s\S]*?)<\/span><\/h1>/i,
      html
    ),
    shortDescription: extractOne(
      /<div class="shortdescription nomobile noexcerpt noprint searchaux" style="display:none">([\s\S]*?)<\/div>/i,
      html
    ),
    firstParagraph: paragraphs[0] || null,
    sectionHeadings: extractAll(
      /<div class="mw-heading mw-heading[2-6]"><h[2-6] id="[^"]+">([\s\S]*?)<\/h[2-6]>/gi,
      html
    ),
    canonicalUrl: extractOne(/<link rel="canonical" href="([^"]+)"/i, html)
  };
}
