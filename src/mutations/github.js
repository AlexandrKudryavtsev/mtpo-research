function replaceOnce(html, pattern, replacer) {
  let changed = false;
  const result = html.replace(pattern, (...args) => {
    if (changed) {
      return args[0];
    }
    changed = true;
    return typeof replacer === "function" ? replacer(...args) : replacer;
  });

  return { html: result, changed };
}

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

export const githubMutations = [
  {
    id: "github_remove_og_description",
    description: "Removes the Open Graph description meta tag.",
    apply(html) {
      return removeOgDescriptionMeta(html);
    }
  },
  {
    id: "github_remove_og_url",
    description: "Removes the Open Graph URL meta tag, leaving canonical URL intact.",
    apply(html) {
      return removeOgUrlMeta(html);
    }
  },
  {
    id: "github_rename_stars_counter_id",
    description: "Renames the stars counter element id.",
    apply(html) {
      return renameStarsCounterId(html);
    }
  },
  {
    id: "github_change_stars_counter_tag",
    description: "Changes the stars counter element tag from span to strong.",
    apply(html) {
      return changeStarsCounterTag(html);
    }
  }
];
