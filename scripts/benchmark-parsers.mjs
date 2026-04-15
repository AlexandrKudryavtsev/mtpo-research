import { execFile, spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import readline from "node:readline";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const ROOT = process.cwd();
const RESULTS_DIR = path.join(ROOT, "results");
const WORKER_PATH = path.join(ROOT, "src", "runner", "benchmark-worker.mjs");

const STRATEGIES = ["fragile", "intermediate", "textAnchor", "resilient"];
const REPEATS = Number(process.env.BENCHMARK_REPEATS || "25");
const PASSES_PER_REPEAT = Number(process.env.BENCHMARK_PASSES || "6");
const SAMPLE_INTERVAL_MS = Number(process.env.BENCHMARK_SAMPLE_MS || "50");
const T_CRITICAL_95_DF_24 = 2.064;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function mean(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function sampleStandardDeviation(values) {
  if (values.length < 2) {
    return 0;
  }

  const average = mean(values);
  const variance =
    values.reduce((sum, value) => sum + (value - average) ** 2, 0) /
    (values.length - 1);
  return Math.sqrt(variance);
}

function confidenceInterval95(values) {
  const average = mean(values);
  const deviation = sampleStandardDeviation(values);
  const margin =
    values.length < 2
      ? 0
      : T_CRITICAL_95_DF_24 * (deviation / Math.sqrt(values.length));

  return {
    mean: average,
    standardDeviation: deviation,
    lower: average - margin,
    upper: average + margin,
    margin
  };
}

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

async function readProcessUsage(pid) {
  try {
    const { stdout } = await execFileAsync("ps", [
      "-o",
      "pcpu=",
      "-o",
      "rss=",
      "-p",
      String(pid)
    ]);

    const [cpuRaw, rssRaw] = stdout.trim().split(/\s+/);
    return {
      cpuPercent: Number(cpuRaw),
      rssKb: Number(rssRaw)
    };
  } catch {
    return null;
  }
}

async function runSingleBenchmark(strategy, repeat) {
  const child = spawn(
    process.execPath,
    ["--expose-gc", WORKER_PATH, strategy, String(PASSES_PER_REPEAT)],
    {
      cwd: ROOT,
      stdio: ["pipe", "pipe", "inherit"]
    }
  );

  const rl = readline.createInterface({
    input: child.stdout
  });

  const lines = [];
  const messages = [];
  const pendingResolvers = new Map();

  rl.on("line", (line) => {
    lines.push(line);

    try {
      const payload = JSON.parse(line);
      messages.push(payload);
      const resolver = pendingResolvers.get(payload.type);
      if (resolver) {
        resolver(payload);
        pendingResolvers.delete(payload.type);
      }
    } catch {
      // Ignore non-JSON lines.
    }
  });

  function waitForMessage(type) {
    return new Promise((resolve, reject) => {
      const existing = messages.find((payload) => payload.type === type);
      if (existing) {
        resolve(existing);
        return;
      }

      pendingResolvers.set(type, resolve);
      child.once("error", reject);
      child.once("exit", (code) => {
        if (code !== 0) {
          reject(new Error(`Benchmark worker exited early with code ${code}`));
        }
      });
    });
  }

  const readyMessage = await waitForMessage("ready");

  const baselineUsage = await readProcessUsage(child.pid);
  let peakCpuPercent = baselineUsage?.cpuPercent ?? 0;
  let peakRssKb = baselineUsage?.rssKb ?? 0;
  const baselineRssKb = baselineUsage?.rssKb ?? 0;

  await waitForMessage("started");
  const startedAt = process.hrtime.bigint();

  let sampling = true;
  const sampler = (async () => {
    while (sampling) {
      const usage = await readProcessUsage(child.pid);
      if (usage) {
        peakCpuPercent = Math.max(peakCpuPercent, usage.cpuPercent);
        peakRssKb = Math.max(peakRssKb, usage.rssKb);
      }
      await sleep(SAMPLE_INTERVAL_MS);
    }
  })();

  const exitCode = await new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", resolve);
  });

  sampling = false;
  await sampler;
  rl.close();

  if (exitCode !== 0) {
    throw new Error(`Benchmark worker failed with code ${exitCode}`);
  }

  const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
  const resultLine = lines
    .map((line) => {
      try {
        return JSON.parse(line);
      } catch {
        return null;
      }
    })
    .find((payload) => payload?.type === "result");

  if (!resultLine) {
    throw new Error(`Missing benchmark result for strategy ${strategy}`);
  }

  const wallTimeMsPerPass = elapsedMs / PASSES_PER_REPEAT;

  return {
    strategy,
    repeat,
    repeats: REPEATS,
    passesPerRepeat: PASSES_PER_REPEAT,
    workloadCases: readyMessage.workloadSummary.totalCases,
    baselineCases: readyMessage.workloadSummary.baselineCases,
    mutatedCases: readyMessage.workloadSummary.mutatedCases,
    parserRunsPerRepeat: resultLine.parserRuns,
    wallTimeMsTotal: elapsedMs,
    wallTimeMsPerPass,
    baselineRssMb: baselineRssKb / 1024,
    peakRssMb: peakRssKb / 1024,
    peakAdditionalRssMb: (peakRssKb - baselineRssKb) / 1024,
    peakCpuPercent,
    workerWallTimeMs: resultLine.wallTimeMs
  };
}

function buildSummaryRows(rawRows) {
  return STRATEGIES.map((strategy) => {
    const rows = rawRows.filter((item) => item.strategy === strategy);
    const wallStats = confidenceInterval95(rows.map((item) => item.wallTimeMsPerPass));
    const rssStats = confidenceInterval95(rows.map((item) => item.peakAdditionalRssMb));
    const cpuStats = confidenceInterval95(rows.map((item) => item.peakCpuPercent));
    const workloadCases = rows[0]?.workloadCases ?? 0;
    const baselineCases = rows[0]?.baselineCases ?? 0;
    const mutatedCases = rows[0]?.mutatedCases ?? 0;
    const parserRunsPerRepeat = rows[0]?.parserRunsPerRepeat ?? 0;

    return {
      strategy,
      repeats: REPEATS,
      passesPerRepeat: PASSES_PER_REPEAT,
      workloadCases,
      baselineCases,
      mutatedCases,
      parserRunsPerRepeat,
      meanWallTimeMsPerPass: wallStats.mean,
      wallTimeCi95LowerMsPerPass: wallStats.lower,
      wallTimeCi95UpperMsPerPass: wallStats.upper,
      wallTimeStdDevMsPerPass: wallStats.standardDeviation,
      meanPeakAdditionalRssMb: rssStats.mean,
      peakAdditionalRssCi95LowerMb: rssStats.lower,
      peakAdditionalRssCi95UpperMb: rssStats.upper,
      peakAdditionalRssStdDevMb: rssStats.standardDeviation,
      meanPeakCpuPercent: cpuStats.mean,
      peakCpuCi95LowerPercent: cpuStats.lower,
      peakCpuCi95UpperPercent: cpuStats.upper,
      peakCpuStdDevPercent: cpuStats.standardDeviation
    };
  });
}

async function main() {
  const rawRows = [];

  for (const strategy of STRATEGIES) {
    console.log(`Benchmarking ${strategy} (${REPEATS} repeats)...`);
    for (let repeat = 1; repeat <= REPEATS; repeat += 1) {
      const row = await runSingleBenchmark(strategy, repeat);
      rawRows.push(row);
      console.log(
        `${strategy} :: repeat ${repeat}/${REPEATS} :: ${row.wallTimeMsPerPass.toFixed(2)} ms/pass :: +RSS ${row.peakAdditionalRssMb.toFixed(2)} MB :: CPU ${row.peakCpuPercent.toFixed(1)}%`
      );
    }
  }

  const summaryRows = buildSummaryRows(rawRows);

  await mkdir(RESULTS_DIR, { recursive: true });

  await writeFile(
    path.join(RESULTS_DIR, "benchmark_raw.json"),
    JSON.stringify(rawRows, null, 2) + "\n",
    "utf8"
  );
  await writeFile(
    path.join(RESULTS_DIR, "benchmark_summary.json"),
    JSON.stringify(summaryRows, null, 2) + "\n",
    "utf8"
  );

  const csvColumns = [
    "strategy",
    "repeats",
    "passesPerRepeat",
    "workloadCases",
    "baselineCases",
    "mutatedCases",
    "parserRunsPerRepeat",
    "meanWallTimeMsPerPass",
    "wallTimeCi95LowerMsPerPass",
    "wallTimeCi95UpperMsPerPass",
    "meanPeakAdditionalRssMb",
    "peakAdditionalRssCi95LowerMb",
    "peakAdditionalRssCi95UpperMb",
    "meanPeakCpuPercent",
    "peakCpuCi95LowerPercent",
    "peakCpuCi95UpperPercent"
  ];

  await writeFile(
    path.join(RESULTS_DIR, "benchmark_summary.csv"),
    toCsv(summaryRows, csvColumns),
    "utf8"
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
