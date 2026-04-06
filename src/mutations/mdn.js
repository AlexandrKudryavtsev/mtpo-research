import { replaceOnce } from "./helpers.js";

function removeOgDescriptionMeta(html) {
  return replaceOnce(
    html,
    /\s*<meta name="og:description" content="[^"]*"\s*\/?>/i,
    ""
  );
}

function removeCanonicalLink(html) {
  return replaceOnce(
    html,
    /\s*<link rel="canonical" href="[^"]+"[^>]*>/i,
    ""
  );
}

function wrapMainTitle(html) {
  return replaceOnce(
    html,
    /(<h1>)([\s\S]*?)(<\/h1>)/i,
    (_match, open, content, close) =>
      `${open}<span class="mdn-title-shell">${content}</span>${close}`
  );
}

function renameHeadingClass(html) {
  return replaceOnce(
    html,
    /class="heading"/i,
    'class="section-heading"'
  );
}

function renameHeadingAnchorClass(html) {
  return replaceOnce(
    html,
    /class="heading-anchor"/i,
    'class="section-anchor"'
  );
}

function renameLastModifiedClass(html) {
  return replaceOnce(
    html,
    /class="article-footer__last-modified"/i,
    'class="article-footer__updated"'
  );
}

export const mdnMutations = [
  {
    id: "mdn_remove_og_description",
    description: "Removes the Open Graph description meta tag.",
    apply: removeOgDescriptionMeta
  },
  {
    id: "mdn_remove_canonical_link",
    description: "Removes the canonical link tag from the document head.",
    apply: removeCanonicalLink
  },
  {
    id: "mdn_wrap_main_title",
    description: "Wraps the main page title in an extra span container.",
    apply: wrapMainTitle
  },
  {
    id: "mdn_rename_heading_class",
    description: "Renames the class used by second-level headings.",
    apply: renameHeadingClass
  },
  {
    id: "mdn_rename_heading_anchor_class",
    description: "Renames the class used by heading anchors.",
    apply: renameHeadingAnchorClass
  },
  {
    id: "mdn_rename_last_modified_class",
    description: "Renames the footer class used for the last-modified block.",
    apply: renameLastModifiedClass
  }
];
