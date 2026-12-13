import assert from 'node:assert/strict';
import fs from 'node:fs';
const origin=process.env.SMOKE_BASE_URL || 'http://localhost:3000';
const assets=JSON.parse(fs.readFileSync(new URL('../src/data/search-assets.json',import.meta.url),'utf8'));
const corpus=JSON.parse(fs.readFileSync(new URL('../src/data/search-index.json',import.meta.url),'utf8'));
for(const locale of ['en','vi']) {
  const html=await (await fetch(`${origin}/${locale}/search`)).text();
  assert.ok(Buffer.byteLength(html)<100_000,'Search shell must not embed the full corpus');
  assert.ok(html.includes(assets[locale].url),'Search shell references the current hashed asset');
  const response=await fetch(origin+assets[locale].url);
  assert.equal(response.status,200);
  assert.match(response.headers.get('cache-control'),/max-age=31536000.*immutable/);
  assert.deepEqual(await response.json(),corpus[locale]);
}
console.log('Performance HTTP checks passed: lightweight bilingual search shells, complete hashed indexes, immutable cache.');
