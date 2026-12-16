/** Tiny regex helpers for the controlled markup in this repo (no parser dependency). */

export function tags(html, name) {
  const re = new RegExp(`<${name}\\b([^>]*)>`, 'gi');
  return [...html.matchAll(re)].map((m) => ({ raw: m[0], attrs: attrs(m[1]), index: m.index }));
}

export function attrs(text) {
  const out = {};
  for (const m of text.matchAll(/([:@\w-]+)(?:\s*=\s*"([^"]*)")?/g)) out[m[1].toLowerCase()] = m[2] ?? '';
  return out;
}

export function ids(html) {
  return [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
}

export function unescapeHtml(s) {
  return s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}
