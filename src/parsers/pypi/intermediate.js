import { extractAll, extractOne } from "../../utils/html.js";

export function parsePypiIntermediate(html) {
  const header = extractOne(
    /<h1 class="package-header__name">([\s\S]*?)<\/h1>/i,
    html
  );
  const match = header?.match(/^(.+?)\s+([0-9][^\s]*)$/);
  const title = extractOne(/<title>([^·]+)\s+·\s+PyPI<\/title>/i, html);

  return {
    strategy: "intermediate",
    site: "pypi",
    packageName: match?.[1] || title || null,
    version: match?.[2] || null,
    summary:
      extractOne(/<p class="package-description__summary">([\s\S]*?)<\/p>/i, html) ||
      extractOne(/<meta property="og:description" content="([^"]+)"/i, html),
    maintainers: [
      ...new Set(
        extractAll(
          /sidebar-section__maintainer[\s\S]*?user-gravatar-text">([\s\S]*?)<\/span>/gi,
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
