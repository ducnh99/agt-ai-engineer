import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { loadSearchIndex } from '../src/lib/search-loader.mjs';

const read = file => JSON.parse(fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8'));
const documents = [{type:'lesson',id:'python',title:'Python',path:'/python',body:'Variables'}];

test('search retries failures and caches only validated successful responses', async () => {
  const url = '/test-retry.json'; let calls = 0;
  const fetcher = async () => { calls++; return calls === 1 ? {ok:false} : {ok:true,json:async()=>documents}; };
  await assert.rejects(loadSearchIndex(url,{fetcher}));
  assert.deepEqual(await loadSearchIndex(url,{fetcher}),documents);
  assert.deepEqual(await loadSearchIndex(url,{fetcher}),documents);
  assert.equal(calls,2);
  await assert.rejects(loadSearchIndex('/invalid.json',{fetcher:async()=>({ok:true,json:async()=>[{}]})}));
  assert.deepEqual(await loadSearchIndex('/invalid.json',{fetcher:async()=>({ok:true,json:async()=>documents})}),documents);
});

test('aborted search requests remain retryable', async () => {
  const controller = new AbortController(); controller.abort();
  await assert.rejects(loadSearchIndex('/aborted.json',{signal:controller.signal,fetcher:async(_url,{signal})=>{signal.throwIfAborted();}}));
  assert.deepEqual(await loadSearchIndex('/aborted.json',{fetcher:async()=>({ok:true,json:async()=>documents})}),documents);
});

test('hashed search assets contain the complete bilingual search corpus', () => {
  const assets=read('src/data/search-assets.json'), corpus=read('src/data/search-index.json');
  for (const locale of ['en','vi']) {
    const bytes=fs.readFileSync(new URL('../public'+assets[locale].url,import.meta.url));
    assert.equal(bytes.length,assets[locale].bytes);
    assert.equal(createHash('sha256').update(bytes).digest('hex'),assets[locale].sha256);
    assert.ok(assets[locale].url.includes(assets[locale].sha256.slice(0,16)));
    assert.deepEqual(JSON.parse(bytes),corpus[locale]);
  }
});

test('compact progress catalog preserves every lesson and project milestone', () => {
  const catalog=read('src/data/progress-catalog.json');
  assert.deepEqual(catalog.lessonIds,read('src/data/curriculum.json').lessons.map(l=>l.id));
  assert.deepEqual(catalog.projects,read('src/data/projects.json').map(p=>({id:p.id,title:p.title,milestoneIds:p.milestones.map(m=>m.id)})));
});
