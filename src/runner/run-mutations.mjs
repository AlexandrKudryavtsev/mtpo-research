import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { mutationRegistry } from "../mutations/index.js";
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
  const detailed = [];
  const aggregateMap = new Map();

  function buildScenarios(group) {
    const base = mutationRegistry[group];
    const singles = base.map((mutation) => ({
      id: mutation.id,
      description: mutation.description,
      apply(html) {
        return mutation.apply(html);
      }
    }));

    const pairs = [];
    for (let index = 0; index < base.length; index += 1) {
      for (let next = index + 1; next < base.length; next += 1) {
        const first = base[index];
        const second = base[next];
        pairs.push({
          id: `${first.id}__then__${second.id}`,
          description: `${first.description} Then ${second.description}`,
          apply(html) {
            const firstResult = first.apply(html);
            if (!firstResult.changed) {
              return { html, changed: false };
            }
            const secondResult = second.apply(firstResult.html);
            return {
              html: secondResult.html,
              changed: firstResult.changed || secondResult.changed
            };
          }
        });
      }
    }

    return [...singles, ...pairs];
  }

  for (const expectedPath of expectedFiles) {
    const expected = JSON.parse(await readFile(expectedPath, "utf8"));
    const relative = path.relative(EXPECTED_ROOT, expectedPath);
    const [group] = relative.split(path.sep);
    const page = path.basename(expectedPath, ".json");
    const html = await readFile(path.join(ROOT, expected.sourceHtml), "utf8");

    for (const mutation of buildScenarios(group)) {
      const mutationResult = mutation.apply(html);
      if (!mutationResult.changed) {
        continue;
      }

      for (const [parserName, parser] of Object.entries(parserRegistry[group])) {
        const heapBefore = process.memoryUsage().heapUsed;
        const startedAt = process.hrtime.bigint();
        const actual = parser(mutationResult.html);
        const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
        const heapDeltaKb = (process.memoryUsage().heapUsed - heapBefore) / 1024;
        const evaluation = evaluate(schema[group].requiredFields, actual, expected);

        detailed.push({
          group,
          page,
          parser: parserName,
          mutation: mutation.id,
          mutationDescription: mutation.description,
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

        const key = `${group}:${parserName}:${mutation.id}`;
        const aggregate = aggregateMap.get(key) || {
          group,
          parser: parserName,
          mutation: mutation.id,
          totalRuns: 0,
          successRuns: 0,
          failedRuns: 0,
          matchedFieldSum: 0,
          requiredFieldSum: 0,
          mismatchCountSum: 0,
          missingFieldSum: 0,
          fieldCoverageSum: 0,
          durationMsSum: 0,
          heapDeltaKbSum: 0,
          degradationNoneRuns: 0,
          degradationMinorRuns: 0,
          degradationModerateRuns: 0,
          degradationSevereRuns: 0,
          degradationTotalRuns: 0
        };

        aggregate.totalRuns += 1;
        if (evaluation.ok) {
          aggregate.successRuns += 1;
        } else {
          aggregate.failedRuns += 1;
        }
        aggregate.matchedFieldSum += evaluation.matchedFieldCount;
        aggregate.requiredFieldSum += evaluation.requiredFieldCount;
        aggregate.mismatchCountSum += evaluation.mismatchCount;
        aggregate.missingFieldSum += evaluation.missingFieldCount;
        aggregate.fieldCoverageSum += evaluation.fieldCoverage;
        aggregate.durationMsSum += durationMs;
        aggregate.heapDeltaKbSum += heapDeltaKb;
        aggregate[
          `degradation${evaluation.degradationLevel[0].toUpperCase()}${evaluation.degradationLevel.slice(1)}Runs`
        ] += 1;

        aggregateMap.set(key, aggregate);
      }
    }
  }

  const aggregate = [...aggregateMap.values()].map((item) => ({
    ...item,
    successRate: item.totalRuns === 0 ? 0 : item.successRuns / item.totalRuns,
    averageFieldCoverage:
      item.totalRuns === 0 ? 0 : item.fieldCoverageSum / item.totalRuns,
    averageMatchedFields:
      item.totalRuns === 0 ? 0 : item.matchedFieldSum / item.totalRuns,
    averageMismatchCount:
      item.totalRuns === 0 ? 0 : item.mismatchCountSum / item.totalRuns,
    averageMissingFieldCount:
      item.totalRuns === 0 ? 0 : item.missingFieldSum / item.totalRuns,
    averageDurationMs:
      item.totalRuns === 0 ? 0 : item.durationMsSum / item.totalRuns,
    averageHeapDeltaKb:
      item.totalRuns === 0 ? 0 : item.heapDeltaKbSum / item.totalRuns
  }));

  await mkdir(RESULTS_ROOT, { recursive: true });
  await writeFile(
    path.join(RESULTS_ROOT, "mutations_detailed.json"),
    JSON.stringify(detailed, null, 2) + "\n",
    "utf8"
  );
  await writeFile(
    path.join(RESULTS_ROOT, "mutations_summary.json"),
    JSON.stringify(aggregate, null, 2) + "\n",
    "utf8"
  );

  for (const item of aggregate) {
    console.log(
      `${item.group} :: ${item.parser} :: ${item.mutation} :: ${item.successRuns}/${item.totalRuns} :: coverage ${item.averageFieldCoverage.toFixed(2)}`
    );
  }

  if (detailed.every((item) => item.ok)) {
    console.log("No parser failed on the current mutation set.");
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
