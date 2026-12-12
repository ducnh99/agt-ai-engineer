import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {unzipSync,strFromU8} from 'fflate';
import {searchContent,normalizeSearch,confusionMetrics,vectorMetrics,estimateBudget,safeArtifactUrl,validatePractice} from '../src/lib/learning.mjs';
import {validateBackup,resetCompletion} from '../src/lib/backup.mjs';
const json=name=>JSON.parse(fs.readFileSync(new URL('../src/data/'+name,import.meta.url),'utf8'));
const projects=json('projects.json'),labs=json('labs.json'),glossary=json('glossary.json'),curriculum=json('curriculum.json'),assets=json('learning-assets.json'),index=json('search-index.json');
const catalog=Object.fromEntries(projects.map(p=>[p.id,p.milestones.map(m=>m.id)]));
test('full-content search finds concepts outside titles and handles Vietnamese accents',()=>{
 const documents=[{id:'1',title:'Python',body:'Bài này giải thích đóng gói.\nDependency injection separates construction from behavior.',path:'/python'}];
 assert.equal(normalizeSearch('Đóng gói'),'dong goi');
 assert.equal(searchContent(documents,'dong goi')[0].id,'1');
 assert.match(searchContent(documents,'dependency injection')[0].snippet,/Dependency injection/);
 assert.deepEqual(searchContent(documents,'unknown dependency'),[]);
 assert.deepEqual(searchContent(documents,'   '),[]);
});
test('threshold counts preserve all observations and undefined precision',()=>{
 const rows=[{actual:true,score:.8},{actual:false,score:.6},{actual:true,score:.4},{actual:false,score:.1}];
 const mid=confusionMetrics(rows,.5);assert.deepEqual([mid.tp,mid.fp,mid.fn,mid.tn],[1,1,1,1]);assert.equal(mid.precision,.5);assert.equal(mid.recall,.5);
 assert.equal(confusionMetrics(rows,1).precision,null);assert.equal(confusionMetrics([],0).recall,null);
});
test('vector zero norms are undefined; budget uses per-million token units',()=>{
 assert.equal(vectorMetrics([0,0],[1,0]).cosine,null);assert.equal(vectorMetrics([1,0],[-1,0]).cosine,-1);
 assert.equal(vectorMetrics([1,0],[0,1]).distance,Math.SQRT2);
 assert.deepEqual(estimateBudget({rate:2,seconds:4,daily:10000,inputTokens:1200,outputTokens:300,inputRate:1,outputRate:4}),{concurrency:8,dailyCost:24});
});
test('practice backup retains only known milestones and safe artifact URLs',()=>{
 const practice={'ticket-classifier':{completed:{data:true,baseline:false,unknown:true},artifactUrl:'javascript:alert(1)'},unknown:{completed:{anything:true}}};
 const normalized=validatePractice(practice,catalog);assert.deepEqual(normalized,{'ticket-classifier':{completed:{data:true},artifactUrl:''}});
 for(const url of ['javascript:alert(1)','data:text/html,x','https://user:pass@example.com','file:///tmp/a'])assert.equal(safeArtifactUrl(url),'');
 assert.equal(safeArtifactUrl('https://example.com/report'),'https://example.com/report');
 const input={version:1,completed:{f1:true},notes:{},lastLesson:'f1',practice};
 const restored=validateBackup(input,['f1'],catalog);assert.deepEqual(restored.practice,normalized);
 assert.deepEqual(resetCompletion(restored),{...restored,completed:{},lastLesson:null});
 const {practice:discard,...old}=input;assert.ok(discard);assert.equal(Object.hasOwn(validateBackup(old,['f1'],catalog),'practice'),false);
});
test('all practice prerequisites, glossary and lab links point to real lessons',()=>{
 const ids=new Set(curriculum.lessons.map(l=>l.id));
 for(const item of [...projects,...labs,...glossary]){
  for(const id of item.prerequisites||item.lessons)assert.ok(ids.has(id),`${item.id}: ${id}`);
  for(const locale of ['en','vi'])assert.ok((item.title?.[locale]||item.term)&&(item.summary?.[locale]||item.description?.[locale]||item.definition?.[locale]));
 }
 for(const locale of ['en','vi']){
  assert.equal(index[locale].filter(d=>d.type==='lesson').length,curriculum.lessons.length);
  for(const l of curriculum.lessons)assert.ok(index[locale].find(d=>d.id===l.id&&d.type==='lesson').body.length>1000);
 }
});
test('download ZIP integrity matches manifest; project tests and synthetic fixtures included',()=>{
 for(const [id,asset] of Object.entries(assets.projects)){
  const bytes=fs.readFileSync(new URL('../public'+asset.url,import.meta.url));assert.equal(bytes.length,asset.bytes);assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),asset.sha256);
  const files=unzipSync(bytes);assert.deepEqual(Object.keys(files).sort(),asset.files);assert.ok(files['README.md']);assert.ok(Object.keys(files).some(f=>f.startsWith('tests/test_')));assert.ok(!Object.keys(files).some(f=>f.includes('__pycache__')||f.endsWith('.sqlite3')));
  if(id==='ticket-classifier'){const csv=strFromU8(files['data/tickets.csv']).trim().split(/\r?\n/);assert.equal(csv.length,73);}
 }
 for(const [id,asset] of Object.entries(assets.lessons)){
  assert.ok(curriculum.lessons.some(l=>l.id===id));const bytes=fs.readFileSync(new URL('../public'+asset.url,import.meta.url));assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),asset.sha256);const files=unzipSync(bytes);assert.ok(files['README.md']);assert.equal(Object.keys(files).length,asset.examples+1);
 }
});
