import { extractAll, extractOne } from "../../utils/html.js";

export function parseWikipediaResilient(html) {
  const paragraphs = extractAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi, html).filter(
    (paragraph) => paragraph.length > 40
  );

  const sectionHeadings = [
    ...extractAll(
      /<div class="[^"]*\bmw-heading\b[^"]*"[^>]*>\s*(?:<[^>]+>\s*)*<h[2-6][^>]*>([\s\S]*?)<\/h[2-6]>/gi,
      html
    ),
    ...extractAll(/<span class="mw-headline"[^>]*>([\s\S]*?)<\/span>/gi, html)
  ];

  return {
    strategy: "resilient",
    site: "wikipedia",
    title:
      extractOne(/<span class="mw-page-title-main">([\s\S]*?)<\/span>/i, html) ||
      extractOne(/<title>([\s\S]*?) - Wikipedia<\/title>/i, html),
    shortDescription:
      extractOne(
        /<(?:div|p) class="[^"]*\bshortdescription\b[^"]*"[^>]*>([\s\S]*?)<\/(?:div|p)>/i,
        html
      ) || null,
    firstParagraph: paragraphs[0] || null,
    sectionHeadings: [...new Set(sectionHeadings)].filter(
      (heading) => heading !== "Contents"
    ),
    canonicalUrl: extractOne(/<link rel="canonical" href="([^"]+)"/i, html)
  };
}
