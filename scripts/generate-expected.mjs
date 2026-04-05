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

function stripTags(html) {
  return decodeHtml(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
  )
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .replace(/\[\s+/g, "[")
    .replace(/\s+\]/g, "]")
    .trim();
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

  const canonicalUrl = extractOne(
    /<link rel="canonical" href="([^"]+)"/i,
    html
  );

  return {
    pageType: "wikipedia_article",
    title,
    shortDescription,
    firstParagraph: paragraphs[0] || null,
    sectionHeadings,
    canonicalUrl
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

  const starsDisplay = extractOne(
    /id="repo-stars-counter-star"[\s\S]*?>([\s\S]*?)<\/span>/i,
    html
  );
  const starsExact = extractOne(
    /id="repo-stars-counter-star"[\s\S]*?title="([^"]+)"/i,
    html
  );

  const forksDisplay = extractOne(
    /<a href="\/[^"]+\/forks"[\s\S]*?<strong>([\s\S]*?)<\/strong>/i,
    html
  );
  const forksExact = extractOne(
    /id="repo-network-counter"[\s\S]*?title="([^"]+)"/i,
    html
  );

  const canonicalUrl =
    ogUrl || extractOne(/<link rel="canonical" href="([^"]+)"/i, html);

  return {
    pageType: "github_repository",
    owner,
    repository,
    fullName,
    description,
    starsDisplay,
    starsExact,
    forksDisplay,
    forksExact,
    canonicalUrl
  };
}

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
    const extracted =
      group === "wikipedia" ? extractWikipedia(html) : extractGithub(html);

    const expectedPath = toExpectedPath(htmlPath);
    await mkdir(path.dirname(expectedPath), { recursive: true });
    await writeFile(
      expectedPath,
      JSON.stringify(
        {
          sourceHtml: path.relative(ROOT, htmlPath),
          generatedAt: new Date().toISOString(),
          ...extracted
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
