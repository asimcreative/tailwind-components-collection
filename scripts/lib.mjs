import { readFile, readdir, mkdtemp, rm } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const COMPONENTS_DIR = path.join(ROOT, 'components');
export const TEMPLATE = path.join(ROOT, 'gallery', 'template.html');
export const INDEX = path.join(ROOT, 'index.html');
export const CSS_IN = path.join(ROOT, 'src', 'tailwind.css');
export const CSS_OUT = path.join(ROOT, 'assets', 'tailwind.css');
export const SITE_URL = 'https://asimcreative.github.io/tailwind-components-collection/';
export const REPO_URL = 'https://github.com/asimcreative/tailwind-components-collection';

/** Categories in page order. The folder name under components/ is the key. */
export const CATEGORIES = [
  { key: 'heroes', title: 'Hero sections' },
  { key: 'navigation', title: 'Navigation' },
  { key: 'features', title: 'Features' },
  { key: 'pricing', title: 'Pricing' },
  { key: 'testimonials', title: 'Testimonials' },
  { key: 'cta', title: 'Call to action' },
  { key: 'stats', title: 'Stats' },
  { key: 'team', title: 'Team' },
  { key: 'blog', title: 'Blog' },
  { key: 'content', title: 'Content' },
  { key: 'footers', title: 'Footers' },
  { key: 'forms', title: 'Forms' },
  { key: 'ecommerce', title: 'Ecommerce' },
  { key: 'app-ui', title: 'Application UI' },
];

/**
 * Credential forms. The published site (scripts/build-pages.mjs) shows a
 * screenshot of these instead of a live preview and does not publish the
 * files, so the demo can't be mistaken for a real sign-in page. The files stay
 * in the repository and in the local index.html.
 */
export const SCREENSHOT_ONLY = {
  'login-form': { width: 1304, height: 652 },
  'signup-split': { width: 1154, height: 553 },
};

const META_RE = /^\s*<!--([\s\S]*?)-->\s*/;

/**
 * Read one component file. The file starts with a metadata comment:
 *
 *   <!--
 *   title: Centered hero
 *   description: One line about what it is for.
 *   -->
 */
export function parseComponent(source, file = 'component') {
  const m = META_RE.exec(source);
  if (!m) throw new Error(`${file}: missing the metadata comment at the top`);
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^\s*([a-z]+)\s*:\s*(.+?)\s*$/i.exec(line);
    if (kv) meta[kv[1].toLowerCase()] = kv[2];
  }
  if (!meta.title) throw new Error(`${file}: metadata needs a title`);
  if (!meta.description) throw new Error(`${file}: metadata needs a description`);
  const html = source.slice(m[0].length).replace(/\s+$/, '');
  if (!html) throw new Error(`${file}: no markup after the metadata`);
  return { title: meta.title, description: meta.description, html };
}

export async function loadComponents() {
  const out = [];
  const folders = await readdir(COMPONENTS_DIR, { withFileTypes: true });
  for (const dirent of folders) {
    if (!dirent.isDirectory()) continue;
    if (!CATEGORIES.some((c) => c.key === dirent.name)) {
      throw new Error(`components/${dirent.name}: unknown category folder`);
    }
  }
  for (const cat of CATEGORIES) {
    let files;
    try {
      files = (await readdir(path.join(COMPONENTS_DIR, cat.key))).filter((f) => f.endsWith('.html')).sort();
    } catch {
      continue;
    }
    for (const file of files) {
      const rel = `components/${cat.key}/${file}`;
      const source = await readFile(path.join(COMPONENTS_DIR, cat.key, file), 'utf8');
      const parsed = parseComponent(source, rel);
      out.push({ ...parsed, slug: file.replace(/\.html$/, ''), category: cat.key, file: rel });
    }
  }
  return out;
}

export function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Indent markup for readable page source, but never inside <pre>: the code
 * blocks must stay byte for byte what the Copy HTML button puts on the clipboard.
 */
function indent(text, spaces) {
  const pad = ' '.repeat(spaces);
  let inPre = false;
  return text
    .split('\n')
    .map((l) => {
      const keep = inPre;
      if (/<pre[\s>]/.test(l)) inPre = true;
      if (l.includes('</pre>')) inPre = false;
      if (keep) return l;
      return l.trim() ? pad + l : '';
    })
    .join('\n');
}

export function renderComponent(c, { published = false } = {}) {
  const id = `c-${c.slug}`;
  if (published && SCREENSHOT_ONLY[c.slug]) return renderScreenshot(c);
  return `<article id="${id}" class="component scroll-mt-24 rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900" data-title="${escapeHtml(c.title.toLowerCase())} ${escapeHtml(c.category)}" aria-labelledby="${id}-title">
  <header class="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 p-4 sm:px-6 dark:border-slate-800">
    <div class="min-w-0">
      <h3 id="${id}-title" class="text-base font-semibold text-slate-900 dark:text-white"><a href="#${id}" class="hover:underline">${escapeHtml(c.title)}</a></h3>
      <p class="mt-1 text-sm text-slate-600 dark:text-slate-400">${escapeHtml(c.description)}</p>
    </div>
    <button type="button" class="copy-btn inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700" data-copy="${id}-code">
      <svg class="size-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M7 3.5A1.5 1.5 0 0 1 8.5 2h6A1.5 1.5 0 0 1 16 3.5v9a1.5 1.5 0 0 1-1.5 1.5h-6A1.5 1.5 0 0 1 7 12.5v-9Z"/><path d="M4 6.5A1.5 1.5 0 0 1 5.5 5H6v8a2 2 0 0 0 2 2h6v.5a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 4 15.5v-9Z"/></svg>
      <span class="copy-label">Copy HTML</span>
    </button>
  </header>
  <div class="preview relative overflow-x-auto bg-slate-50 p-4 sm:p-6 dark:bg-slate-950">
${indent(c.html, 4)}
  </div>
  <details class="border-t border-slate-200 dark:border-slate-800">
    <summary class="cursor-pointer px-4 py-3 text-sm font-medium text-slate-700 hover:text-indigo-600 sm:px-6 dark:text-slate-300 dark:hover:text-indigo-400">Show code</summary>
    <pre class="max-h-[32rem] overflow-auto bg-slate-950 p-4 text-xs leading-relaxed text-slate-100 sm:px-6"><code id="${id}-code">${escapeHtml(c.html)}</code></pre>
  </details>
</article>`;
}

/** A component shown as a screenshot, light and dark, with a link to its source. */
function renderScreenshot(c) {
  const id = `c-${c.slug}`;
  const { width, height } = SCREENSHOT_ONLY[c.slug];
  const alt = `Screenshot of the ${escapeHtml(c.title)} component`;
  return `<article id="${id}" class="component scroll-mt-24 rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900" data-title="${escapeHtml(c.title.toLowerCase())} ${escapeHtml(c.category)}" aria-labelledby="${id}-title">
  <header class="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 p-4 sm:px-6 dark:border-slate-800">
    <div class="min-w-0">
      <h3 id="${id}-title" class="text-base font-semibold text-slate-900 dark:text-white"><a href="#${id}" class="hover:underline">${escapeHtml(c.title)}</a></h3>
      <p class="mt-1 text-sm text-slate-600 dark:text-slate-400">${escapeHtml(c.description)}</p>
    </div>
    <a href="${REPO_URL}/blob/main/${c.file}" class="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">View the HTML source</a>
  </header>
  <figure class="bg-slate-50 p-4 sm:p-6 dark:bg-slate-950">
    <img src="docs/components/${c.slug}.webp" alt="${alt}" width="${width}" height="${height}" loading="lazy" class="mx-auto block h-auto max-w-full rounded-2xl dark:hidden">
    <img src="docs/components/${c.slug}-dark.webp" alt="${alt}" width="${width}" height="${height}" loading="lazy" class="mx-auto hidden h-auto max-w-full rounded-2xl dark:block">
    <figcaption class="mt-4 text-center text-sm text-slate-600 dark:text-slate-400">Shown as a screenshot so it can't be mistaken for a real sign-in page. Download the repository or open <code>${escapeHtml(c.file)}</code> locally to try it.</figcaption>
  </figure>
</article>`;
}

export function renderIndex(template, components, { published = false } = {}) {
  const used = CATEGORIES.filter((cat) => components.some((c) => c.category === cat.key));
  const nav = used
    .map(
      (cat) =>
        `<li><a href="#cat-${cat.key}" class="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1 text-sm text-slate-700 hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-400 dark:hover:text-indigo-400">${escapeHtml(cat.title)} <span class="text-slate-400 dark:text-slate-500">${components.filter((c) => c.category === cat.key).length}</span></a></li>`
    )
    .join('\n          ');
  const sections = used
    .map((cat) => {
      const items = components.filter((c) => c.category === cat.key).map((c) => renderComponent(c, { published })).join('\n\n');
      return `<section id="cat-${cat.key}" class="category scroll-mt-24" aria-labelledby="cat-${cat.key}-title">
  <h2 id="cat-${cat.key}-title" class="mb-6 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">${escapeHtml(cat.title)}</h2>
  <div class="space-y-10">
${indent(items, 4)}
  </div>
</section>`;
    })
    .join('\n\n');
  const fill = { COUNT: String(components.length), NAV: nav, SECTIONS: indent(sections, 6), CATEGORY_COUNT: String(used.length) };
  return template.replace(/\{\{([A-Z_]+)\}\}/g, (m, key) => {
    if (!(key in fill)) throw new Error(`Unknown template placeholder ${m}`);
    return fill[key];
  });
}

export async function buildIndex({ published = false } = {}) {
  const [template, components] = await Promise.all([readFile(TEMPLATE, 'utf8'), loadComponents()]);
  return { html: renderIndex(template, components, { published }), components };
}

/** Run the Tailwind CLI and return the compiled CSS. */
export async function compileCss() {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'tcc-css-'));
  const out = path.join(dir, 'tailwind.css');
  const cli = path.join(ROOT, 'node_modules', '@tailwindcss', 'cli', 'dist', 'index.mjs');
  try {
    await new Promise((resolve, reject) => {
      const child = spawn(process.execPath, [cli, '-i', CSS_IN, '-o', out, '--minify'], { cwd: ROOT, stdio: ['ignore', 'ignore', 'pipe'] });
      let err = '';
      child.stderr.on('data', (d) => (err += d));
      child.on('error', reject);
      child.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`Tailwind CLI failed (${code}):\n${err}`))));
    });
    const css = await readFile(out, 'utf8');
    return css.endsWith('\n') ? css : `${css}\n`;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
