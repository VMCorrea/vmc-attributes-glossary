import test from "node:test";
import assert from "node:assert/strict";
import { listAttributes, normalize } from "../scripts/attributes.mjs";

test("finds readable labels, raw keys and full paths", () => {
  const [entry] = listAttributes({ baseStats: { attributeExample: 0 } });
  assert.equal(entry.label, "Base Stats › Attribute Example");
  assert.equal(entry.path, "system.baseStats.attributeExample");
  for (const query of ["Attribute Example", "attributeExample", entry.path, entry.label, "base stats attr"]) {
    assert.ok(entry.search.includes(normalize(query)));
  }
});

test("preserves distinct paths, nulls, array indices and acronyms", () => {
  const shared = { HPMax: null };
  shared.loop = shared;
  const entries = listAttributes({ allies: [shared], hero: shared });
  assert.deepEqual(entries.map(e => e.path), ["system.allies.0.HPMax", "system.hero.HPMax"]);
  assert.equal(entries[1].label, "Hero › HP Max");
});

test("handles empty systems and accented keys", () => {
  assert.deepEqual(listAttributes({}), []);
  const [entry] = listAttributes({ força_base: false });
  assert.equal(entry.label, "Força Base");
  assert.ok(entry.search.includes(normalize("forca base")));
});
