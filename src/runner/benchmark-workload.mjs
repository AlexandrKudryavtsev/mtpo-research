import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { mutationRegistry } from "../mutations/index.js";

const ROOT = process.cwd();
const EXPECTED_ROOT = path.join(ROOT, "data", "expected");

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

function buildScenarios(group) {
  const base = mutationRegistry[group];
  const singles = base.map((mutation) => ({
    id: mutation.id,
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

export async function loadBenchmarkWorkload() {
  const expectedFiles = await collectJsonFiles(EXPECTED_ROOT);
  const workload = [];

  for (const expectedPath of expectedFiles) {
    const expected = JSON.parse(await readFile(expectedPath, "utf8"));
    const relative = path.relative(EXPECTED_ROOT, expectedPath);
    const [group] = relative.split(path.sep);
    const page = path.basename(expectedPath, ".json");
    const html = await readFile(path.join(ROOT, expected.sourceHtml), "utf8");

    workload.push({
      group,
      page,
      scenario: "baseline",
      html
    });

    for (const mutation of buildScenarios(group)) {
      const mutationResult = mutation.apply(html);
      if (!mutationResult.changed) {
        continue;
      }

      workload.push({
        group,
        page,
        scenario: mutation.id,
        html: mutationResult.html
      });
    }
  }

  return workload;
}

export function summarizeWorkload(workload) {
  const summary = {
    totalCases: workload.length,
    baselineCases: 0,
    mutatedCases: 0,
    byGroup: {}
  };

  for (const item of workload) {
    if (item.scenario === "baseline") {
      summary.baselineCases += 1;
    } else {
      summary.mutatedCases += 1;
    }

    summary.byGroup[item.group] ??= {
      totalCases: 0,
      baselineCases: 0,
      mutatedCases: 0
    };

    summary.byGroup[item.group].totalCases += 1;
    if (item.scenario === "baseline") {
      summary.byGroup[item.group].baselineCases += 1;
    } else {
      summary.byGroup[item.group].mutatedCases += 1;
    }
  }

  return summary;
}
