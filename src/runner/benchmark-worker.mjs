import process from "node:process";
import { parserRegistry } from "../parsers/index.js";
import {
  loadBenchmarkWorkload,
  summarizeWorkload
} from "./benchmark-workload.mjs";

const strategy = process.argv[2];
const passes = Number(process.argv[3] || "1");

if (!strategy || Number.isNaN(passes) || passes < 1) {
  throw new Error("Usage: node --expose-gc benchmark-worker.mjs <strategy> <passes>");
}

const workload = await loadBenchmarkWorkload();
const workloadSummary = summarizeWorkload(workload);

process.stdout.write(
  `${JSON.stringify({
    type: "ready",
    strategy,
    passes,
    workloadSummary
  })}\n`
);
await new Promise((resolve) => setTimeout(resolve, 50));

if (typeof global.gc === "function") {
  global.gc();
}

process.stdout.write(
  `${JSON.stringify({
    type: "started",
    strategy,
    passes
  })}\n`
);

let parserRuns = 0;
const startedAt = process.hrtime.bigint();

for (let pass = 0; pass < passes; pass += 1) {
  for (const item of workload) {
    parserRegistry[item.group][strategy](item.html);
    parserRuns += 1;
  }
}

const wallTimeMs = Number(process.hrtime.bigint() - startedAt) / 1e6;

process.stdout.write(
  `${JSON.stringify({
    type: "result",
    strategy,
    passes,
    parserRuns,
    wallTimeMs
  })}\n`
);
