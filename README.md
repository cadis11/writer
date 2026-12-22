# Website of Dr. Vijay Prasad Mishra (English / नेपाली)

Static, dependency-free, bilingual multi-page site. Pages are generated from `data/content.js` by `build.js`.

- Edit content: `data/content.js` (recipes in `data/CONTENT-NOTES.md`)
- Rebuild: `node build.js`   Validate: `node build.js --check`
- Deploy: any static host (Vercel: no build step needed, the generated `.html` files are committed). `vercel.json` adds caching and security headers, including a Content-Security-Policy; `build.js` rewrites `vercel.json` on every build (it contains the hash of the one inline script), so commit it with the pages.
- Design and build notes: `BUILD-NOTES.md`

## Add a book
Copy any block in `books:` in `data/content.js`, give it a new `slug`, and fill the fields you know. Optional fields that appear automatically when present: `cover`, `year`, `publisher`, `pages`, `language`, `isbn`, `blurb`, `excerpt`, `pdf`, `links`. Run `node build.js --check`.

## Add an article
Copy a block in `articles:` in `data/content.js` (newest first). Needed: `slug`, `title`, `summary` (both T(English, Nepali), written in your own words), `venue` + `venueEn` (journal), `year`, `url` (the NepJOL article page). Add `doi` (just `10.xxxx/...`), `volume`, `issue`, `pages: "156-166"`, `issn`, `publishedAs` (the name as printed), `lang`, `themeIds`. If the journal prints a different spelling of his name, set `publishedAs` to the printed form and `publishedAsNote: T(..)`; the site shows it only in the "Published as" row. For a different spelling or a co-author (`coauthors: ["Name"]`), set `verified: true` only after Dr. Mishra has confirmed it is his paper. Link out only: do not host journal PDFs. Run `node build.js --check`. Card, detail page, Google Scholar tags, sitemap and the home strip appear by themselves.

## Add a video
Copy a block in `videos:`. Needed: `id`, `youtubeId` (11 characters), `format` ("video" or "short"), `kind` (news, interview or talk), `title`, `channel`, `date` ("2026-08-29"), `duration` ("0:31"), `summary` (one line, T), `credit` (T, e.g. "Source: Channel (YouTube)"), `verified: true` (you have watched it and it is him). Optional `thumb` + `thumbW` + `thumbH` (a still saved under `assets/img/video/`, resized to about 240 to 640 px wide and under 60 KB; without it a designed poster card is shown). The "Talks and interviews" page and its menu link appear when at least one video is published. Nothing loads from YouTube until a visitor presses play.

## Hold and un-hold an item
`status: "hold"` keeps an article or video in the data file but does not build it; `node build.js --check` lists every held item. To publish it later: confirm identity, set `verified: true`, change `status` to `"published"` (or delete the line), rebuild, check.

## Add photos / a portrait
Portrait: set `about.portrait.src` (e.g. `assets/img/portrait.jpg`, optional `width`/`height`). Gallery: add items to `gallery.items` and set `features.gallery = true`; the nav link, page and home teaser appear.

The live address is https://writer-azure.vercel.app (`meta.siteUrl`).
