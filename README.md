# Mutation-Based Robustness Evaluation of Web Parsers

# Authors and contributors

The main contributor is Alexander A. Kudryavtsev, student of SPbPU ICSC.

The advisor and contributor is Vladimir A. Parkhomenko, Senior Lecturer of SPbPU ICSC.

An additional academic contributor is Konstantin A. Turalchuk, Associate Professor, PhD, SPbPU ICSC.

# Introduction

This repository contains the code, local dataset, and experimental artifacts for a study on the robustness of HTML/DOM-oriented web parsers under structural page changes.

The project was prepared during the research work of Alexander A. Kudryavtsev at the Institute of Computer Science and Cybersecurity of Peter the Great St. Petersburg Polytechnic University.

The main idea of the project is simple: the meaning of a web page may stay the same while its HTML structure changes. In practice, this often breaks parsers that depend on rigid selectors, fixed containers, or a small number of metadata fields. To study this problem in a reproducible way, the repository combines a local corpus of saved web pages, structural mutation operators, several parser strategies, and result aggregation scripts.

The current experimental configuration includes:

- 20 locally saved HTML pages;
- 5 platforms: `Wikipedia`, `GitHub`, `Habr`, `PyPI`, `MDN`;
- 4 parser strategies: `fragile`, `intermediate`, `textAnchor`, `resilient`;
- single and double structural mutations of HTML documents;
- baseline, mutation, and benchmark result reports in `JSON` and `CSV`.

The repository stores not only the code, but also the input artifacts and the produced outputs needed to reproduce the experiment locally.

# Instruction

## Prerequisites

The project uses `Node.js` and `npm`.

## STEP 1. Fetch or refresh the local dataset

```bash
npm run dataset:fetch
```

This step downloads or refreshes the locally stored HTML pages listed in `data/sources.json`.

## STEP 2. Generate expected extraction results

```bash
npm run dataset:expected
```

This step produces the expected field values used as reference during the evaluation.

## STEP 3. Run the baseline check

```bash
npm run parsers:check
```

The baseline run checks whether all parser strategies work correctly on the original, non-mutated pages.

## STEP 4. Run the mutation experiment

```bash
npm run mutations:run
```

This is the main experiment. It applies structural mutations to the saved pages and evaluates parser behavior under changed HTML structure.

## STEP 5. Export summary tables

```bash
npm run results:export
```

This step exports the collected results into `CSV` files for further analysis and reporting.

## STEP 6. Run the benchmark block

```bash
npm run benchmark:run
```

This step runs the separate benchmark scenario with repetitions and produces timing, memory, and CPU summaries.

## Parser strategies

The repository compares four strategies with different robustness profiles:

- `fragile` uses exact structural patterns and intentionally depends on rigid HTML structure;
- `intermediate` relaxes some structural constraints and adds a limited number of fallback paths;
- `textAnchor` relies on textual labels, headings, and nearby semantic anchors;
- `resilient` combines semantic signals such as `canonical`, `og:*`, `JSON-LD`, headings, and alternative extraction paths.

## Main outputs

The main experiment produces:

```text
results/baseline.json
results/mutations_detailed.json
results/mutations_detailed.csv
results/mutations_summary.json
results/mutations_summary.csv
```

The benchmark block produces:

```text
results/benchmark_raw.json
results/benchmark_summary.json
results/benchmark_summary.csv
```

## Repository structure

```text
data/
  expected/
  html/
  manifest.json
  schema.json
  sources.json

docs/
  analysis.md
  chapter.md
  pilot.md
  setup.md
  theses.md
  theses_conference.md

results/
  baseline.json
  benchmark_raw.json
  benchmark_summary.csv
  benchmark_summary.json
  mutations_detailed.csv
  mutations_detailed.json
  mutations_summary.csv
  mutations_summary.json

scripts/
  benchmark-parsers.mjs
  export-results.mjs
  fetch-dataset.mjs
  generate-expected.mjs

src/
  mutations/
  parsers/
  runner/
  utils/
```

## Reproducibility note

The repository contains the local HTML corpus, expected extraction results, parser implementations, mutation scripts, experiment runners, and produced result files. This allows the main experiment to be reproduced locally without depending on live external pages during the evaluation stage.

# License

The source code in this repository is distributed under the MIT License, see `LICENSE`.

The input HTML snapshots, page content, and related metadata remain under the original licenses, copyright rules, and terms of use specified by their respective authors, platforms, and source websites. The original source links are listed in `data/sources.json`.

# Warranty

The developed software is a research prototype created for academic purposes.

The authors provide no warranty regarding completeness, correctness, fitness for a particular purpose, or long-term maintenance.

# References

1. `docs/theses_conference.md` - conference theses text describing the final experimental setup and results.
2. `docs/setup.md` - experiment setup and reproduction notes.
3. `data/sources.json` - original source links for the locally saved HTML pages used in the experiments.
4. Maurizio Leotta, Andrea Stocco, Filippo Ricca, Paolo Tonella. Using Multi-Locators to Increase the Robustness of Web Test Cases. ICST 2015. DOI: 10.1109/ICST.2015.7102611.
5. Maurizio Leotta, B. Garcia, Filippo Ricca, Jim Whitehead. Challenges of End-to-End Testing with Selenium WebDriver and How to Face Them: A Survey. ICST 2023. DOI: 10.1109/ICST57152.2023.00039.
6. D. Mao, L. Chen, L. Zhang. An Extensive Study on Cross-Project Predictive Mutation Testing. ICST 2019. DOI: 10.1109/ICST.2019.00025.
7. H. Du, V. K. Palepu, J. A. Jones. To Kill a Mutant: An Empirical Study of Mutation Testing Kills. ISSTA 2023. DOI: 10.1145/3597926.3598090.
