/* Preview site behaviour: theme switch, copy buttons and search. No dependencies. */
(function () {
  'use strict';

  var root = document.documentElement;

  // Theme switch
  var toggle = document.getElementById('theme-toggle');
  var label = document.getElementById('theme-label');
  function syncTheme() {
    var dark = root.classList.contains('dark');
    if (toggle) toggle.setAttribute('aria-pressed', dark ? 'true' : 'false');
    if (label) label.textContent = dark ? 'Light mode' : 'Dark mode';
  }
  if (toggle) {
    toggle.addEventListener('click', function () {
      var dark = root.classList.toggle('dark');
      try {
        localStorage.setItem('tcc-theme', dark ? 'dark' : 'light');
      } catch (e) {}
      syncTheme();
    });
  }
  syncTheme();

  // Copy buttons
  var status = document.getElementById('copy-status');
  // Clear the live region first: screen readers do not announce a status that
  // is set to the text it already has, so a second copy would be silent.
  function announce(message) {
    if (!status) return;
    status.textContent = '';
    setTimeout(function () {
      status.textContent = message;
    }, 50);
  }
  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) {}
    document.body.removeChild(area);
    return ok ? Promise.resolve() : Promise.reject(new Error('copy failed'));
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        return fallbackCopy(text);
      });
    }
    return fallbackCopy(text);
  }
  document.addEventListener('click', function (event) {
    var button = event.target.closest('.copy-btn');
    if (!button) return;
    var code = document.getElementById(button.getAttribute('data-copy'));
    if (!code) return;
    var text = button.querySelector('.copy-label');
    copy(code.textContent).then(
      function () {
        if (text) text.textContent = 'Copied!';
        announce('HTML copied to the clipboard');
      },
      function () {
        if (text) text.textContent = 'Press Ctrl+C';
        announce('Could not copy. The code is selected: press Ctrl+C to copy it.');
        var details = code.closest('details');
        if (details) details.open = true;
        var range = document.createRange();
        range.selectNodeContents(code);
        var selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
    );
    clearTimeout(button._timer);
    button._timer = setTimeout(function () {
      if (text) text.textContent = 'Copy HTML';
    }, 2000);
  });

  // Demo forms: the previews are static HTML on GitHub Pages, which answers a
  // form POST with 405. Keep every preview form on the page and say it is a demo.
  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (!form || !form.closest || !form.closest('.preview')) return;
    if ((form.getAttribute('method') || '').toLowerCase() === 'dialog') return;
    event.preventDefault();
    var note = form.nextElementSibling;
    if (!note || !note.classList || !note.classList.contains('demo-form-note')) {
      note = document.createElement('p');
      note.className = 'demo-form-note mt-3 inline-block rounded-md bg-amber-100 px-2 py-1 text-xs font-medium text-amber-900';
      note.setAttribute('role', 'status');
      form.insertAdjacentElement('afterend', note);
    }
    // Set the text after the live region exists, so screen readers announce it.
    note.textContent = '';
    setTimeout(function () {
      note.textContent = 'Demo only: this form does not send anything.';
    }, 50);
  });

  // Search
  var search = document.getElementById('search');
  var empty = document.getElementById('no-results');
  var searchStatus = document.getElementById('search-status');
  var items = Array.prototype.slice.call(document.querySelectorAll('.component'));
  var sections = Array.prototype.slice.call(document.querySelectorAll('.category'));
  var timer;
  function filter() {
    var q = search.value.trim().toLowerCase();
    var shown = 0;
    items.forEach(function (item) {
      var match = !q || item.getAttribute('data-title').indexOf(q) !== -1;
      item.hidden = !match;
      if (match) shown += 1;
    });
    sections.forEach(function (section) {
      section.hidden = !section.querySelector('.component:not([hidden])');
    });
    if (empty) empty.classList.toggle('hidden', shown !== 0);
    if (searchStatus) searchStatus.textContent = q ? shown + ' components found' : '';
  }
  if (search) {
    search.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(filter, 120);
    });
  }
})();
