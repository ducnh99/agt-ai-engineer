import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveSiteConfig, serializeJsonLd, languageAlternates } from '../src/lib/site.mjs';

test('indexing requires a configured public production origin', () => {
  assert.equal(resolveSiteConfig({ NODE_ENV: 'production' }).indexable, false);
  for (const SITE_URL of ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://[::1]:3000'])
    assert.equal(resolveSiteConfig({ SITE_URL, NODE_ENV: 'production' }).indexable, false);
  assert.equal(resolveSiteConfig({ SITE_URL: 'https://learn.example.com', NODE_ENV: 'production' }).indexable, true);
  assert.equal(resolveSiteConfig({ SITE_URL: 'https://learn.example.com', NODE_ENV: 'production', VERCEL_ENV: 'preview' }).indexable, false);
  assert.equal(resolveSiteConfig({ SITE_URL: 'https://learn.example.com', NODE_ENV: 'production', SEO_NOINDEX: 'true' }).indexable, false);
});

test('site origins reject credentials, paths, query strings, and invalid protocols', () => {
  for (const SITE_URL of ['ftp://learn.example.com', 'https://user:pass@learn.example.com', 'https://learn.example.com/subpath', 'https://learn.example.com?token=secret', 'https://learn.example.com#section'])
    assert.throws(() => resolveSiteConfig({ SITE_URL }));
});

test('alternate languages preserve the exact translated route', () => {
  const path = '/phases/python/lessons/python-first-program';
  const alternates = languageAlternates(path);
  assert.ok(alternates.en.endsWith('/en' + path));
  assert.ok(alternates.vi.endsWith('/vi' + path));
  assert.equal(alternates['x-default'], alternates.en);
});

test('JSON-LD cannot terminate its script element', () => {
  const input = { name: '</script><script>alert(1)</script>' };
  const serialized = serializeJsonLd(input);
  assert.equal(serialized.includes('<'), false);
  assert.deepEqual(JSON.parse(serialized), input);
});
