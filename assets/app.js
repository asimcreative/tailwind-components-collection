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
        if (status) status.textContent = 'HTML copied to the clipboard';
      },
      function () {
        if (text) text.textContent = 'Press Ctrl+C';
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
