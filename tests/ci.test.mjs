import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parse } from 'yaml';

test('CI validates the application without deployment credentials or paid inference', () => {
  const text = fs.readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
  const workflow = parse(text);
  assert.ok(Object.hasOwn(workflow.on, 'pull_request'));
  assert.equal(workflow.permissions.contents, 'read');
  const job = workflow.jobs.verify;
  for (const command of ['yarn install --frozen-lockfile', 'yarn lint', 'yarn test', 'yarn build'])
    assert.ok(job.steps.some(step => step.run === command));
  assert.ok(job.steps.some(step => step.run?.includes('node scripts/seo-smoke.mjs')));
  assert.ok(job.steps.some(step => step.run?.includes('node scripts/smoke.mjs')));
  assert.equal(text.includes('secrets.'), false);
  const content = JSON.parse(fs.readFileSync(new URL('../src/data/lesson-content.json', import.meta.url), 'utf8'));
  assert.equal(content['prod-cicd'].scenario.implementation.code, text);
});
