import assert from 'node:assert/strict';
import fs from 'node:fs';

const base = process.env.TEST_BASE_URL || 'http://localhost:3000';
const data = JSON.parse(fs.readFileSync(new URL('../src/data/curriculum.json', import.meta.url), 'utf8'));
const content = JSON.parse(fs.readFileSync(new URL('../src/data/lesson-content.json', import.meta.url), 'utf8'));
const projects=JSON.parse(fs.readFileSync(new URL('../src/data/projects.json',import.meta.url),'utf8'));
const labs=JSON.parse(fs.readFileSync(new URL('../src/data/labs.json',import.meta.url),'utf8'));
const encode = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;');
const fetchHtml = async path => {
  const response = await fetch(base + path, { headers: { 'User-Agent': 'Googlebot' } });
  assert.equal(response.status, 200, path);
  return response.text();
};
let checked = 0;
for (const locale of ['en','vi']) {
  for (const lesson of data.lessons) {
    const path = `/${locale}/phases/${lesson.phase}/lessons/${lesson.slug}`;
    const html = await fetchHtml(path);
    const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)[1];
    assert.ok(canonical.endsWith(path));
    assert.ok(html.includes('hrefLang="en"'));
    assert.ok(html.includes('hrefLang="vi"'));
    assert.ok(html.includes('hrefLang="x-default"'));
    assert.ok(html.includes('property="og:image"'));
    assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
    assert.ok(html.includes('<meta name="description"'));
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
    assert.ok(graph.some(item => item['@type'] === 'BreadcrumbList'));
    assert.ok(graph.some(item => Array.isArray(item['@type']) && item['@type'].includes('LearningResource')));
    for (const section of content[lesson.id].sections) {
      assert.ok(markup.includes(encode(section.definition[locale])), `${path}: concept is in server HTML, outside RSC payload`);
      assert.ok(markup.includes(encode(section.paragraphs[0][locale])), `${path}: full content is in server HTML`);
    }
    assert.equal((markup.match(/class="reading-chapter/g)||[]).length, content[lesson.id].sections.length+1, `${path}: every chapter rendered`);
    assert.ok(!markup.includes("deck-panel") && !markup.includes("deck-toolbar"), `${path}: no carousel`);
    assert.ok(!/<section[^>]+class="reading-chapter[^>]+hidden/.test(markup), `${path}: no hidden chapter`);
    checked++;
  }
  for (const path of ['/projects','/labs','/glossary',...projects.map(p=>'/projects/'+p.id),...labs.map(l=>'/labs/'+l.id)]) {
    const html=await fetchHtml('/'+locale+path);
    assert.ok(html.includes('rel="canonical" href="'+base+'/'+locale+path+'"'));
    assert.ok(html.includes('hrefLang="x-default"'));
    const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
    const crumbs=graph.find(item=>item['@type']==='BreadcrumbList');
    assert.equal(crumbs.itemListElement.at(-1).item,base+'/'+locale+path);
  }
  const search=await fetchHtml('/'+locale+'/search');
  assert.match(search, /<meta name="robots" content="noindex, follow"/);
  const profile = await fetchHtml(`/${locale}/profile`);
  assert.match(profile, /<meta name="robots" content="noindex, follow"/);
}
const sitemap = await (await fetch(base+'/sitemap.xml')).text();
assert.equal((sitemap.match(/<loc>/g)||[]).length, 2 * (5 + projects.length + labs.length + data.phases.length + data.lessons.length));
assert.equal(sitemap.includes('/profile'), false);
assert.equal(sitemap.includes('/progress'), false);
assert.equal(sitemap.includes('/search'), false);
assert.equal(sitemap.includes('/roadmap'), false);
assert.ok(sitemap.includes('hreflang="vi"'));
for (const locale of ['en','vi']) {
  const image = await fetch(`${base}/social/${locale}.png`);
  assert.equal(image.status,200);
  assert.equal(image.headers.get('content-type'), 'image/png');
  const png = Buffer.from(await image.arrayBuffer());
  assert.equal(png.readUInt32BE(16),1200);
  assert.equal(png.readUInt32BE(20),630);
}
console.log(`SEO passed: ${checked} bilingual lesson pages, server-rendered content, canonical/hreflang, JSON-LD, private-page noindex, sitemap, and social images.`);
