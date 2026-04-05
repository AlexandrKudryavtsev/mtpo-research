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

function mutateTitleHeadingClass(html) {
  return replaceOnce(
    html,
    /<h1 id="firstHeading" class="firstHeading mw-first-heading">/i,
    '<h1 id="firstHeading" class="page-heading firstHeading mw-first-heading">'
  );
}

function mutateHeadingBlockClass(html) {
  return replaceOnce(
    html,
    /class="mw-heading mw-heading2"/i,
    'class="mw-heading section-heading mw-heading2"'
  );
}

function mutateShortDescriptionClass(html) {
  return replaceOnce(
    html,
    /class="shortdescription nomobile noexcerpt noprint searchaux"/i,
    'class="page-summary shortdescription nomobile noexcerpt noprint searchaux"'
  );
}

function wrapTitleSpan(html) {
  return replaceOnce(
    html,
    /<h1 id="firstHeading" class="firstHeading mw-first-heading"><span class="mw-page-title-main">([\s\S]*?)<\/span><\/h1>/i,
    (_match, titleText) =>
      `<h1 id="firstHeading" class="firstHeading mw-first-heading"><span class="title-shell"><span class="mw-page-title-main">${titleText}</span></span></h1>`
  );
}

function wrapSectionHeading(html) {
  return replaceOnce(
    html,
    /(<div class="mw-heading mw-heading[2-6]">)\s*(<h[2-6] id="[^"]+">[\s\S]*?<\/h[2-6]>)/i,
    (_match, wrapperStart, heading) =>
      `${wrapperStart}<div class="heading-slot">${heading}</div>`
  );
}

function changeShortDescriptionTag(html) {
  return replaceOnce(
    html,
    /<div class="shortdescription([^"]*)"([^>]*)>([\s\S]*?)<\/div>/i,
    (_match, classTail, attrs, content) =>
      `<p class="shortdescription${classTail}"${attrs}><span>${content}</span></p>`
  );
}

export const wikipediaMutations = [
  {
    id: "wiki_title_heading_extra_class",
    description: "Adds an extra class to the main H1 heading.",
    apply(html) {
      return mutateTitleHeadingClass(html);
    }
  },
  {
    id: "wiki_section_heading_extra_class",
    description: "Adds an extra class to section heading wrappers.",
    apply(html) {
      return mutateHeadingBlockClass(html);
    }
  },
  {
    id: "wiki_shortdescription_extra_class",
    description: "Adds an extra class to the short description block.",
    apply(html) {
      return mutateShortDescriptionClass(html);
    }
  },
  {
    id: "wiki_wrap_title_span",
    description: "Wraps the title span in an additional container.",
    apply(html) {
      return wrapTitleSpan(html);
    }
  },
  {
    id: "wiki_wrap_section_heading",
    description: "Wraps the section heading element in an additional container.",
    apply(html) {
      return wrapSectionHeading(html);
    }
  },
  {
    id: "wiki_shortdescription_tag_change",
    description: "Changes the short description block tag from div to p.",
    apply(html) {
      return changeShortDescriptionTag(html);
    }
  }
];
