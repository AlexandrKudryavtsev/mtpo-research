import { extractAll, extractOne } from "../../utils/html.js";

export function parsePypiTextAnchor(html) {
  const titleLine =
    extractOne(/<title>([^·]+)\s+·\s+PyPI<\/title>/i, html) ||
    extractOne(/<h1 class="package-header__name">([\s\S]*?)<\/h1>/i, html);
  const titleMatch = titleLine?.match(/^(.+?)\s+([0-9][^\s]*)$/);

  return {
    strategy: "textAnchor",
    site: "pypi",
    packageName: titleMatch?.[1] || titleLine || null,
    version:
      titleMatch?.[2] ||
      extractOne(/<h1 class="package-header__name">[\s\S]*?([0-9][^\s<]*)<\/h1>/i, html) ||
      extractOne(/Latest version[\s\S]*?package-header__name">[\s\S]*?([0-9][^\s<]*)<\/h1>/i, html),
    summary:
      extractOne(/<p class="package-description__summary">([\s\S]*?)<\/p>/i, html) ||
      extractOne(/<meta property="og:description" content="([^"]+)"/i, html),
    maintainers: [
      ...new Set(
        extractAll(
          /sidebar-section__user-gravatar-text">([\s\S]*?)<\/span>/gi,
          html
        )
      )
    ],
    releaseDate: extractOne(
      /Latest version<\/span>[\s\S]*?<time datetime="([^"]+)"/i,
      html
    ),
    canonicalUrl: extractOne(/<link rel="canonical" href="([^"]+)"/i, html)
  };
}
