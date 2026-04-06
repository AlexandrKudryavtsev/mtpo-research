export function replaceOnce(html, pattern, replacer) {
  let changed = false;
  const result = html.replace(pattern, (...args) => {
    if (changed) {
      return args[0];
    }
    changed = true;
    return typeof replacer === "function" ? replacer(...args) : replacer;
  });

  return { html: result, changed };
}
