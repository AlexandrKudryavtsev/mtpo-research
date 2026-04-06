import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const ROOT = process.cwd();
const HTML_ROOT = path.join(ROOT, "data", "html");
const EXPECTED_ROOT = path.join(ROOT, "data", "expected");

function decodeHtml(text) {
  return text
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, code) =>
      String.fromCodePoint(Number.parseInt(code, 16))
    )
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function normalizeWhitespace(text) {
  return text
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .replace(/\[\s+/g, "[")
    .replace(/\s+\]/g, "]")
    .trim();
}

function stripTags(html) {
  return normalizeWhitespace(
    decodeHtml(
      html
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .trim()
    )
  );
}

function extractOne(pattern, html) {
  const match = html.match(pattern);
  return match ? stripTags(match[1]) : null;
}

function extractAll(pattern, html) {
  return [...html.matchAll(pattern)]
    .map((match) => stripTags(match[1]))
    .filter(Boolean);
}

function parseJsonLdObjects(html) {
  return [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
    .map((match) => match[1].trim())
    .flatMap((raw) => {
      try {
        const value = JSON.parse(decodeHtml(raw));
        return Array.isArray(value) ? value : [value];
      } catch {
        return [];
      }
    });
}

function findJsonLdByType(html, type) {
  return parseJsonLdObjects(html).find((item) => item?.["@type"] === type) || null;
}

function extractWikipedia(html) {
  const title =
    extractOne(
      /<span class="mw-page-title-main">([\s\S]*?)<\/span>/i,
      html
    ) || extractOne(/<title>([\s\S]*?) - Wikipedia<\/title>/i, html);

  const shortDescription = extractOne(
    /<div class="shortdescription[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
    html
  );

  const bodyMatch = html.match(
    /<div class="mw-content-ltr mw-parser-output"[\s\S]*?>([\s\S]*?)<\/div>\s*<\/div>\s*<\/main>/i
  );
  const bodyHtml = bodyMatch ? bodyMatch[1] : html;

  const paragraphs = extractAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi, bodyHtml).filter(
    (paragraph) => paragraph && paragraph.length > 40
  );

  const sectionHeadings = [
    ...extractAll(
      /<div class="mw-heading[^"]*">\s*<h[2-6][^>]*>([\s\S]*?)<\/h[2-6]>/gi,
      html
    ),
    ...extractAll(
      /<span class="mw-headline"[^>]*>([\s\S]*?)<\/span>/gi,
      html
    )
  ].filter((heading) => heading !== "Contents");

  return {
    pageType: "wikipedia_article",
    title,
    shortDescription,
    firstParagraph: paragraphs[0] || null,
    sectionHeadings,
    canonicalUrl: extractOne(/<link rel="canonical" href="([^"]+)"/i, html)
  };
}

function extractGithub(html) {
  const ogUrl = extractOne(/<meta property="og:url" content="([^"]+)"/i, html);
  const urlParts = ogUrl ? ogUrl.replace("https://github.com/", "").split("/") : [];
  const owner = urlParts[0] || null;
  const repository = urlParts[1] || null;
  const fullName = owner && repository ? `${owner}/${repository}` : null;

  const descriptionRaw = extractOne(
    /<meta property="og:description" content="([^"]+)"/i,
    html
  );
  const description = descriptionRaw
    ? descriptionRaw.replace(/\.\s*Contribute to .*? on GitHub\.$/i, "").trim()
    : null;

  return {
    pageType: "github_repository",
    owner,
    repository,
    fullName,
    description,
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
    canonicalUrl:
      ogUrl || extractOne(/<link rel="canonical" href="([^"]+)"/i, html)
  };
}

function extractHabr(html) {
  const article = findJsonLdByType(html, "Article");
  const about = Array.isArray(article?.about) ? article.about : [];
  const canonicalUrl = extractOne(/<link href="([^"]+)" rel="canonical"/i, html);

  return {
    pageType: "habr_article",
    title:
      article?.headline ||
      extractOne(/<meta property="og:title" content="([^"]+)"/i, html) ||
      extractOne(/<title>([\s\S]*?)\s*\/\s*Хабр<\/title>/i, html),
    summary:
      extractOne(/<meta property="og:description" content="([^"]+)"/i, html) ||
      extractOne(/<meta name="twitter:description" content="([^"]+)"/i, html) ||
      article?.description,
    author: article?.author?.name || null,
    publishedAt: article?.datePublished || null,
    hubs: about.map((item) => stripTags(String(item))).filter(Boolean),
    canonicalUrl
  };
}

function extractPypi(html) {
  const header = extractOne(
    /<h1 class="package-header__name">([\s\S]*?)<\/h1>/i,
    html
  );
  const headerMatch = header?.match(/^(.+?)\s+([0-9][^\s]*)$/);
  const maintainers = [
    ...new Set(
      extractAll(
        /sidebar-section__maintainer[\s\S]*?user-gravatar-text">([\s\S]*?)<\/span>/gi,
        html
      )
    )
  ];

  return {
    pageType: "pypi_package",
    packageName:
      headerMatch?.[1] ||
      extractOne(/<meta property="og:title" content="([^·]+)\s+·\s+PyPI"/i, html) ||
      extractOne(/<title>([^·]+)\s+·\s+PyPI<\/title>/i, html),
    version: headerMatch?.[2] || null,
    summary:
      extractOne(/<p class="package-description__summary">([\s\S]*?)<\/p>/i, html) ||
      extractOne(/<meta property="og:description" content="([^"]+)"/i, html),
    maintainers,
    releaseDate: extractOne(
      /<p class="package-header__date">[\s\S]*?<time datetime="([^"]+)"/i,
      html
    ),
    canonicalUrl: extractOne(/<link rel="canonical" href="([^"]+)"/i, html)
  };
}

function extractMdn(html) {
  const canonicalUrl =
    extractOne(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i, html) ||
    extractOne(/<link[^>]+href="([^"]+)"[^>]+rel="canonical"/i, html);

  return {
    pageType: "mdn_reference",
    title:
      extractOne(/<h1>([\s\S]*?)<\/h1>/i, html) ||
      extractOne(/<meta name="og:title" content="([^"]+)"/i, html) ||
      extractOne(/<title>([\s\S]*?)\s*\|\s*MDN<\/title>/i, html),
    summary:
      extractOne(/<meta name="description" content="([^"]+)"/i, html) ||
      extractOne(/<meta name="og:description" content="([^"]+)"/i, html),
    sectionHeadings: extractAll(
      /<h2 id="[^"]+" class="heading">[\s\S]*?<a class="heading-anchor" href="[^"]+">([\s\S]*?)<\/a><\/h2>/gi,
      html
    ).filter((heading) => heading !== "Help improve MDN"),
    lastModified: extractOne(
      /article-footer__last-modified[\s\S]*?<time datetime="([^"]+)"/i,
      html
    ),
    canonicalUrl
  };
}

const extractors = {
  wikipedia: extractWikipedia,
  github: extractGithub,
  habr: extractHabr,
  pypi: extractPypi,
  mdn: extractMdn
};

async function collectFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const entryPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(entryPath)));
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      files.push(entryPath);
    }
  }

  return files;
}

function toExpectedPath(htmlPath) {
  const relative = path.relative(HTML_ROOT, htmlPath);
  return path.join(EXPECTED_ROOT, relative.replace(/\.html$/i, ".json"));
}

async function main() {
  const htmlFiles = await collectFiles(HTML_ROOT);

  for (const htmlPath of htmlFiles) {
    const html = await readFile(htmlPath, "utf8");
    const relative = path.relative(HTML_ROOT, htmlPath);
    const group = relative.split(path.sep)[0];
    const extract = extractors[group];

    if (!extract) {
      throw new Error(`No extractor registered for group: ${group}`);
    }

    const expectedPath = toExpectedPath(htmlPath);
    await mkdir(path.dirname(expectedPath), { recursive: true });
    await writeFile(
      expectedPath,
      JSON.stringify(
        {
          sourceHtml: path.relative(ROOT, htmlPath),
          generatedAt: new Date().toISOString(),
          ...extract(html)
        },
        null,
        2
      ) + "\n",
      "utf8"
    );
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
