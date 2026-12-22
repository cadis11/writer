# BUILD-NOTES

## Rebuild
`node build.js` writes every page, `sitemap.xml` and `robots.txt`; `node build.js --check` also validates links, fragments, unique ids, one h1 per page, language pairs, assets and forbidden placeholder strings. Generated `.html` files are committed so any static host can serve the folder as is.

## File map
- `build.js`: generator, templates, validation. No dependencies.
- `data/content.js`: all content (EN + NE).
- `css/styles.css`: fonts, tokens, language rules, components, responsive, dark mode, print, reduced motion.
- `js/main.js`: language toggle, menu, filters, copy button, lightbox (optional), reveal. All progressive enhancement.
- `assets/fonts`: self-hosted Newsreader, Hanken Grotesk, Noto Serif/Sans Devanagari (SIL OFL, licences included). Self-hosting guarantees Devanagari conjuncts render with a real Devanagari face and avoids third-party requests.
- `assets/favicon.svg` (glyph outlines of "मि", no font needed), `apple-touch-icon.png`, `og.jpg` (1200x630 share card with the portrait, name and role).

## Design decisions
- Both languages are in the HTML; `html[data-lang]` and CSS show one. Head script picks language before paint: `?lang=` > localStorage `mishra-lang` > English. The toggle (EN | नेपाली) sits in the header on every page and size.
- Nepali: base size +6%, line-height 1.85, no letter-spacing/uppercase/italic, Noto Serif Devanagari for text, Noto Sans Devanagari for labels.
- Covers are pure HTML/CSS (container-query units), coloured by field, built from the title; a real image replaces them when `cover` is set. Portrait is a monogram until `about.portrait.src` is set.
- Reveal animation is transform-only: content is never hidden. Reduced motion, dark mode and print are supported (print opens all collapsed groups).
- `404.html` uses root-absolute URLs because it can be served from any path.
- Newsletter and contact form were removed: there is no endpoint. Contact is mailto links.

## Articles, talks and interviews (added 2026-12-22)
- Data: `articles` (with `status`, `verified`, journal fields) and `videos` in `data/content.js`; `build.js` validates DOI, URL host allowlist (nepjol.info, doi.org, youtube.com, youtu.be), YouTube id, unique ids, thumbnail files, `verified` rules. Items set to `status: "hold"` are skipped and listed by `--check` (none at the moment); `--check` fails if a held slug, DOI or YouTube id appears in any page.
- Article thumbnails are generated typographic cards (`.ar-thumb`). Article pages carry Google Scholar `citation_*` tags, `ScholarlyArticle` JSON-LD, "Published as" and a citation line. Journal files are not hosted.
- `videos.html` and its menu item exist only while at least one video is published. Click-to-play (`js/main.js`): the card is a poster plus a button; on click it inserts a `youtube-nocookie.com` iframe. No request goes to YouTube before that; without JavaScript the "Watch on YouTube" link works. Posters are designed cards unless a credited `thumb` still is added.
- A3 is printed in the journal as "Bijaya Prasad Mishra" (a misprint of Vijaya). Everywhere else, in citations, Scholar tags and JSON-LD, the site uses "Vijaya Prasad Mishra"; the printed form appears only in the article's "Published as" row, with the note "as printed in the journal". `--check` fails if "Bijaya" appears anywhere else.
- Menu labels are looked up by key (`navLabel`), not by position.
- Content-Security-Policy is generated in `build.js` and written to `vercel.json` (script-src 'self' plus the hash of the head language script; style-src 'self'; frame-src youtube-nocookie only). Rules that follow: no inline `style` attributes or `<style>`, no inline event handlers, one inline script. `--check` enforces them.

## Known limits
- Titles/descriptions are swapped to Nepali by JS; crawlers see English metadata.
- Tested in Chromium only.
