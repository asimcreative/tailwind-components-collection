import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { loadComponents, buildIndex, compileCss, ROOT, SITE_URL, REPO_URL } from '../scripts/lib.mjs';
import { tags, ids, unescapeHtml } from './helpers.mjs';

const index = await readFile(path.join(ROOT, 'index.html'), 'utf8');
const css = await readFile(path.join(ROOT, 'assets', 'tailwind.css'), 'utf8');
const components = await loadComponents();

test('index.html is up to date with the components and template', async () => {
  const { html } = await buildIndex();
  assert.ok(html === index, 'index.html is stale: run "npm run build"');
});

test('assets/tailwind.css is up to date with the Tailwind CLI output', async () => {
  const fresh = await compileCss();
  assert.ok(fresh === css, 'assets/tailwind.css is stale: run "npm run build"');
});

test('compiled CSS is minified Tailwind 4 with class-based dark mode', () => {
  assert.match(css, /^\/\*! tailwindcss v4\./);
  assert.ok(css.split('\n').length < 5, 'CSS is not minified');
  assert.match(css, /:where\(\.dark,\.dark \*\)/);
  for (const cls of ['dark\\:bg-slate-900', 'lg\\:grid-cols-3', 'sr-only', 'has-\\[\\:checked\\]\\:ring-indigo-600']) {
    assert.ok(css.includes(`.${cls}`), `missing .${cls}`);
  }
  assert.doesNotMatch(css, /@import|url\(\s*['"]?https?:/, 'CSS loads remote resources');
});

test('every component is on the page with a copy button and exact code', () => {
  const pageIds = ids(index);
  for (const c of components) {
    const id = `c-${c.slug}`;
    assert.ok(pageIds.includes(id), `${id} missing`);
    assert.ok(index.includes(`data-copy="${id}-code"`), `${id} has no copy button`);
    const m = new RegExp(`<code id="${id}-code">([\\s\\S]*?)</code>`).exec(index);
    assert.ok(m, `${id} has no code block`);
    assert.equal(unescapeHtml(m[1]), c.html, `${id} code block differs from the component`);
  }
});

test('ids on the page are unique and in-page links resolve', () => {
  const all = ids(index);
  const dupes = all.filter((id, i) => all.indexOf(id) !== i);
  assert.deepEqual(dupes, []);
  for (const a of tags(index, 'a')) {
    const href = a.attrs.href;
    if (href.length > 1 && href.startsWith('#')) assert.ok(all.includes(href.slice(1)), `broken anchor ${href}`);
  }
});

test('SEO and social tags', () => {
  const title = /<title>([^<]+)<\/title>/.exec(index)[1];
  assert.ok(title.length <= 70, 'title too long');
  assert.match(title, /Tailwind CSS/);
  const description = /<meta name="description" content="([^"]+)">/.exec(index)[1];
  assert.ok(description.length >= 120 && description.length <= 300, `description length ${description.length}`);
  assert.ok(index.includes(`<link rel="canonical" href="${SITE_URL}">`));
  assert.ok(index.includes(`<meta property="og:url" content="${SITE_URL}">`));
  for (const p of ['og:title', 'og:description', 'og:type', 'og:site_name']) assert.ok(index.includes(`property="${p}"`), p);
  assert.match(index, /<html lang="en"/);
  assert.match(index, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
});

test('footer credits and repository link', () => {
  const footer = /<footer class="border-t[\s\S]*?<\/footer>/.exec(index)[0];
  assert.match(footer, /Built by <a href="https:\/\/www\.asimsaleem\.dev"[^>]*>Asim Saleem<\/a>/);
  assert.ok(footer.includes(`href="${REPO_URL}"`));
});

test('the page only loads local, relative files', async () => {
  const local = [];
  for (const l of tags(index, 'link')) if (l.attrs.rel === 'stylesheet') local.push(l.attrs.href);
  for (const s of tags(index, 'script')) if (s.attrs.src) local.push(s.attrs.src);
  assert.deepEqual(local.sort(), ['assets/app.js', 'assets/tailwind.css']);
  for (const file of local) await access(path.join(ROOT, file));
  assert.doesNotMatch(index, /\s(src|srcset)="(https?:)?\/\//);
  await access(path.join(ROOT, '.nojekyll'));
});

test('site script has the theme switch, copy and search', async () => {
  const js = await readFile(path.join(ROOT, 'assets', 'app.js'), 'utf8');
  assert.match(js, /localStorage\.setItem\('tcc-theme'/);
  assert.match(js, /navigator\.clipboard/);
  assert.match(js, /execCommand\('copy'\)/);
  assert.match(js, /getElementById\('search'\)/);
  assert.match(index, /localStorage\.getItem\('tcc-theme'\)/, 'theme is not set before first paint');
});
