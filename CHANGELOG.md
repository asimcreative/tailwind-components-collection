# Changelog

All notable changes to this project are documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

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
