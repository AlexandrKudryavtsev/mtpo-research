import { extractAll, extractOne } from "../../utils/html.js";

export function parsePypiFragile(html) {
  const header = extractOne(
    /<h1 class="package-header__name">([\s\S]*?)<\/h1>/i,
    html
  );
  const match = header?.match(/^(.+?)\s+([0-9][^\s]*)$/);

  return {
    strategy: "fragile",
    site: "pypi",
    packageName: match?.[1] || null,
    version: match?.[2] || null,
    summary: extractOne(/<p class="package-description__summary">([\s\S]*?)<\/p>/i, html),
    maintainers: [
      ...new Set(
        extractAll(
          /<span class="sidebar-section__maintainer">[\s\S]*?<span class="sidebar-section__user-gravatar-text">([\s\S]*?)<\/span>/gi,
          html
        )
      )
    ],
    releaseDate: extractOne(
      /<p class="package-header__date">[\s\S]*?<time datetime="([^"]+)"/i,
      html
    ),
    canonicalUrl: extractOne(/<link rel="canonical" href="([^"]+)"/i, html)
  };
}
