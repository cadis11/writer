# BUILD-NOTES

## Rebuild
`cd site && node build.js` (writes 8 + 9 books + 6 journal pages, removes stale books/journal html) and `node build.js --check` (links, fragments, ids, one h1, alts, lang, stale files). Swap content by editing `data/content.js` only, then rebuild.

## File map
- build.js: generator + all templates + validation + --check. No dependencies.
- css/styles.css: tokens, language rules, components, responsive, dark mode, print, reduced motion.
- js/main.js: language toggle, menu, filters, lightbox, bio toggle, forms, reveal, count-up.
- js/art.js: UMD SVG generators (14 motifs, cover, photo, portrait, band); inlined at build time.
- assets/favicon.svg.

## Design decisions
- Both languages are in the HTML; CSS `html[data-lang]` shows one. Head script sets lang before paint (?lang= > localStorage `writer-lang` > en).
- On file:// pages, internal links get `?lang=` appended by JS (Firefox does not share localStorage between local files).
- Nepali: html font-size +6%, line-height 1.8 / 1.38 headings, no letter-spacing/uppercase/italic; Noto Serif/Sans Devanagari + Tiro (Google Fonts) with local fallbacks (Kohinoor, Nirmala UI, Mangal, FreeSerif/FreeSans).
- Numerals converted by toDevanagari() for year, yearBS, pages, seriesNumber, stats, reading minutes, dates; tokens substituted by name.
- Shirorekha-style heading rules, big Devanagari-numeral section markers, terrace/ridgeline bands, paper noise texture.
- Prev/next on books and journal follow array order (newest first).
- Newsletter band lives in every footer (id `newsletter`); header button links to it.
- Reveal animation is transform-only so content is never hidden.

## Data requests (hard-coded text avoided; these labels are missing)
- ui.publisherLabel (publisher shown as an unlabelled line on book pages)
- ui.quickFactsLabel, ui.timelineLabel (About sections have no headings)
- ui.drivesLabel (Writing "what drives the work" has no heading)
- Month names for dates (Gregorian + BS) are locale tables inside build.js, not content.

## Newsletter / form endpoint setup
Newsletter: in `build.js` (footer(), the `<form data-newsletter data-endpoint="">`) set `data-endpoint` to your mailing-list POST URL (field `email`). With it empty, success is simulated and the (now honest) data strings say nothing is saved. Contact form: opens a prefilled mailto: to the channel matching the topic; no server needed.

## Known gaps
- Google Fonts requests fail offline (layout falls back cleanly); they show as network errors in some consoles.
- Tested in Chromium only. Select option text is swapped by JS (English until JS runs).

## Self-check
PASS build + --check (23 pages) | PASS no console/page errors at 390 and 1440, en and ne, all page types | PASS no horizontal scroll | PASS toggle persists across pages | PASS filters, empty state, #genre= hash, lightbox (arrows, Esc, counter), bio toggle, menu + Esc, form validation | PASS no dead links | Visual: reviewed screenshots of home, books, book, writing, gallery.

## Round 1 response
2. Publisher row (book page meta grid), About h2s (quick facts, timeline), Writing "drives" h2 rendered from the new ui labels.
4. Contact: lede printed once; aside uses contact.channelsHeading + channelsLead.
5. Placeholder is now "name@example.com"; no clipping seen at 390/1440 in en/ne.
6. Book page: two columns at 1000px+ (main + sticky "Where to read" aside), measure unified at 40rem; prev/next always fills both slots (missing side becomes the "All books"/"All entries" link). Same for journal entries.
7. Hero: more bottom padding, shorter band, sun disc removed; no text over the band.
8. Journal entry banner now a solid tonal block from art.palette[0] (checked entry pages in both languages).
9. Grid motif shortened so it clears the author line (cards, book page, thumbnails).
10. Writing: contents row of five numbered anchors under the lede; back-to-top link after each theme.
11. About: quick facts moved beside the portrait (portrait sticky); long bio toggle and timeline follow full width.
12. Endpoint documented above.
13. Visually reviewed: About, Achievements, Journal, Journal entry, Contact, plus book, writing, home, books at 390 and 1440 in en and ne; cover-title fix confirmed. Devanagari renders correctly with the installed faces (Google Fonts unreachable here; fallbacks in use). Real Newsreader/Hanken/Noto weights not seen.

## Homepage trim
index.html is now highlights only: hero (headline, subhead, 2 CTAs, featured book with first buy link + Read more), About teaser (portrait + shortBio + Read more), 4-book strip (featured + 3 newest) with "All books", one award + one press quote linking to achievements.html, latest journal card (-> its page, "All entries"), 4 gallery thumbs (-> gallery.html), then the footer newsletter band. Removed from home: quick-link tiles, pull quote, 3-entry journal grid. Only existing ui/nav/pages strings are used ("See all" = ui.allBooks / ui.allEntries / nav labels). No new data keys needed. Gallery page and a Nepali journal entry were viewed after the change.
