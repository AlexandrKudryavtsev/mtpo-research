import { replaceOnce } from "./helpers.js";

function renamePackageHeaderClass(html) {
  return replaceOnce(
    html,
    /class="package-header__name"/i,
    'class="package-header__title"'
  );
}

function changeSummaryTag(html) {
  return replaceOnce(
    html,
    /<p class="package-description__summary">([\s\S]*?)<\/p>/i,
    (_match, content) =>
      `<div class="package-description__summary"><span>${content}</span></div>`
  );
}

function renameMaintainerClass(html) {
  return replaceOnce(
    html,
    /class="sidebar-section__maintainer"/i,
    'class="sidebar-section__owner"'
  );
}

function removeCanonicalLink(html) {
  return replaceOnce(
    html,
    /\s*<link rel="canonical" href="[^"]+"[^>]*>/i,
    ""
  );
}

function renamePackageDateClass(html) {
  return replaceOnce(
    html,
    /class="package-header__date"/i,
    'class="package-header__release-date"'
  );
}

function removeOgDescriptionMeta(html) {
  return replaceOnce(
    html,
    /\s*<meta property="og:description" content="[^"]*"\s*\/?>/i,
    ""
  );
}

export const pypiMutations = [
  {
    id: "pypi_rename_package_header_class",
    description: "Renames the package header title class.",
    apply: renamePackageHeaderClass
  },
  {
    id: "pypi_change_summary_tag",
    description: "Changes the summary element tag from p to div.",
    apply: changeSummaryTag
  },
  {
    id: "pypi_rename_maintainer_class",
    description: "Renames the maintainer block class.",
    apply: renameMaintainerClass
  },
  {
    id: "pypi_remove_canonical_link",
    description: "Removes the canonical link tag from the head.",
    apply: removeCanonicalLink
  },
  {
    id: "pypi_rename_release_date_class",
    description: "Renames the package release date class.",
    apply: renamePackageDateClass
  },
  {
    id: "pypi_remove_og_description",
    description: "Removes the Open Graph description meta tag.",
    apply: removeOgDescriptionMeta
  }
];
