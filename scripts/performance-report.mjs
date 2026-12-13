import fs from 'node:fs';
import path from 'node:path';
import {brotliCompressSync,constants} from 'node:zlib';
const root=path.resolve(import.meta.dirname,'..');
const size=bytes=>({raw:bytes.length,brotli:brotliCompressSync(bytes,{params:{[constants.BROTLI_PARAM_QUALITY]:5}}).length});
const routes=['/en','/vi','/en/phases/python','/en/phases/python/lessons/python-first-program','/en/search','/en/glossary','/en/projects','/en/labs/thresholds','/en/labs/python'];
const report={measurement:'Production HTML/RSC and directly referenced modern-browser assets (nomodule excluded); Brotli quality 5 estimates, not Core Web Vitals.',routes:{}};
for(const route of routes){
 const base=path.join(root,'.next/server/app',route.slice(1));
 if(!fs.existsSync(base+'.html'))throw Error('Build first: '+route);
 const bytes=fs.readFileSync(base+'.html'),html=bytes.toString();
 const scripts=[...new Set([...html.matchAll(/<script\b[^>]*>/g)].map(m=>m[0]).filter(tag=>! /\bnomodule(?:\s|=|>)/i.test(tag)).map(tag=>tag.match(/\bsrc="([^"]+)"/)?.[1]).filter(Boolean).filter(p=>p.startsWith('/_next/')))];
 const javascript=scripts.map(url=>{const file=path.join(root,'.next',new URL(url,'http://localhost').pathname.replace('/_next/',''));return {url,...size(fs.readFileSync(file))};});
 const fonts=[...html.matchAll(/<link\b[^>]*>/g)].map(m=>m[0]).filter(tag=>tag.includes('as="font"')).map(tag=>tag.match(/href="([^"]+)"/)?.[1]).filter(Boolean);
 report.routes[route]={html:size(bytes),rsc:size(fs.readFileSync(base+'.rsc')),initialJavaScript:{files:javascript.length,raw:javascript.reduce((n,x)=>n+x.raw,0),brotli:javascript.reduce((n,x)=>n+x.brotli,0)},fontPreloads:fonts.length,javascript};
}
report.images=Object.fromEntries(['public/social/en.png','public/social/vi.png','src/app/apple-icon.png'].map(file=>[file,fs.statSync(path.join(root,file)).size]));
const output=process.argv[2];
if(output)fs.writeFileSync(path.resolve(root,output),JSON.stringify(report,null,2)+'\n');
console.table(Object.entries(report.routes).map(([route,r])=>({route,htmlKB:(r.html.raw/1024).toFixed(1),rscKB:(r.rsc.raw/1024).toFixed(1),jsKB:(r.initialJavaScript.raw/1024).toFixed(1),jsBrotliKB:(r.initialJavaScript.brotli/1024).toFixed(1),fonts:r.fontPreloads})));
