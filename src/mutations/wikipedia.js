import { replaceOnce } from "./helpers.js";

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

function removeCanonicalLink(html) {
  return replaceOnce(
    html,
    /\s*<link rel="canonical" href="[^"]+"[^>]*>/i,
    ""
  );
}

function renameHeadlineClass(html) {
  return replaceOnce(
    html,
    /class="mw-page-title-main"/i,
    'class="mw-page-title-primary"'
  );
}

export const wikipediaMutations = [
  {
    id: "wiki_title_heading_extra_class",
    description: "Adds an extra class to the main H1 heading.",
    apply: mutateTitleHeadingClass
  },
  {
    id: "wiki_section_heading_extra_class",
    description: "Adds an extra class to section heading wrappers.",
    apply: mutateHeadingBlockClass
  },
  {
    id: "wiki_shortdescription_extra_class",
    description: "Adds an extra class to the short description block.",
    apply: mutateShortDescriptionClass
  },
  {
    id: "wiki_wrap_title_span",
    description: "Wraps the title span in an additional container.",
    apply: wrapTitleSpan
  },
  {
    id: "wiki_wrap_section_heading",
    description: "Wraps the section heading element in an additional container.",
    apply: wrapSectionHeading
  },
  {
    id: "wiki_shortdescription_tag_change",
    description: "Changes the short description block tag from div to p.",
    apply: changeShortDescriptionTag
  },
  {
    id: "wiki_remove_canonical_link",
    description: "Removes the canonical link tag from the document head.",
    apply: removeCanonicalLink
  },
  {
    id: "wiki_rename_title_span_class",
    description: "Renames the title span class used by the main heading.",
    apply: renameHeadlineClass
  }
];
