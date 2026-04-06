import { extractOne } from "../../utils/html.js";

function formatNumericString(value) {
  if (!value) {
    return null;
  }

  const digits = value.replace(/[^\d]/g, "");
  if (!digits) {
    return value;
  }

  return Number(digits).toLocaleString("en-US");
}

export function parseGithubIntermediate(html) {
  const canonicalUrl =
    extractOne(/<meta property="og:url" content="([^"]+)"/i, html) ||
    extractOne(/<link rel="canonical" href="([^"]+)"/i, html);
  const parts = canonicalUrl
    ? canonicalUrl.replace("https://github.com/", "").split("/")
    : [];
  const owner = parts[0] || null;
  const repository = parts[1] || null;

  return {
    strategy: "intermediate",
    site: "github",
    owner,
    repository,
    fullName: owner && repository ? `${owner}/${repository}` : null,
    description:
      extractOne(/<meta property="og:description" content="([^"]+)"/i, html)?.replace(
        /\.\s*Contribute to .*? on GitHub\.$/i,
        ""
      ) ||
      extractOne(/<meta name="twitter:description" content="([^"]+)"/i, html) ||
      null,
    starsDisplay:
      extractOne(/id="repo-stars-counter-star"[\s\S]*?>([\s\S]*?)<\/span>/i, html) ||
      extractOne(/aria-label="Stars"[\s\S]*?<strong>([\s\S]*?)<\/strong>/i, html),
    starsExact: formatNumericString(
      extractOne(/id="repo-stars-counter-star"[\s\S]*?title="([^"]+)"/i, html)
    ),
    forksDisplay: extractOne(
      /<a href="\/[^"]+\/forks"[\s\S]*?<strong>([\s\S]*?)<\/strong>/i,
      html
    ),
    forksExact: formatNumericString(
      extractOne(/id="repo-network-counter"[\s\S]*?title="([^"]+)"/i, html)
    ),
    canonicalUrl
  };
}
