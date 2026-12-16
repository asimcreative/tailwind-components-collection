// The gallery runs on GitHub Pages, which answers a form POST with 405, so
// assets/app.js must stop preview forms from submitting and say it is a demo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { ROOT } from '../scripts/lib.mjs';

const source = await readFile(path.join(ROOT, 'assets', 'app.js'), 'utf8');
const index = await readFile(path.join(ROOT, 'index.html'), 'utf8');

/** Runs app.js against a tiny fake DOM and returns its submit listener. */
function loadSubmitHandler() {
  const listeners = {};
  const document = {
    documentElement: { classList: { contains: () => false, toggle: () => false } },
    getElementById: () => null,
    querySelectorAll: () => [],
    addEventListener: (type, fn) => { listeners[type] = fn; },
    createElement: () => {
      const classes = new Set();
      return {
        attrs: {},
        textContent: '',
        set className(value) { value.split(' ').forEach((c) => classes.add(c)); },
        classList: { contains: (c) => classes.has(c) },
        setAttribute(name, value) { this.attrs[name] = value; },
      };
    },
  };
  vm.runInNewContext(source, { document, window: {}, navigator: {}, localStorage: { setItem() {} }, setTimeout: (fn) => fn(), clearTimeout() {} });
  assert.equal(typeof listeners.submit, 'function', 'app.js does not listen for submit events');
  return listeners.submit;
}

function fakeForm({ method = 'post', inPreview = true } = {}) {
  return {
    inserted: null,
    nextElementSibling: null,
    closest: (selector) => (selector === '.preview' && inPreview ? {} : null),
    getAttribute: (name) => (name === 'method' ? method : null),
    insertAdjacentElement(position, element) {
      this.inserted = { position, element };
      this.nextElementSibling = element;
    },
  };
}

function submit(handler, form) {
  let prevented = false;
  handler({ target: form, preventDefault: () => { prevented = true; } });
  return prevented;
}

test('preview forms with action="#" exist, so the guard is needed', () => {
  const posts = index.match(/<form[^>]*action="#"[^>]*method="post"/g) ?? [];
  assert.ok(posts.length >= 7, `expected the 7 demo POST forms, found ${posts.length}`);
});

test('submitting a preview form is cancelled and shows a demo note', () => {
  const handler = loadSubmitHandler();
  const form = fakeForm();
  assert.equal(submit(handler, form), true);
  assert.equal(form.inserted.position, 'afterend');
  assert.equal(form.inserted.element.attrs.role, 'status');
  assert.match(form.inserted.element.textContent, /Demo only: this form does not send anything/);

  // A second submit reuses the same note instead of adding another one.
  const first = form.inserted.element;
  assert.equal(submit(handler, form), true);
  assert.equal(form.nextElementSibling, first);
});

test('GET search forms in previews are cancelled too, dialogs and other forms are left alone', () => {
  const handler = loadSubmitHandler();
  assert.equal(submit(handler, fakeForm({ method: null })), true);
  assert.equal(submit(handler, fakeForm({ method: 'dialog' })), false);
  assert.equal(submit(handler, fakeForm({ inPreview: false })), false);
});
