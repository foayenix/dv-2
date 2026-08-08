# Dansville Catering & Event Service — landing page

A static one-page site for Dansville Catering & Event Service (Colchester, UK),
built from the `Danville_Catering_Landing_Page` design export. No framework, no
build step, no dependencies — open `index.html` and it runs.

## Run it locally

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

Opening the file directly with `file://` works too, but a server is closer to
production behaviour for the responsive images.

## Layout

```
index.html               the page
favicon.svg              brand mark
robots.txt
assets/
  css/fonts.css          @font-face rules for the self-hosted webfonts
  css/organic.css        the Organic design system — tokens + components (vendored)
  css/site.css           the page layer, built entirely from those tokens
  fonts/                 Caprasimo + variable Figtree, woff2 (64 KB total)
  js/site.js             progressive enhancement (see below)
  img/                   optimised, responsive photography + social card + touch icon
design/
  organic-design-system.md   the system's own guidance: colour, type, do & don't
  source/                    the original design export, kept for reference
```

`design/source/` holds the export this was built from — the `.dc.html` prototype,
its `support.js` runtime and the untouched photographs. Open the `.dc.html` from
that folder to see the original design; nothing on the live page depends on it.

`assets/css/organic.css` is the design system's stylesheet, vendored unchanged
except for one thing: its `@import` of Google Fonts was replaced by
`assets/css/fonts.css`, which serves the same two families — Caprasimo and
variable Figtree — from `assets/fonts/`. Self-hosting means the page makes no
third-party request at all: nothing to block, nothing to leak, and the fonts
preload in parallel with the CSS instead of after it. If the design system is
retuned upstream, replace `organic.css` and reapply that one edit. To refresh the
fonts, re-fetch
`https://fonts.googleapis.com/css2?family=Caprasimo&family=Figtree:wght@400..700&display=swap`
with a modern browser user-agent and re-point its `src` URLs at `../fonts/`.

Everything in `site.css` is expressed in the system's tokens — `var(--color-*)`,
`var(--font-*)`, `var(--space-*)`, `var(--radius-*)`, `var(--shadow-*)` — with no
raw hex values and no raw px outside the two derived scales at the top of the
file. Retuning the tokens in `organic.css` re-themes the whole page.

## What the JavaScript does

`assets/js/site.js` is optional. With it blocked the page is complete: all copy,
photography, phone and email links work. With it, you also get a shadow under the
header once you scroll, sections that fade up as they enter view (skipped under
`prefers-reduced-motion`), and a lightbox on the gallery. The lightbox's buttons
are created by the script rather than sitting in the markup, so a no-script
visitor is never given a control that does nothing.

## Two deliberate departures from the design export

Both are documented in a comment where they happen, and both are one-line reverts.

1. **Primary button fill.** The design puts cream text on `--color-accent`, which
   measures 3.03:1 — the design system's own readme notes that pair is for chrome
   and large text, not body-size copy, and a button label is body-size. The fill
   steps two places down the same ramp to `--color-accent-700` (5.72:1), keeping
   the terracotta and the light label. With that change the page has **zero
   axe-core violations** at desktop and mobile widths.

2. **The menu board.** It is a square poster, not a photograph; cropping it to the
   gallery's 3:4 tile cut words off the right edge. It is letterboxed on the
   surface tone instead (`.frame-fit`) so the whole board stays readable.

## Photography

Source photographs (1054–1404px wide, ~2.3 MB total) were cropped to fixed
ratios — 4:5 for the hero, 3:4 for the gallery — stripped of EXIF, and emitted
as WebP with JPEG fallbacks at several widths. `<picture>` + `srcset`/`sizes`
means a phone downloads roughly 25–55 KB per photograph instead of the full
originals. The hero is preloaded and marked `fetchpriority="high"`; the gallery
is lazy-loaded.

To regenerate after changing the source images, adapt the crop/resize step to
the new files — originals live in `design/source/uploads/`.

## Before you deploy

1. **Set the domain.** The canonical link, the Open Graph tags and the
   structured data carry a deliberately invalid placeholder so nothing ships
   pointing at someone else's site:

   ```sh
   grep -rl 'REPLACE-ME.example' . --exclude-dir=.git \
     | xargs sed -i 's|https://REPLACE-ME.example|https://your-domain.co.uk|g'
   ```

2. **Check the business details.** Phone (`+447402126431`, shown as
   07402 126431), email (`dansville@yahoo.com`) and the Colchester locality
   come from the design export and appear in the header, the contact panel and
   the JSON-LD `Caterer` block.

3. **Optional:** add a `sitemap.xml` and reference it from `robots.txt`; add a
   full postal address to the JSON-LD if the business wants a map pin.

Host it anywhere that serves static files — Netlify, Vercel, Cloudflare Pages,
GitHub Pages, or plain nginx. There is nothing to compile.
