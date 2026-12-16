import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadComponents, parseComponent, CATEGORIES } from '../scripts/lib.mjs';
import { tags, ids } from './helpers.mjs';

const components = await loadComponents();

test('there are at least 40 components and every category has some', () => {
  assert.ok(components.length >= 40, `only ${components.length} components`);
  for (const cat of CATEGORIES) {
    assert.ok(components.some((c) => c.category === cat.key), `no components in ${cat.key}`);
  }
});

test('slugs and titles are unique', () => {
  const slugs = components.map((c) => c.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  const titles = components.map((c) => c.title.toLowerCase());
  assert.equal(new Set(titles).size, titles.length);
  for (const c of components) assert.match(c.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, c.file);
});

test('metadata parser', () => {
  const c = parseComponent('<!--\ntitle: A\ndescription: B\n-->\n<div class="dark:bg-black"></div>\n');
  assert.deepEqual(c, { title: 'A', description: 'B', html: '<div class="dark:bg-black"></div>' });
  assert.throws(() => parseComponent('<div></div>', 'x.html'), /missing the metadata/);
  assert.throws(() => parseComponent('<!-- title: A -->\n<div></div>', 'x.html'), /description/);
  assert.throws(() => parseComponent('<!--\ntitle: A\ndescription: B\n-->\n', 'x.html'), /no markup/);
});

for (const c of components) {
  test(`${c.file}`, () => {
    const html = c.html;

    // Dark mode support
    assert.match(html, /\bdark:[a-z]/, 'has no dark: classes');

    // Self-contained: no scripts, inline handlers, inline styles or remote resources
    assert.doesNotMatch(html, /<script/i, 'contains a script');
    assert.doesNotMatch(html, /\son[a-z]+\s*=/i, 'contains an inline event handler');
    assert.doesNotMatch(html, /\sstyle\s*=/i, 'contains a style attribute');
    assert.doesNotMatch(html, /\s(src|srcset|poster|data)\s*=\s*"(https?:)?\/\//i, 'loads a remote resource');
    assert.doesNotMatch(html, /url\(\s*['"]?(https?:)?\/\//i, 'loads a remote resource from CSS');
    for (const a of tags(html, 'a')) {
      assert.ok('href' in a.attrs, `link without href: ${a.raw}`);
      assert.match(a.attrs.href, /^(#|mailto:[\w.+-]+@example\.com$|tel:\+92300\d{7}$)/, `links must be placeholders: ${a.attrs.href}`);
    }

    // ids are prefixed with the slug, so components can sit on one page together
    const own = ids(html);
    for (const id of own) assert.ok(id.startsWith(`${c.slug}-`), `id "${id}" must start with "${c.slug}-"`);
    assert.equal(new Set(own).size, own.length, 'duplicate id');

    // References point at ids that exist in the component
    for (const m of html.matchAll(/\s(for|aria-labelledby|aria-describedby|aria-controls|list)="([^"]+)"/g)) {
      for (const ref of m[2].split(/\s+/)) assert.ok(own.includes(ref), `${m[1]}="${ref}" has no target`);
    }

    // Buttons say what they are
    for (const b of tags(html, 'button')) {
      assert.ok(['button', 'submit', 'reset'].includes(b.attrs.type), `button without a type: ${b.raw}`);
    }

    // Form controls have a label
    for (const name of ['input', 'select', 'textarea']) {
      for (const el of tags(html, name)) {
        if (el.attrs.type === 'hidden') continue;
        const wrapped = /<label\b[^>]*>(?:(?!<\/label>)[\s\S])*$/.test(html.slice(0, el.index));
        const labelled = el.attrs.id && own.includes(el.attrs.id) && html.includes(`for="${el.attrs.id}"`);
        assert.ok(wrapped || labelled || el.attrs['aria-label'], `unlabelled ${name}: ${el.raw.slice(0, 80)}`);
      }
    }

    // Images and SVGs are either decorative or named
    for (const img of tags(html, 'img')) assert.ok('alt' in img.attrs, `img without alt: ${img.raw}`);
    for (const svg of tags(html, 'svg')) {
      const named = svg.attrs.role === 'img' && (svg.attrs['aria-label'] || svg.attrs['aria-labelledby']);
      assert.ok('aria-hidden' in svg.attrs || named, `svg must be aria-hidden or role="img" with a name: ${svg.raw.slice(0, 80)}`);
    }

    // Placeholder contact details only
    assert.doesNotMatch(html.replace(/0300[\s&nbsp;]*0000000|\+923000000000/g, ''), /\b03\d{2}[ -]?\d{7}\b/, 'real-looking phone number');
    for (const m of html.matchAll(/[\w.+-]+@([\w-]+\.)+[a-z]{2,}/gi)) assert.match(m[0], /@example\.com$/, `email ${m[0]}`);
  });
}
