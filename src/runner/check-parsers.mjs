import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { parserRegistry } from "../parsers/index.js";
import { evaluate } from "../utils/evaluation.js";

const ROOT = process.cwd();
const EXPECTED_ROOT = path.join(ROOT, "data", "expected");
const RESULTS_ROOT = path.join(ROOT, "results");

async function collectJsonFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const entryPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectJsonFiles(entryPath)));
    } else if (entry.isFile() && entry.name.endsWith(".json")) {
      files.push(entryPath);
    }
  }

  return files;
}

async function main() {
  const schema = JSON.parse(
    await readFile(path.join(ROOT, "data", "schema.json"), "utf8")
  );

  const expectedFiles = await collectJsonFiles(EXPECTED_ROOT);
  const summary = [];

  for (const expectedPath of expectedFiles) {
    const expected = JSON.parse(await readFile(expectedPath, "utf8"));
    const relative = path.relative(EXPECTED_ROOT, expectedPath);
    const [group] = relative.split(path.sep);
    const htmlPath = path.join(ROOT, expected.sourceHtml);
    const html = await readFile(htmlPath, "utf8");

    for (const [parserName, parser] of Object.entries(parserRegistry[group])) {
      const heapBefore = process.memoryUsage().heapUsed;
      const startedAt = process.hrtime.bigint();
      const actual = parser(html);
      const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
      const heapDeltaKb = (process.memoryUsage().heapUsed - heapBefore) / 1024;
      const evaluation = evaluate(schema[group].requiredFields, actual, expected);

      summary.push({
        group,
        page: path.basename(expectedPath, ".json"),
        parser: parserName,
        ok: evaluation.ok,
        requiredFieldCount: evaluation.requiredFieldCount,
        matchedFieldCount: evaluation.matchedFieldCount,
        mismatchCount: evaluation.mismatchCount,
        missingFieldCount: evaluation.missingFieldCount,
        fieldCoverage: evaluation.fieldCoverage,
        degradationLevel: evaluation.degradationLevel,
        durationMs,
        heapDeltaKb,
        mismatches: evaluation.mismatches
      });
    }
  }

  await mkdir(RESULTS_ROOT, { recursive: true });
  const outputPath = path.join(RESULTS_ROOT, "baseline.json");
  await writeFile(outputPath, JSON.stringify(summary, null, 2) + "\n", "utf8");

  for (const item of summary) {
    const status = item.ok
      ? `OK (${item.matchedFieldCount}/${item.requiredFieldCount})`
      : `FAIL (${item.matchedFieldCount}/${item.requiredFieldCount})`;
    console.log(
      `${item.group}/${item.page} :: ${item.parser} :: ${status} :: ${item.durationMs.toFixed(3)} ms`
    );
  }

  if (summary.some((item) => !item.ok)) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
