import { extractAll, extractOne } from "../../utils/html.js";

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

function findCounterAfterLabel(html, label) {
  const pattern = new RegExp(
    `<h3 class="sr-only">${label}<\\/h3>[\\s\\S]*?<strong>([\\s\\S]*?)<\\/strong>`,
    "i"
  );
  return extractOne(pattern, html);
}

export function parseGithubResilient(html) {
  const canonicalUrl =
    extractOne(/<meta property="og:url" content="([^"]+)"/i, html) ||
    extractOne(/<link rel="canonical" href="([^"]+)"/i, html) ||
    extractOne(
      /<meta name="apple-itunes-app" content="app-id=\d+,\s*app-argument=([^"]+)"/i,
      html
    );

  const titleMeta =
    extractOne(/<meta property="og:title" content="([^"]+)"/i, html) ||
    extractOne(/<meta name="twitter:title" content="([^"]+)"/i, html);

  let owner = null;
  let repository = null;

  if (canonicalUrl) {
    const parts = canonicalUrl.replace("https://github.com/", "").split("/");
    owner = parts[0] || null;
    repository = parts[1] || null;
  } else if (titleMeta?.startsWith("GitHub - ")) {
    const namePart = titleMeta.replace(/^GitHub - /, "").split(":")[0];
    [owner, repository] = namePart.split("/");
  }

  const description =
    extractOne(/<meta property="og:description" content="([^"]+)"/i, html) ||
    extractOne(/<meta name="twitter:description" content="([^"]+)"/i, html);

  const starsExact =
    formatNumericString(
      extractOne(
        /aria-label="(\d+)\s+users starred this repository"/i,
        html
      ) ||
        extractOne(
          /id="repo-stars-counter-star"[\s\S]*?title="([^"]+)"/i,
          html
        )
    );

  const counters = extractAll(
    /<span id="repo-stars-counter-star"[\s\S]*?>([\s\S]*?)<\/span>/gi,
    html
  );

  return {
    strategy: "resilient",
    site: "github",
    owner,
    repository,
    fullName: owner && repository ? `${owner}/${repository}` : null,
    description:
      description?.replace(/\.\s*Contribute to .*? on GitHub\.$/i, "").trim() ||
      null,
    starsDisplay: counters[0] || findCounterAfterLabel(html, "Stars"),
    starsExact,
    forksDisplay: findCounterAfterLabel(html, "Forks"),
    forksExact: formatNumericString(
      extractOne(/id="repo-network-counter"[\s\S]*?title="([^"]+)"/i, html)
    ),
    canonicalUrl
  };
}
