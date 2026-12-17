#!/usr/bin/env node
/**
 * Builds the copy of the site that GitHub Pages publishes (see
 * .github/workflows/pages.yml):
 *
 *   node scripts/build-pages.mjs [outDir]     default: _site
 *
 * The sign-in and sign-up components (SCREENSHOT_ONLY in lib.mjs) are shown as
 * screenshots with a link to their source instead of live previews, and their
 * files are not published, so the demo can't be mistaken for a real sign-in
 * page. Everything stays in the repository.
 */
import { cp, mkdir, readdir, readFile, rm, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildIndex, ROOT, SCREENSHOT_ONLY } from './lib.mjs';

/** Matches type="password", type='password' and type=password, any case. */
export const PASSWORD_INPUT = /type\s*=\s*["']?password\b/i;
/** Social sign-in buttons. */
export const SOCIAL_SIGN_IN = /continue with (google|facebook|apple|microsoft|github)/i;

async function filesIn(dir, base = dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await filesIn(full, base)));
    else out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out;
}

export async function buildPages(outDir) {
  const out = path.resolve(outDir);
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });

  const { html, components } = await buildIndex({ published: true });
  await writeFile(path.join(out, 'index.html'), html);
  await writeFile(path.join(out, '.nojekyll'), '');
  for (const dir of ['assets', 'components', 'docs']) {
    await cp(path.join(ROOT, dir), path.join(out, dir), { recursive: true });
  }
  const hidden = components.filter((c) => SCREENSHOT_ONLY[c.slug]);
  for (const c of hidden) await rm(path.join(out, c.file), { force: true });

  const files = await filesIn(out);
  const problems = [];
  for (const file of files) {
    if (!/\.(html|js|css|json|svg)$/.test(file)) continue;
    const text = await readFile(path.join(out, file), 'utf8');
    if (PASSWORD_INPUT.test(text)) problems.push(`${file}: password input`);
    if (SOCIAL_SIGN_IN.test(text)) problems.push(`${file}: social sign-in button`);
  }
  for (const c of hidden) {
    for (const shot of [`docs/components/${c.slug}.webp`, `docs/components/${c.slug}-dark.webp`]) {
      await access(path.join(out, shot)).catch(() => problems.push(`${shot} is missing`));
    }
  }
  if (problems.length) throw new Error(`The published copy is not clean:\n${problems.join('\n')}`);
  return files;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const outDir = process.argv[2] || path.join(ROOT, '_site');
  const files = await buildPages(outDir);
  console.log(`Wrote ${files.length} files to ${outDir}`);
}
