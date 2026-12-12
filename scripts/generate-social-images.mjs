import { createElement as h } from 'react';
import { ImageResponse } from 'next/og.js';
import { readFile, writeFile, mkdir } from 'node:fs/promises';

// Pass a static Inter TTF/WOFF from https://github.com/rsms/inter/releases.
const font = await readFile(process.argv[2]);
await mkdir(new URL('../public/social/', import.meta.url), { recursive: true });
for (const locale of ['en', 'vi']) {
  const text = locale === 'vi' ? 'Học AI Engineering\ntừ nền tảng' : 'Build your path\nto AI Engineering';
  const element = h('div', { style: { width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '64px 72px', fontFamily: 'Inter', color: '#112725', background: 'linear-gradient(120deg, #e1f7eb, #a7e7cc)' } },
    h('div', { style: { display: 'flex', alignItems: 'center', gap: 20 } },
      h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', width: 80, height: 80, borderRadius: 25, background: '#006b55', color: '#fff', fontSize: 54 } }, 'ai'),
      h('div', { style: { display: 'flex', fontSize: 34 } }, 'AI Engineer')),
    h('div', { style: { display: 'flex', whiteSpace: 'pre-wrap', fontSize: 76, lineHeight: 1.12, letterSpacing: -3, maxWidth: 1060 } }, text),
    h('div', { style: { display: 'flex', gap: 14, alignItems: 'center' } },
      ...['Python', 'LLMs', 'RAG', 'Agents', 'Production'].map(label => h('div', { key: label, style: { display: 'flex', background: '#ffffffcf', border: '1px solid #5d9b79', borderRadius: 14, padding: '12px 20px', fontSize: 23 } }, label))));
  const response = new ImageResponse(element, { width: 1200, height: 630, fonts: [{ name: 'Inter', data: font, weight: 600, style: 'normal' }] });
  await writeFile(new URL(`../public/social/${locale}.png`, import.meta.url), Buffer.from(await response.arrayBuffer()));
  console.log(`Created social/${locale}.png`);
}
