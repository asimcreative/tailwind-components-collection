# Changelog

All notable changes to this project are documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## Unreleased

### Security

- The live demo no longer shows the Sign in form and the Split sign-up page as live forms, so the demo can't be mistaken for a real sign-in page. GitHub Pages now deploys from `.github/workflows/pages.yml`, which runs `scripts/build-pages.mjs`: in that copy the two components are light and dark screenshots (`docs/components/`) with a "View the HTML source" link, and `components/forms/login-form.html` and `components/forms/signup-split.html` are not published. The workflow fails if any published file has a password field or a "Continue with Google" style button. The files, and the local `index.html`, are unchanged.

### Changed

- `renderIndex`, `renderComponent` and `buildIndex` in `scripts/lib.mjs` take a `{ published }` option, and `SCREENSHOT_ONLY` lists the components shown as screenshots.
- New `test/pages.test.mjs` checks the published copy.

### Fixed

- Screen readers announced only the first Copy HTML: later copies set the status region to the same text, so nothing changed and nothing was said. The region is now cleared and set again on every copy. A failed copy (for example when clipboard access is blocked) is announced too, with a hint to press Ctrl+C on the selected code; before, only the button label changed. New `test/copy-status.test.mjs` covers both.

## 1.0.1 - 2026-12-16

### Fixed

- Submitting one of the preview forms in the live gallery (7 forms post to `#`, plus the navbar search) sent the browser to GitHub Pages, which answered with an error page (405 for the POST forms). The gallery script now cancels the submit for forms inside a preview and shows a small "Demo only: this form does not send anything." note in a status region. `method="dialog"` forms still close their dialog, and the copied HTML is unchanged. New tests cover the behaviour.

## 1.0.0 - 2026-12-16

First public release.

### Added

- 45 Tailwind CSS 4 components in 14 categories: hero sections, navigation, features, pricing, testimonials, calls to action, stats, team, blog, content, footers, forms, ecommerce and application UI.
- Dark mode for every component through `dark:` variants.
- Pakistan-focused patterns: PKR pricing, a checkout with cash on delivery, JazzCash and Easypaisa, provinces and cities, and an Urdu right-to-left hero.
- Preview site (`index.html`) with search, category chips, a saved light/dark theme switch, Copy HTML buttons and code blocks, served by GitHub Pages without a build step.
- Build script that assembles the page and compiles a minified `assets/tailwind.css` with the Tailwind CSS 4 CLI, plus a watch mode.
- Tests: html-validate, byte-for-byte freshness checks for the page and the compiled CSS, accessibility and structure checks for every component, and SEO and asset checks for the page.
