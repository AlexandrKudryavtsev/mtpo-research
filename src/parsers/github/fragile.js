import { extractOne } from "../../utils/html.js";

export function parseGithubFragile(html) {
  const canonicalUrl = extractOne(/<meta property="og:url" content="([^"]+)"/i, html);
  const pathParts = canonicalUrl
    ? canonicalUrl.replace("https://github.com/", "").split("/")
    : [];
  const owner = pathParts[0] || null;
  const repository = pathParts[1] || null;

  return {
    strategy: "fragile",
    site: "github",
    owner,
    repository,
    fullName: owner && repository ? `${owner}/${repository}` : null,
    description: extractOne(
      /<meta property="og:description" content="([^"]+)"/i,
      html
    )?.replace(/\.\s*Contribute to .*? on GitHub\.$/i, "") || null,
    starsDisplay: extractOne(
      /id="repo-stars-counter-star"[\s\S]*?>([\s\S]*?)<\/span>/i,
      html
    ),
    starsExact: extractOne(
      /id="repo-stars-counter-star"[\s\S]*?title="([^"]+)"/i,
      html
    ),
    forksDisplay: extractOne(
      /<a href="\/[^"]+\/forks"[\s\S]*?<strong>([\s\S]*?)<\/strong>/i,
      html
    ),
    forksExact: extractOne(
      /id="repo-network-counter"[\s\S]*?title="([^"]+)"/i,
      html
    ),
    canonicalUrl
  };
}
