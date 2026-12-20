# BUILD-NOTES

## Rebuild
`node build.js` writes every page, `sitemap.xml` and `robots.txt`; `node build.js --check` also validates links, fragments, unique ids, one h1 per page, language pairs, assets and forbidden placeholder strings. Generated `.html` files are committed so any static host can serve the folder as is.

## File map
- `build.js`: generator, templates, validation. No dependencies.
- `data/content.js`: all content (EN + NE).
- `css/styles.css`: fonts, tokens, language rules, components, responsive, dark mode, print, reduced motion.
- `js/main.js`: language toggle, menu, filters, copy button, lightbox (optional), reveal. All progressive enhancement.
- `assets/fonts`: self-hosted Newsreader, Hanken Grotesk, Noto Serif/Sans Devanagari (SIL OFL, licences included). Self-hosting guarantees Devanagari conjuncts render with a real Devanagari face and avoids third-party requests.
- `assets/favicon.svg` (glyph outlines of "मि", no font needed), `apple-touch-icon.png`, `og.png` (1200x630).

## Design decisions
- Both languages are in the HTML; `html[data-lang]` and CSS show one. Head script picks language before paint: `?lang=` > localStorage `mishra-lang` > English. The toggle (EN | नेपाली) sits in the header on every page and size.
- Nepali: base size +6%, line-height 1.85, no letter-spacing/uppercase/italic, Noto Serif Devanagari for text, Noto Sans Devanagari for labels.
- Covers are pure HTML/CSS (container-query units), coloured by field, built from the title; a real image replaces them when `cover` is set. Portrait is a monogram until `about.portrait.src` is set.
- Reveal animation is transform-only: content is never hidden. Reduced motion, dark mode and print are supported (print opens all collapsed groups).
- `404.html` uses root-absolute URLs because it can be served from any path.
- Newsletter and contact form were removed: there is no endpoint. Contact is mailto links.

## Known limits
- Titles/descriptions are swapped to Nepali by JS; crawlers see English metadata.
- Tested in Chromium only.
