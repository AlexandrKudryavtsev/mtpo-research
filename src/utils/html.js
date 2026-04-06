export function decodeHtml(text) {
  return text
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, code) =>
      String.fromCodePoint(Number.parseInt(code, 16))
    )
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

export function normalizeWhitespace(text) {
  return text
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .replace(/\[\s+/g, "[")
    .replace(/\s+\]/g, "]")
    .trim();
}

export function stripTags(html) {
  return normalizeWhitespace(
    decodeHtml(
      html
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .trim()
    )
  );
}

export function extractOne(pattern, html) {
  const match = html.match(pattern);
  return match ? stripTags(match[1]) : null;
}

export function extractAll(pattern, html) {
  return [...html.matchAll(pattern)]
    .map((match) => stripTags(match[1]))
    .filter(Boolean);
}

export function parseJsonLdObjects(html) {
  return [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
    .map((match) => match[1].trim())
    .flatMap((raw) => {
      try {
        const value = JSON.parse(decodeHtml(raw));
        return Array.isArray(value) ? value : [value];
      } catch {
        return [];
      }
    });
}

export function findJsonLdByType(html, type) {
  return parseJsonLdObjects(html).find((item) => item?.["@type"] === type) || null;
}
