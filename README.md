# Website of Dr. Vijay Prasad Mishra (English / नेपाली)

Static, dependency-free, bilingual multi-page site. Pages are generated from `data/content.js` by `build.js`.

- Edit content: `data/content.js` (recipes in `data/CONTENT-NOTES.md`)
- Rebuild: `node build.js`   Validate: `node build.js --check`
- Deploy: any static host (Vercel: no build step needed, the generated `.html` files are committed). `vercel.json` adds caching and security headers.
- Design and build notes: `BUILD-NOTES.md`

## Add a book
Copy any block in `books:` in `data/content.js`, give it a new `slug`, and fill the fields you know. Optional fields that appear automatically when present: `cover`, `year`, `publisher`, `pages`, `language`, `isbn`, `blurb`, `excerpt`, `pdf`, `links`. Run `node build.js --check`.

## Add an article or paper
Uncomment/copy the example in `articles:`. Add a PDF under `assets/files/` and set `pdf: "assets/files/name.pdf"`. The Articles page switches from its empty state to a list by itself.

## Add photos / a portrait
Portrait: set `about.portrait.src` (e.g. `assets/img/portrait.jpg`, optional `width`/`height`). Gallery: add items to `gallery.items` and set `features.gallery = true`; the nav link, page and home teaser appear.

After deploying, set `meta.siteUrl` to the real address and rebuild.
