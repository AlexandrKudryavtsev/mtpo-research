import { replaceOnce } from "./helpers.js";

function removeOgDescriptionMeta(html) {
  return replaceOnce(
    html,
    /\s*<meta property="og:description" content="[^"]*"\s*\/?>/i,
    ""
  );
}

function removeOgUrlMeta(html) {
  return replaceOnce(
    html,
    /\s*<meta property="og:url" content="[^"]*"\s*\/?>/i,
    ""
  );
}

function renameStarsCounterId(html) {
  return replaceOnce(
    html,
    /id="repo-stars-counter-star"/i,
    'id="repo-stars-counter-primary"'
  );
}

function changeStarsCounterTag(html) {
  return replaceOnce(
    html,
    /<span id="repo-stars-counter-star"([^>]*)>([\s\S]*?)<\/span>/i,
    (_match, attrs, content) =>
      `<strong id="repo-stars-counter-star"${attrs}><span>${content}</span></strong>`
  );
}

function removeCanonicalLink(html) {
  return replaceOnce(
    html,
    /\s*<link rel="canonical" href="[^"]+"[^>]*>/i,
    ""
  );
}

function renameForkCounterId(html) {
  return replaceOnce(
    html,
    /id="repo-network-counter"/i,
    'id="repo-network-total"'
  );
}

function renameTwitterDescription(html) {
  return replaceOnce(
    html,
    /<meta name="twitter:description"/i,
    '<meta name="twitter:summary"'
  );
}

export const githubMutations = [
  {
    id: "github_remove_og_description",
    description: "Removes the Open Graph description meta tag.",
    apply: removeOgDescriptionMeta
  },
  {
    id: "github_remove_og_url",
    description: "Removes the Open Graph URL meta tag, leaving canonical URL intact.",
    apply: removeOgUrlMeta
  },
  {
    id: "github_rename_stars_counter_id",
    description: "Renames the stars counter element id.",
    apply: renameStarsCounterId
  },
  {
    id: "github_change_stars_counter_tag",
    description: "Changes the stars counter element tag from span to strong.",
    apply: changeStarsCounterTag
  },
  {
    id: "github_remove_canonical_link",
    description: "Removes the canonical link from the repository page.",
    apply: removeCanonicalLink
  },
  {
    id: "github_rename_forks_counter_id",
    description: "Renames the forks counter id attribute.",
    apply: renameForkCounterId
  },
  {
    id: "github_rename_twitter_description_meta",
    description: "Renames the twitter description meta attribute.",
    apply: renameTwitterDescription
  }
];
