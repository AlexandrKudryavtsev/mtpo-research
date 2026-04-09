import { extractAll, extractOne } from "../../utils/html.js";

export function parseWikipediaTextAnchor(html) {
  const titleFromDocument = extractOne(/<title>([\s\S]*?) - Wikipedia<\/title>/i, html);
  const paragraphs = extractAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi, html).filter(
    (paragraph) => paragraph.length > 40
  );

  return {
    strategy: "textAnchor",
    site: "wikipedia",
    title: titleFromDocument,
    shortDescription:
      extractOne(
        /From Wikipedia, the free encyclopedia<\/div>\s*<\/div><div class="mw-body-content">[\s\S]*?<div class="shortdescription[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
        html
      ) ||
      extractOne(/<div class="shortdescription[^"]*"[^>]*>([\s\S]*?)<\/div>/i, html),
    firstParagraph: paragraphs[0] || null,
    sectionHeadings: extractAll(
      /<div class="mw-heading mw-heading[2-6]">\s*<h[2-6] id="[^"]+">([\s\S]*?)<\/h[2-6]>/gi,
      html
    ).filter((heading, index, values) => heading !== "Contents" && values.indexOf(heading) === index),
    canonicalUrl:
      extractOne(/<title>[\s\S]*? - Wikipedia<\/title>[\s\S]*?<link rel="canonical" href="([^"]+)"/i, html) ||
      extractOne(/<link rel="canonical" href="([^"]+)"/i, html)
  };
}
