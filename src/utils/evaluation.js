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

  for (const field of requiredFields) {
    if (!compareValues(actual[field], expected[field])) {
      mismatches.push({
        field,
        expected: expected[field],
        actual: actual[field]
      });
    }
  }

  return {
    ok: mismatches.length === 0,
    mismatchCount: mismatches.length,
    mismatches
  };
}
