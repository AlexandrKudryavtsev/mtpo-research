import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data");
const SOURCES_PATH = path.join(DATA_DIR, "sources.json");
const HTML_ROOT = path.join(DATA_DIR, "html");
const MANIFEST_PATH = path.join(DATA_DIR, "manifest.json");

const userAgent =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

async function readSources() {
  const file = await import(`file://${SOURCES_PATH}`, {
    with: { type: "json" }
  });
  return file.default;
}

function buildPaths(entry) {
  const dir = path.join(HTML_ROOT, entry.group);
  return {
    htmlDir: dir,
    htmlPath: path.join(dir, `${entry.id}.html`)
  };
}

async function fetchPage(entry) {
  const response = await fetch(entry.url, {
    headers: {
      "user-agent": userAgent,
      "accept-language": "en-US,en;q=0.9"
    },
    redirect: "follow"
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} for ${entry.url}`);
  }

  const html = await response.text();
  return {
    html,
    finalUrl: response.url
  };
}

async function saveEntry(entry, payload) {
  const paths = buildPaths(entry);
  await mkdir(paths.htmlDir, { recursive: true });
  await writeFile(paths.htmlPath, payload.html, "utf8");

  return {
    id: entry.id,
    group: entry.group,
    url: payload.finalUrl || entry.url,
    htmlFile: path.relative(ROOT, paths.htmlPath)
  };
}

async function main() {
  const sources = await readSources();
  const manifest = [];

  for (const entry of sources) {
    process.stdout.write(`Fetching ${entry.group}/${entry.id} ... `);
    try {
      const payload = await fetchPage(entry);
      const manifestEntry = await saveEntry(entry, payload);
      process.stdout.write("ok\n");
      manifest.push(manifestEntry);
    } catch (error) {
      process.stdout.write(`failed: ${error.message}\n`);
    }
  }

  await writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n", "utf8");

  if (manifest.length !== sources.length) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
