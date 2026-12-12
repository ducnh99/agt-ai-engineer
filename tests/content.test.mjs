import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { resetCompletion } from "../src/lib/backup.mjs";
const read = (path) =>
  JSON.parse(fs.readFileSync(new URL(path, import.meta.url), "utf8"));
const curriculum = read("../src/data/curriculum.json");
const content = read("../src/data/lesson-content.json");
const sources = read("../src/data/sources.json");

test("every lesson route resolves to bilingual prose and a concrete application", () => {
  const localized = (value) => {
    for (const locale of ["vi", "en"])
      assert.ok(
        typeof value?.[locale] === "string" && value[locale].trim().length > 0,
      );
  };
  for (const lesson of curriculum.lessons) {
    const entry = content[lesson.id];
    assert.ok(entry, lesson.id);
    localized(entry.summary);
    localized(entry.application);
    localized(entry.prerequisite);
    for (const section of entry.sections) {
      localized(section.title);
      localized(section.definition);
      section.paragraphs.forEach(localized);
    }
    localized(entry.scenario.title);
    entry.scenario.paragraphs.forEach(localized);
    for (const id of entry.sources) {
      assert.ok(sources[id], id);
      assert.equal(new URL(sources[id].url).protocol, "https:");
    }
    if (entry.scenario.implementation) {
      const code = entry.scenario.implementation;
      assert.ok(code.code.trim());
      localized(code.setup);
      localized(code.explanation);
    }
  }
  assert.deepEqual(
    Object.keys(content).sort(),
    curriculum.lessons.map((l) => l.id).sort(),
  );
});

test("curriculum progresses from prerequisites and preserves existing progress IDs", () => {
  const ids = curriculum.lessons.map(l => l.id);
  assert.equal(new Set(ids).size, ids.length);
  const slugs = curriculum.lessons.map(l => `${l.phase}/${l.slug}`);
  assert.equal(new Set(slugs).size, slugs.length);
  const counts = curriculum.phases.map(p => curriculum.lessons.filter(l => l.phase === p.slug).length);
  assert.ok(new Set(counts).size > 1);
  for (const p of curriculum.phases) {
    const lessons = curriculum.lessons.filter(l => l.phase === p.slug);
    assert.deepEqual(lessons.map(l => l.order), lessons.map((_, i) => i + 1));
  }
  for (const id of ["f1", "f2", "f3", "f4", "p1-l1", "p1-l2", "p1-l3", "p1-l4", "b3", "b4", "l1", "l4", ...[2,3,4].flatMap(p => [1,2,3,4].map(l => `p${p}-l${l}`))])
    assert.ok(ids.includes(id), `Preserved progress ID: ${id}`);
  assert.ok(ids.indexOf("py-intro") < ids.indexOf("p1-l1"));
  assert.ok(ids.indexOf("py-fastapi") < ids.indexOf("p1-l2"));
  assert.ok(ids.indexOf("py-oop") < ids.indexOf("p1-l1"));
  assert.ok(ids.indexOf("py-design") < ids.indexOf("dl-training"));
  assert.ok(ids.indexOf("ml-pipeline") < ids.indexOf("dl-training"));
  assert.ok(ids.indexOf("dl-training") < ids.indexOf("llm-basics"));
  assert.ok(ids.indexOf("cloud-iam") < ids.indexOf("prod-cicd"));
});

test("obsolete learner widgets and unrelated standalone code are absent from lesson data", () => {
  for (const entry of Object.values(content)) {
    for (const removed of [
      "objectives",
      "practice",
      "criteria",
      "quizzes",
      "example",
      "pitfalls",
    ])
      assert.equal(entry[removed], undefined);
  }
  for (const lesson of curriculum.lessons)
    assert.equal(lesson.duration, undefined);
});

test("resetting completion preserves existing private data and does not mutate input", () => {
  const state = {
    version: 1,
    completed: { f1: true },
    notes: { f1: "An existing note" },
    lastLesson: "f1",
  };
  const result = resetCompletion(state);
  assert.deepEqual(result, {
    version: 1,
    completed: {},
    notes: state.notes,
    lastLesson: null,
  });
  assert.equal(state.completed.f1, true);
  assert.equal(state.lastLesson, "f1");
});
