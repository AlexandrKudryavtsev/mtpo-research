import { extractAll, extractOne } from "../../utils/html.js";

export function parsePypiResilient(html) {
  const header = extractOne(
    /<h1 class="package-header__name">([\s\S]*?)<\/h1>/i,
    html
  );
  const headerMatch = header?.match(/^(.+?)\s+([0-9][^\s]*)$/);
  const ogTitle = extractOne(/<meta property="og:title" content="([^"]+)"/i, html);
  const title = extractOne(/<title>([^·]+)\s+·\s+PyPI<\/title>/i, html);

  return {
    strategy: "resilient",
    site: "pypi",
    packageName: headerMatch?.[1] || ogTitle || title || null,
    version:
      headerMatch?.[2] ||
      extractOne(/Latest version[\s\S]*?<h1 class="package-header__name">[\s\S]*?([0-9][^\s<]*)/i, html),
    summary:
      extractOne(/<p class="package-description__summary">([\s\S]*?)<\/p>/i, html) ||
      extractOne(/<meta property="og:description" content="([^"]+)"/i, html) ||
      extractOne(/<meta name="description" content="([^"]+)"/i, html),
    maintainers: extractAll(
      /(?:sidebar-section__maintainer|user-gravatar-text)">([\s\S]*?)<\/span>/gi,
      html
    ).filter((value, index, values) => values.indexOf(value) === index),
    releaseDate:
      extractOne(/<time datetime="([^"]+)"[^>]*>/i, html) ||
      extractOne(/package-header__date[\s\S]*?datetime="([^"]+)"/i, html),
    canonicalUrl: extractOne(/<link rel="canonical" href="([^"]+)"/i, html)
  };
}
