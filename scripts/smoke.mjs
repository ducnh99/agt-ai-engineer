import fs from "node:fs";
import assert from "node:assert/strict";
const data = JSON.parse(
  fs.readFileSync(
    new URL("../src/data/curriculum.json", import.meta.url),
    "utf8",
  ),
);
const projects=JSON.parse(fs.readFileSync(new URL('../src/data/projects.json',import.meta.url),'utf8'));
const labs=JSON.parse(fs.readFileSync(new URL('../src/data/labs.json',import.meta.url),'utf8'));
const base = "http://localhost:3000";
let checked = 0;
for (const locale of ["vi", "en"]) {
  const paths = [
    `/${locale}`,
    ...["roadmap", "resources", "profile", "progress", "projects", "labs", "glossary", "search"].map(
      (p) => `/${locale}/${p}`,
    ),
    ...projects.map(p=>`/${locale}/projects/${p.id}`),
    ...labs.map(l=>`/${locale}/labs/${l.id}`),
    ...data.phases.map((p) => `/${locale}/phases/${p.slug}`),
    ...data.lessons.map(
      (l) => `/${locale}/phases/${l.phase}/lessons/${l.slug}`,
    ),
  ];
  for (let i = 0; i < paths.length; i += 6)
    await Promise.all(
      paths.slice(i, i + 6).map(async (path) => {
        const response = await fetch(base + path, {
          signal: AbortSignal.timeout(15000),
        });
        assert.equal(response.status, 200, path);
        const html = await response.text();
        assert.ok(
          html.includes(`<html lang="${locale}"`),
          `${path}: correct server-rendered language`,
        );
        assert.ok(html.includes("main-content"), `${path}: rendered workspace`);
        checked++;
      }),
    );
}
const root = await fetch(base, { redirect: "manual" });
assert.equal(root.status, 307);
assert.equal(root.headers.get("location"), "/en");
for (const path of [
  "/fr",
  "/en/projects/not-a-project",
  "/vi/labs/not-a-lab",
  "/vi/phases/unknown",
  "/en/phases/foundations/lessons/not-a-lesson",
]) {
  const response = await fetch(base + path);
  const html = await response.text();
  assert.ok(
    response.status === 404 || html.includes("Không tìm thấy trang"),
    `${path}: 404 boundary`,
  );
}
console.log(
  `Passed ${checked} localized routes, root redirect, and 5 invalid routes.`,
);
