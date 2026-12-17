# Tailwind Components Collection: 45 free Tailwind CSS 4 components with dark mode

Tailwind Components Collection is a free, open-source set of **45 Tailwind CSS 4 components in plain HTML** for web developers, built by [Muhammad Asim Saleem](https://www.asimsaleem.dev), that covers hero sections, navbars, pricing tables, features, testimonials, calls to action, footers, forms, cards, stats, team, blog lists, ecommerce and application UI, all with dark mode, ready to preview live and copy into your project.

**Live demo:** <https://asimcreative.github.io/tailwind-components-collection/>

The sign-in form and the split sign-up page are not published as live previews, so they can't be mistaken for a real sign-in page; the demo shows screenshots instead. Download the repository or open the files locally to try them: [`login-form.html`](components/forms/login-form.html) ([screenshot](docs/components/login-form.webp)) and [`signup-split.html`](components/forms/signup-split.html) ([screenshot](docs/components/signup-split.webp)).

**Get it:** open the demo and press **Copy HTML** on any component, or `git clone https://github.com/asimcreative/tailwind-components-collection.git`.

![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind%20CSS-4-38BDF8?logo=tailwindcss&logoColor=white)
![Components: 45](https://img.shields.io/badge/components-45-4f46e5)
![Dark mode](https://img.shields.io/badge/dark%20mode-yes-111827)
![No JavaScript](https://img.shields.io/badge/components-no%20JavaScript-brightgreen)
[![CI](https://github.com/asimcreative/tailwind-components-collection/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/tailwind-components-collection/actions/workflows/ci.yml)

![Tailwind Components Collection preview page with a how-to panel, category filters and the centered hero component](docs/screenshot.png)

## What is inside

| Category | Components |
| --- | --- |
| **Hero sections** | Centered hero, Hero with email signup, Split hero with illustration, Urdu RTL hero |
| **Navigation** | Simple navbar (mobile menu without JS), Navbar with search and profile, Sidebar navigation, Breadcrumbs, Pagination |
| **Features** | Feature grid with icons, Alternating feature rows, Bento feature grid |
| **Pricing** | Three-tier pricing, PKR pricing plans, Plan comparison table |
| **Testimonials** | Testimonial cards with ratings, Large testimonial quote |
| **Call to action** | Gradient CTA banner, App download CTA |
| **Stats** | Stats row, KPI cards with trends |
| **Team** | Team grid, Team list with bios |
| **Blog** | Blog post cards, Blog article list |
| **Content** | FAQ accordion, Logo cloud |
| **Footers** | Footer with link columns and newsletter, Simple centred footer |
| **Forms** | Contact form, Sign in form, Split sign-up page, Newsletter card |
| **Ecommerce** | Product card, Product grid, Cart with order summary, Checkout for Pakistan (COD, JazzCash, Easypaisa) |
| **Application UI** | Alerts, Buttons, Badges and avatars, Data table, Tabs navigation, Confirm dialog, Empty state, Order tracking steps |

Every component:

- Is **plain HTML with Tailwind CSS 4 utility classes**. Nothing to install except Tailwind itself.
- Supports **dark mode** with `dark:` variants.
- Is **responsive** from 360 px phones to wide screens.
- Needs **no JavaScript**. The mobile menu and the FAQ accordion use `<details>`/`<summary>`; the dialog uses the native `<dialog>` element.
- Uses **no images or icon fonts**. Icons, logos and illustrations are inline SVG; avatars are initials.
- Is **accessible**: labelled form controls, real tables with headers, `aria-current` in navigation, screen reader text for icon buttons, ratings and trends, and visible focus rings.
- Uses **placeholder content** (`example.com` emails, `0300 0000000` phone numbers, `#` links) that you replace with your own.

A few components are made for Pakistani projects, and are just as useful as patterns elsewhere: prices in **PKR**, a checkout with **cash on delivery, JazzCash and Easypaisa**, provinces and cities, and an **Urdu right-to-left** hero with `lang="ur"` and `dir="rtl"`.

## How to use a component

1. Open the [live demo](https://asimcreative.github.io/tailwind-components-collection/) and find a component (use the search box or the category chips).
2. Press **Copy HTML** (or open **Show code**).
3. Paste it into any page of a project that uses Tailwind CSS 4.
4. Replace the text, links and colours. The main colour is `indigo`; a search and replace of `indigo-` with `emerald-`, `sky-` or your brand colour rethemes a component.

You can also copy the files directly from [`components/`](components/), one HTML file per component.

### Dark mode

The components use `dark:` classes. Tailwind 4 turns them on with the `prefers-color-scheme` media query by default, so they follow the visitor's system setting with no extra work.

To control dark mode with a class on `<html>` instead (like the theme switch on the demo page), add this to your main CSS file:

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));
```

### Tailwind CSS versions

The markup is written for **Tailwind CSS 4** (for example `size-*`, `has-[:checked]:`, `text-balance` and the v4 `ring`, `outline` and `shadow` defaults). Most components also work on Tailwind 3.4, but check focus rings and borders if you use them there.

### Forms in Laravel, WordPress or anything else

Forms post to `#` with `method="post"`. Set your own `action`, and add your framework's CSRF field, e.g. `@csrf` in Laravel Blade or `wp_nonce_field()` in WordPress. Field names (`name`, `email`, `phone`, `city`, ...) are already set.

In the live preview the forms do not submit: the gallery script cancels the submit and shows a small "Demo only" note, because GitHub Pages answers a form POST with an error. The HTML you copy is unchanged.

### The confirm dialog

The preview shows the `<dialog>` open. In your page, remove the `open` attribute and the wrapper, then open it with JavaScript:

```html
<button type="button" onclick="document.getElementById('delete-dialog').showModal()">Delete</button>
<dialog id="delete-dialog" class="rounded-2xl p-6 backdrop:bg-slate-900/60">...</dialog>
```

`<form method="dialog">` inside it closes the dialog without extra code.

## Running the preview site locally

```bash
git clone https://github.com/asimcreative/tailwind-components-collection.git
cd tailwind-components-collection
npm install
npm run build     # rebuild index.html and assets/tailwind.css
npm run dev       # rebuild on every change in components/, gallery/ or src/
npm test
```

`index.html` and the compiled `assets/tailwind.css` are committed, so you can open `index.html` straight from the file system with every component live, including the sign-in and sign-up forms.

The live demo is published by `.github/workflows/pages.yml`, which runs `node scripts/build-pages.mjs _site`. That copy shows the sign-in form and the split sign-up page as screenshots from `docs/components/` with a link to their source instead of live previews, leaves their two files out (the Google button in the sign-in screenshot is blurred), and fails if any published file has a password field or a "Continue with Google" style button.

### How it is built

- `components/<category>/<slug>.html`: one component per file. The file starts with a comment holding its `title` and `description`.
- `gallery/template.html`: the page around the components.
- `scripts/build.mjs`: puts the components into the template (preview, copy button and escaped code for each), then runs the Tailwind CSS 4 CLI on `src/tailwind.css` to make a minified `assets/tailwind.css` with only the classes in use.
- `scripts/build-pages.mjs`: the copy of the site for the live demo (see above). The screenshot-only components are listed in `SCREENSHOT_ONLY` in `scripts/lib.mjs`.
- `assets/app.js`: the theme switch (saved in `localStorage`, set before first paint), copy buttons with a fallback for older browsers, and search.

### Tests

`npm test` runs:

- **html-validate** on `index.html` (recommended rules, including the WCAG checks).
- **Freshness checks**: `index.html` and `assets/tailwind.css` must match a fresh build byte for byte, so the committed CSS is never out of date.
- **Component checks** for every file: dark mode classes; no scripts, inline handlers, inline styles or remote resources; placeholder links, emails and phone numbers only; ids prefixed with the component slug; every `for`, `aria-labelledby`, `aria-describedby` and `list` reference resolves; every button has a `type`; every form control has a label; every SVG is decorative or named.
- **Page checks**: each component is on the page with a copy button and a code block that equals the source exactly; unique ids; working anchors; title, description, canonical and Open Graph tags; only local, relative assets; `.nojekyll`; and the theme, copy and search code.
- **Published copy checks**: the copy built by `scripts/build-pages.mjs` has no password field or social sign-in button, leaves out the two credential components, shows their screenshots with a source link, keeps every other component live, and passes html-validate.

## Contributing

New components and fixes are welcome.

1. Add `components/<category>/<slug>.html` with the metadata comment, using ids that start with `<slug>-`.
2. Run `npm run build`, check it in light and dark mode at 360 px and on a desktop, then run `npm test`.
3. Open a pull request with a screenshot.

## FAQ

### Is this free for commercial projects?

Yes. MIT licence: use the components in client work, products and templates.

### Do I need the Tailwind Play CDN or a build step?

Your project needs Tailwind CSS compiled the usual way (Vite, Laravel Mix, the Tailwind CLI or PostCSS). The demo page itself needs nothing: its CSS is already compiled.

### Do the components need JavaScript?

No. The components are HTML and Tailwind classes only: the mobile menu and the FAQ accordion use `<details>`/`<summary>` and the dialog uses the native `<dialog>` element. Only the preview page uses a small script for the theme switch, search and copy buttons.

### Why are there no images?

So nothing breaks, nothing needs a licence and the snippets stay small. Swap in your own `<img>` tags (with `alt` text) where the illustrations are.

### Can I use them with React, Vue or Blade?

Yes. They are plain HTML. For JSX rename `class` to `className` and `for` to `htmlFor`. In Blade, turn repeated cards into a component and loop over your data.

## License

[MIT](LICENSE) © 2026 Muhammad Asim Saleem

Built by [Asim Saleem](https://www.asimsaleem.dev).
