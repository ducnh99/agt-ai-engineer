import { test } from "node:test";
import assert from "node:assert/strict";
import { validateBackup } from "../src/lib/backup.mjs";
const ids = ["f1", "p1-l1"];
test("backup round trip preserves bilingual notes, progress, and resume position", () => {
  const backup = {
    version: 1,
    completed: { f1: true },
    notes: { f1: "Xác suất · probability\nhttps://example.com" },
    lastLesson: "p1-l1",
  };
  assert.deepEqual(
    validateBackup(JSON.parse(JSON.stringify(backup)), ids),
    backup,
  );
});
test("unsupported or malformed backup cannot replace existing user data", () => {
  for (const backup of [
    null,
    [],
    {},
    { version: 2, completed: {}, notes: {} },
    { version: 1, completed: [], notes: {} },
    { version: 1, completed: {}, notes: null },
  ])
    assert.equal(validateBackup(backup, ids), null);
});
test("unrecognized IDs and incorrect value types do not inflate progress", () => {
  const value = validateBackup(
    {
      version: 1,
      completed: { f1: "true", "p1-l1": true, unknown: true },
      notes: { f1: 123, unknown: "ignored" },
      lastLesson: "unknown",
    },
    ids,
  );
  assert.deepEqual(value, {
    version: 1,
    completed: { "p1-l1": true },
    notes: {},
    lastLesson: null,
  });
});
test("oversized notes are bounded without interpreting HTML", () => {
  const value = validateBackup(
    {
      version: 1,
      completed: {},
      notes: { f1: "x".repeat(25000), "p1-l1": "<script>alert(1)</script>" },
    },
    ids,
  );
  assert.equal(value.notes.f1.length, 20000);
  assert.equal(value.notes["p1-l1"], "<script>alert(1)</script>");
});
