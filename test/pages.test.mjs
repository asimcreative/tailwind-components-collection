// Checks the copy of the site that GitHub Pages publishes (scripts/build-pages.mjs):
// the sign-in and sign-up components are screenshots, not live forms.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, access } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { HtmlValidate } from 'html-validate';
import { buildPages, PASSWORD_INPUT, SOCIAL_SIGN_IN } from '../scripts/build-pages.mjs';
import { loadComponents, REPO_URL, ROOT, SCREENSHOT_ONLY } from '../scripts/lib.mjs';
import { tags } from './helpers.mjs';

const out = await mkdtemp(path.join(os.tmpdir(), 'tcc-pages-'));
after(() => rm(out, { recursive: true, force: true }));
const files = await buildPages(out);
const index = await readFile(path.join(out, 'index.html'), 'utf8');
const components = await loadComponents();
const hidden = components.filter((c) => SCREENSHOT_ONLY[c.slug]);

test('the sign-in and sign-up components are the screenshot-only ones', () => {
  assert.deepEqual(hidden.map((c) => c.file).sort(), ['components/forms/login-form.html', 'components/forms/signup-split.html']);
});

test('no published file has a password field or a social sign-in button', async () => {
  const hits = [];
  for (const file of files.filter((f) => /\.(html|js|css|json|svg)$/.test(f))) {
    const text = await readFile(path.join(out, file), 'utf8');
    if (PASSWORD_INPUT.test(text) || SOCIAL_SIGN_IN.test(text)) hits.push(file);
  }
  assert.deepEqual(hits, []);
});

test('the credential component files are not published, the others are', () => {
  for (const c of components) {
    assert.equal(files.includes(c.file), !SCREENSHOT_ONLY[c.slug], c.file);
  }
  assert.ok(!files.some((f) => /^(test|scripts|src|gallery|node_modules)\//.test(f)), 'only site files are published');
});

test('screenshot-only components show light and dark screenshots and link to their source', async () => {
  for (const c of hidden) {
    const article = new RegExp(`<article id="c-${c.slug}"[\\s\\S]*?</article>`).exec(index)?.[0];
    assert.ok(article, `c-${c.slug} is on the page`);
    assert.ok(article.includes(`href="${REPO_URL}/blob/main/${c.file}"`), `${c.slug} links to its source`);
    assert.doesNotMatch(article, /<form|<input|copy-btn/, `${c.slug} has no live form or copy button`);
    const imgs = tags(article, 'img');
    assert.deepEqual(imgs.map((i) => i.attrs.src), [`docs/components/${c.slug}.webp`, `docs/components/${c.slug}-dark.webp`]);
    for (const img of imgs) {
      assert.match(img.attrs.alt, /^Screenshot of the /);
      await access(path.join(ROOT, img.attrs.src));
    }
  }
});

test('every other component keeps its live preview and copy button', () => {
  for (const c of components.filter((x) => !SCREENSHOT_ONLY[x.slug])) {
    assert.ok(index.includes(`data-copy="c-${c.slug}-code"`), `${c.slug} has a copy button`);
  }
});

test('the published index.html is valid HTML', async () => {
  const report = await new HtmlValidate({ extends: ['html-validate:recommended'] }).validateString(index, 'index.html');
  const messages = report.results.flatMap((r) => r.messages.map((m) => `${m.line}:${m.column} ${m.ruleId} ${m.message}`));
  assert.deepEqual(messages, []);
});
