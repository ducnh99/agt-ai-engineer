import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { zipSync, strToU8 } from 'fflate';

const root = path.resolve(import.meta.dirname, '..');
const read = name => JSON.parse(fs.readFileSync(path.join(root, 'src/data', name), 'utf8'));
const curriculum = read('curriculum.json'), content = read('lesson-content.json');
const projects = read('projects.json'), glossary = read('glossary.json');
const output = path.join(root, 'public/downloads');
fs.mkdirSync(output, { recursive: true });
const writeZip = (name, files) => {
  const archive = zipSync(Object.fromEntries(Object.entries(files).map(([key, value]) => [key, [typeof value === 'string' ? strToU8(value) : value, { mtime: new Date('2026-01-01T00:00:00Z') }]])), { level: 6 });
  fs.writeFileSync(path.join(output, name + '.zip'), archive);
  return { url: `/downloads/${name}.zip`, bytes: archive.length, sha256: crypto.createHash('sha256').update(archive).digest('hex') };
};
const projectDownloads = {};
for (const project of projects) {
  const base = path.join(root, 'public/starters', project.id);
  const files = {};
  function walk(dir, prefix = '') {
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
      const relative = prefix + item.name;
      if (['.venv', '__pycache__', 'reports', 'models', '.git', 'node_modules'].includes(item.name) || item.name.startsWith('.env')) continue;
      if (item.isDirectory()) walk(path.join(dir, item.name), relative + '/');
      else if (item.isFile() && !/(__pycache__|\.sqlite3$|reports\/|models\/)/.test(relative)) files[relative] = new Uint8Array(fs.readFileSync(path.join(dir, item.name)));
    }
  }
  walk(base);
  projectDownloads[project.id] = { ...writeZip(project.id, files), files: Object.keys(files).sort() };
}
const lessonDownloads = {};
for (const lesson of curriculum.lessons) {
  const entry = content[lesson.id];
  const examples = [...entry.sections.map((s, i) => ({ example: s.implementation, prefix: `section-${i + 1}` })), { example: entry.scenario.implementation, prefix: 'application' }].filter(x => x.example);
  if (!examples.length) continue;
  const files = {};
  let instructions = `# ${lesson.title.en}\n${lesson.title.vi}\n\nEach example has separate setup and limitations. Files are learning examples, not an automatically deployed system.\n`;
  for (const { example, prefix } of examples) {
    const filename = example.filename.replaceAll('\\', '/');
    if (filename.startsWith('/') || filename.split('/').includes('..')) throw new Error('Unsafe example filename');
    files[`${prefix}/${filename}`] = example.code + '\n';
    instructions += `\n## ${prefix}/${filename}\n\n${example.setup.en}\n\n${example.setup.vi}\n\n${example.explanation.en}\n\n${example.explanation.vi}\n`;
  }
  files['README.md'] = instructions;
  lessonDownloads[lesson.id] = { ...writeZip(`lesson-${lesson.id}`, files), examples: examples.length };
}
const search = {};
for (const locale of ['en', 'vi']) {
  search[locale] = curriculum.lessons.map(lesson => {
    const entry = content[lesson.id];
    const body = [entry.summary[locale], entry.application[locale], ...entry.sections.flatMap(s => [s.title[locale], s.definition[locale], s.purpose?.[locale], ...s.paragraphs.map(p => p[locale]), ...(s.workedExample || []).map(p => p[locale]), s.implementation?.explanation[locale]]), ...entry.scenario.paragraphs.map(p => p[locale]), entry.scenario.implementation?.explanation[locale]].filter(Boolean).join('\n');
    return { id: lesson.id, type: 'lesson', title: lesson.title[locale], path: `/phases/${lesson.phase}/lessons/${lesson.slug}`, body };
  });
  for (const term of glossary) search[locale].push({ id: term.id, type: 'term', title: term.term, path: `/glossary?term=${term.id}`, body: term.definition[locale] + '\n' + term.example[locale] });
  for (const project of projects) search[locale].push({ id: project.id, type: 'project', title: project.title[locale], path: `/projects/${project.id}`, body: [project.summary[locale], ...project.milestones.flatMap(m => [m.title[locale], ...m.steps.map(s => s[locale]), m.expected[locale]])].join('\n') });
}
const searchOutput = path.join(root, 'public/search');
fs.mkdirSync(searchOutput, { recursive: true });
const searchAssets = {};
for (const [locale, documents] of Object.entries(search)) {
  const bytes = JSON.stringify(documents);
  const hash = crypto.createHash('sha256').update(bytes).digest('hex');
  const filename = locale + '.' + hash.slice(0, 16) + '.json';
  fs.writeFileSync(path.join(searchOutput, filename), bytes);
  searchAssets[locale] = { url: '/search/' + filename, bytes: Buffer.byteLength(bytes), sha256: hash };
}
fs.writeFileSync(path.join(root, 'src/data/search-assets.json'), JSON.stringify(searchAssets, null, 2) + '\n');
const progressCatalog = {
  lessonIds: curriculum.lessons.map(lesson => lesson.id),
  projects: projects.map(project => ({ id: project.id, title: project.title, milestoneIds: project.milestones.map(m => m.id) })),
};
fs.writeFileSync(path.join(root, 'src/data/progress-catalog.json'), JSON.stringify(progressCatalog) + '\n');
fs.writeFileSync(path.join(root, 'src/data/learning-assets.json'), JSON.stringify({ projects: projectDownloads, lessons: lessonDownloads }, null, 2) + '\n');
fs.writeFileSync(path.join(root, 'src/data/search-index.json'), JSON.stringify(search) + '\n');
console.log(`Built ${projects.length} project archives, ${Object.keys(lessonDownloads).length} lesson archives, and bilingual full-content search.`);
