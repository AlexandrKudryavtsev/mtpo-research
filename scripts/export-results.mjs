import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const ROOT = process.cwd();
const RESULTS_DIR = path.join(ROOT, "results");

function escapeCsv(value) {
  const text =
    value === null || value === undefined
      ? ""
      : typeof value === "string"
        ? value
        : JSON.stringify(value);

  if (/[",\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

function toCsv(rows, columns) {
  const header = columns.join(",");
  const body = rows.map((row) =>
    columns.map((column) => escapeCsv(row[column])).join(",")
  );
  return [header, ...body].join("\n") + "\n";
}

async function main() {
  const summary = JSON.parse(
    await readFile(path.join(RESULTS_DIR, "mutations_summary.json"), "utf8")
  );
  const detailed = JSON.parse(
    await readFile(path.join(RESULTS_DIR, "mutations_detailed.json"), "utf8")
  );

  const summaryColumns = [
    "group",
    "parser",
    "mutation",
    "totalRuns",
    "successRuns",
    "failedRuns",
    "successRate"
  ];

  const detailedRows = detailed.map((item) => ({
    group: item.group,
    page: item.page,
    parser: item.parser,
    mutation: item.mutation,
    mutationDescription: item.mutationDescription,
    ok: item.ok,
    mismatchCount: item.mismatchCount,
    mismatchFields: item.mismatches.map((entry) => entry.field).join("; ")
  }));

  const detailedColumns = [
    "group",
    "page",
    "parser",
    "mutation",
    "mutationDescription",
    "ok",
    "mismatchCount",
    "mismatchFields"
  ];

  await mkdir(RESULTS_DIR, { recursive: true });
  await writeFile(
    path.join(RESULTS_DIR, "mutations_summary.csv"),
    toCsv(summary, summaryColumns),
    "utf8"
  );
  await writeFile(
    path.join(RESULTS_DIR, "mutations_detailed.csv"),
    toCsv(detailedRows, detailedColumns),
    "utf8"
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
