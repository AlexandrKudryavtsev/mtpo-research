import { replaceOnce } from "./helpers.js";

function removeOgDescriptionMeta(html) {
  return replaceOnce(
    html,
    /\s*<meta property="og:description" content="[^"]*"\s*\/?>/i,
    ""
  );
}

function removeCanonicalLink(html) {
  return replaceOnce(
    html,
    /\s*<link href="[^"]+" rel="canonical"[^>]*>/i,
    ""
  );
}

function wrapArticleTitle(html) {
  return replaceOnce(
    html,
    /(<h1[^>]*data-test-id="articleTitle"[^>]*>)([\s\S]*?)(<\/h1>)/i,
    (_match, open, content, close) =>
      `${open}<span class="article-title-shell">${content}</span>${close}`
  );
}

function renameArticleTitleTestId(html) {
  return replaceOnce(
    html,
    /data-test-id="articleTitle"/i,
    'data-test-id="articleHeadline"'
  );
}

function renameHubLinkClass(html) {
  return replaceOnce(
    html,
    /class="tm-publication-hub__link"/i,
    'class="tm-publication-topic__link"'
  );
}

function renameTwitterDescription(html) {
  return replaceOnce(
    html,
    /<meta name="twitter:description"/i,
    '<meta name="twitter:summary"'
  );
}

export const habrMutations = [
  {
    id: "habr_remove_og_description",
    description: "Removes the Open Graph description meta tag.",
    apply: removeOgDescriptionMeta
  },
  {
    id: "habr_remove_canonical_link",
    description: "Removes the canonical link tag from the page head.",
    apply: removeCanonicalLink
  },
  {
    id: "habr_wrap_article_title",
    description: "Wraps the article title content in an extra span container.",
    apply: wrapArticleTitle
  },
  {
    id: "habr_rename_article_title_testid",
    description: "Renames the data-test-id used on the article title heading.",
    apply: renameArticleTitleTestId
  },
  {
    id: "habr_rename_hub_link_class",
    description: "Renames the CSS class used by the publication hub links.",
    apply: renameHubLinkClass
  },
  {
    id: "habr_rename_twitter_description_meta",
    description: "Renames the twitter description meta attribute.",
    apply: renameTwitterDescription
  }
];
