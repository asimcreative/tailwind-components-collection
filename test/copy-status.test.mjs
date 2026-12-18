// The Copy HTML buttons report the result in the #copy-status live region.
// Screen readers only announce a change, so every copy must clear and reset it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { ROOT } from '../scripts/lib.mjs';

const source = await readFile(path.join(ROOT, 'assets', 'app.js'), 'utf8');

/** Runs app.js against a tiny fake DOM; returns a click() helper and the status writes. */
function setup({ clipboardWorks }) {
  const listeners = {};
  const writes = [];
  const status = {
    _text: '',
    get textContent() { return this._text; },
    set textContent(value) { this._text = value; writes.push(value); },
  };
  const code = { textContent: '<div></div>', closest: () => null };
  const label = { textContent: 'Copy HTML' };
  const button = { getAttribute: () => 'code-1', querySelector: () => label };
  const document = {
    documentElement: { classList: { contains: () => false, toggle: () => false } },
    getElementById: (id) => (id === 'copy-status' ? status : id === 'code-1' ? code : null),
    querySelectorAll: () => [],
    addEventListener: (type, fn) => { listeners[type] = fn; },
    createElement: () => ({ setAttribute() {}, style: {}, select() {} }),
    createRange: () => ({ selectNodeContents() {} }),
    body: { appendChild() {}, removeChild() {} },
    execCommand: () => false,
  };
  const clipboard = { writeText: () => (clipboardWorks ? Promise.resolve() : Promise.reject(new Error('denied'))) };
  vm.runInNewContext(source, {
    document,
    window: { isSecureContext: true, getSelection: () => ({ removeAllRanges() {}, addRange() {} }) },
    navigator: { clipboard },
    localStorage: { setItem() {} },
    setTimeout: (fn) => fn(),
    clearTimeout() {},
    Promise,
  });
  const click = async () => {
    listeners.click({ target: { closest: (selector) => (selector === '.copy-btn' ? button : null) } });
    await new Promise((resolve) => setImmediate(resolve));
  };
  return { click, writes };
}

test('every successful copy is announced again, not only the first', async () => {
  const { click, writes } = setup({ clipboardWorks: true });
  await click();
  await click();
  assert.deepEqual(writes, ['', 'HTML copied to the clipboard', '', 'HTML copied to the clipboard']);
});

test('a failed copy is announced with what to do instead', async () => {
  const { click, writes } = setup({ clipboardWorks: false });
  await click();
  assert.deepEqual(writes, ['', 'Could not copy. The code is selected: press Ctrl+C to copy it.']);
});
