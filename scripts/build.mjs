#!/usr/bin/env node
/**
 * Builds the preview site:
 *   index.html          from gallery/template.html and components/<category>/*.html
 *   assets/tailwind.css with the Tailwind CSS 4 CLI (minified)
 *
 *   node scripts/build.mjs           write both files
 *   node scripts/build.mjs --check   fail if either file is out of date (used by npm test)
 *   node scripts/build.mjs --watch   rebuild when a component or the template changes
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { watch } from 'node:fs';
import path from 'node:path';
import { buildIndex, compileCss, INDEX, CSS_OUT, ROOT } from './lib.mjs';

const args = new Set(process.argv.slice(2));

async function read(file) {
  try {
    return await readFile(file, 'utf8');
  } catch {
    return null;
  }
}

async function build() {
  const { html, components } = await buildIndex();
  const css = await compileCss();
  return { html, css, components };
}

async function check() {
  const { html, css } = await build();
  const stale = [];
  if ((await read(INDEX)) !== html) stale.push('index.html');
  if ((await read(CSS_OUT)) !== css) stale.push('assets/tailwind.css');
  if (stale.length) {
    console.error(`Out of date: ${stale.join(', ')}. Run "npm run build" and commit the result.`);
    process.exitCode = 1;
    return;
  }
  console.log('index.html and assets/tailwind.css are up to date.');
}

async function write() {
  const started = Date.now();
  const { html, css, components } = await build();
  await mkdir(path.dirname(CSS_OUT), { recursive: true });
  await writeFile(INDEX, html);
  await writeFile(CSS_OUT, css);
  console.log(`Built ${components.length} components, CSS ${(css.length / 1024).toFixed(1)} KB, in ${Date.now() - started} ms.`);
}

if (args.has('--check')) {
  await check();
} else {
  await write();
  if (args.has('--watch')) {
    let timer;
    const again = () => {
      clearTimeout(timer);
      timer = setTimeout(() => write().catch((e) => console.error(e.message)), 150);
    };
    for (const dir of ['components', 'gallery', 'src', 'assets']) {
      watch(path.join(ROOT, dir), { recursive: true }, (event, file) => {
        if (file && !String(file).endsWith('tailwind.css')) again();
      });
    }
    console.log('Watching components/, gallery/, src/ and assets/ ...');
  }
}
