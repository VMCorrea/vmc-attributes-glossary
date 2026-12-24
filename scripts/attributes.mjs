function readable(key) {
  return key.replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/(^| )(\p{L})/gu, (_, space, letter) => space + letter.toUpperCase());
}

export function normalize(text) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[\s.›_-]+/g, "");
}

export function listAttributes(system) {
  const entries = [];
  const ancestors = new Set();

  function visit(value, path, labels) {
    if (typeof value === "function" || ancestors.has(value)) return;
    if (value && typeof value === "object") {
      const children = Object.entries(value);
      if (children.length) {
        ancestors.add(value);
        for (const [key, child] of children) {
          visit(child, path + "." + key, [...labels, readable(key)]);
        }
        ancestors.delete(value);
        return;
      }
    }
    if (labels.length) entries.push({ path, label: labels.join(" › "), search: normalize(path) });
  }

  visit(system, "system", []);
  return entries.sort((a, b) => a.path.localeCompare(b.path));
}
