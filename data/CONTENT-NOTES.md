# CONTENT-NOTES

All content lives in `data/content.js`. Every visible string is `T("English", "नेपाली")`. The build refuses to run if a pair is missing, empty, has Latin digits in Nepali, or contains a fictional/placeholder string.

## Recipes (short)
1. **New book**: copy a block in `books:`; unique `slug` (lowercase, digits, hyphens); `genre` is one of `journalism`, `history`, `politics`, `development`. Add the slug to the matching `themes[].bookSlugs` so it shows under that theme. Missing fields are simply not shown. Optional: `cover` (image path, 2:3 portrait; a typographic cover is generated otherwise), `year`, `publisher`, `pages`, `language`, `isbn`, `subtitle`, `blurb` (list of paragraphs), `excerpt`, `pdf`, `links: [{label: T(..), href: "https://..."}]`, `translations`, `inPreparation`.
2. **New article**: copy a published block in `articles:` (recipe in README.md). Kinds: `article`, `paper`, `essay`, `column`. Summaries are the site team's own words (never the journal's abstract); Nepali notes are approved by the owner first. `verified: true` is required when the name spelling differs from "Vijay/Vijaya Prasad Mishra" or there is a co-author.
2b. **New video**: copy a block in `videos:` (recipe in README.md). Credit the source channel; never write a date or content claim that has not been seen on the page.
2c. **Un-hold**: held items (`status: "hold"`) are not built. Set `verified: true` and `status: "published"` once confirmed.
3. **Photos**: put files in `assets/img/gallery/`, add items (`src`, `width`, `height`, `alt`, optional `caption`, `credit`), set `features.gallery = true`.
4. **Portrait**: `about.portrait.src`.
5. **Awards / research / training / timeline**: add objects to the matching list. `when` accepts `{bs: 2070}`, `{bs: [2050, 2054]}`, `{ad: 2013}`, `{ad: [2003, 2007]}`, `{text: T(..)}` or `null`. Numbers are converted to Devanagari automatically.
6. **Contact address**: `meta.email`. **Site address**: `meta.siteUrl`.

## Rules for this site
- Nothing may be invented. If a fact is unknown, leave the field out.
- Privacy: no phone, PAN, street address, marital status or exact birth date; birth is shown as a year only.
- Voice: third person, dignified, British spelling. Nepali is written as natural Nepali, not word-for-word English. Standard spellings: सङ्ग्रह style (पञ्चम वर्ण), no ZWJ/ZWNJ.
- Order of books is the CV order with Harkabad first; it is not chronological.
- English titles of the books are working translations; the Nepali original is shown on each book page (see /home/claude/team/TO-VERIFY.md).
