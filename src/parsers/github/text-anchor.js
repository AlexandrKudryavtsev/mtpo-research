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

function findCounterAfterLabel(html, label) {
  const pattern = new RegExp(
    `<h3 class="sr-only">${label}<\\/h3>[\\s\\S]*?<strong>([\\s\\S]*?)<\\/strong>`,
    "i"
  );
  return extractOne(pattern, html);
}

export function parseGithubTextAnchor(html) {
  const pageTitle =
    extractOne(/<title>GitHub - ([^:]+):/i, html) ||
    extractOne(/<meta name="twitter:title" content="GitHub - ([^:]+):/i, html);
  const [owner, repository] = pageTitle ? pageTitle.split("/") : [null, null];

  return {
    strategy: "textAnchor",
    site: "github",
    owner: owner || null,
    repository: repository || null,
    fullName: owner && repository ? `${owner}/${repository}` : null,
    description:
      extractOne(/<meta name="twitter:description" content="([^"]+)"/i, html)
        ?.replace(
          /\.\s*Contribute to .*? development by creating an account on GitHub\.$/i,
          ""
        )
        .trim() ||
      extractOne(/<meta property="og:description" content="([^"]+)"/i, html)
        ?.replace(
          /\.\s*Contribute to .*? development by creating an account on GitHub\.$/i,
          ""
        )
        .trim() ||
      null,
    starsDisplay: findCounterAfterLabel(html, "Stars"),
    starsExact: formatNumericString(
      extractOne(/aria-label="(\d+)\s+users starred this repository"/i, html) ||
        findCounterAfterLabel(html, "Stars")
    ),
    forksDisplay: findCounterAfterLabel(html, "Forks"),
    forksExact: formatNumericString(
      extractOne(/id="repo-network-counter"[\s\S]*?title="([^"]+)"/i, html) ||
        extractOne(/aria-label="(\d+)\s+users forked this repository"/i, html) ||
        findCounterAfterLabel(html, "Forks")
    ),
    canonicalUrl:
      extractOne(/<meta property="og:url" content="([^"]+)"/i, html) ||
      extractOne(/<link rel="canonical" href="([^"]+)"/i, html)
  };
}
