import { normalizeWhitespace } from "./html.js";

function normalizeValue(value) {
  if (Array.isArray(value)) {
    return value.map((item) => normalizeWhitespace(String(item)));
  }
  if (typeof value === "string") {
    return normalizeWhitespace(value);
  }
  return value;
}

export function compareValues(actual, expected) {
  const left = normalizeValue(actual);
  const right = normalizeValue(expected);

  if (Array.isArray(left) && Array.isArray(right)) {
    return JSON.stringify(left) === JSON.stringify(right);
  }

  return left === right;
}

export function evaluate(requiredFields, actual, expected) {
  const mismatches = [];
  const fieldResults = [];
  let matchedFieldCount = 0;
  let missingFieldCount = 0;

  for (const field of requiredFields) {
    const actualValue = actual[field];
    const expectedValue = expected[field];
    const matched = compareValues(actualValue, expectedValue);

    if (matched) {
      matchedFieldCount += 1;
    } else {
      mismatches.push({
        field,
        expected: expectedValue,
        actual: actualValue
      });
    }

    if (actualValue === null || actualValue === undefined) {
      missingFieldCount += 1;
    }

    fieldResults.push({
      field,
      ok: matched,
      expected: expectedValue,
      actual: actualValue
    });
  }

  const requiredFieldCount = requiredFields.length;
  const fieldCoverage =
    requiredFieldCount === 0 ? 1 : matchedFieldCount / requiredFieldCount;
  const degradationLevel =
    fieldCoverage === 1
      ? "none"
      : fieldCoverage >= 0.75
        ? "minor"
        : fieldCoverage >= 0.4
          ? "moderate"
          : fieldCoverage > 0
            ? "severe"
            : "total";

  return {
    ok: mismatches.length === 0,
    requiredFieldCount,
    matchedFieldCount,
    mismatchCount: mismatches.length,
    missingFieldCount,
    fieldCoverage,
    degradationLevel,
    mismatches,
    fieldResults
  };
}
