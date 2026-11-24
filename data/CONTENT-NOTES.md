# CONTENT-NOTES

Companion to `content.js`. Everything here is fictional. The owner can replace it with real content by editing `content.js` only.

## 1. The fictional author

- **Name:** Ashesh Raj Dhungel / अशेष राज ढुङ्गेल (male). The name was chosen to avoid matching any known Nepali or English-language author. Re-check before real use.
- **Born:** September 1982 (2039 B.S.), Tansen, Palpa. Age 44 in 2026.
- **Lives:** Tansen, with his wife (a schoolteacher) and two children.
- **Education:** Nepali literature, Kathmandu, graduated 2004.
- **Writes in:** Nepali; some essays in English.
- **Teaches:** a free evening writing workshop at the Tansen town library.
- **Now writing:** a novel about a bus conductor on the Kathmandu run.

### Master timeline (every section agrees with this)

| Year (A.D. / B.S.) | Event |
|---|---|
| 1982 / 2039 | Born in Tansen, Palpa |
| 2001 / 2058 | Moves to Kathmandu at 19 |
| 2004 / 2061 | Graduates; night proofreader at a small press |
| 2011 / 2068 | First book, *The Language of the Uphill* (stories) |
| 2012 / 2069 | Tansen Story Prize |
| 2014 / 2071 | *Earth from the Far Bank* (Far-Bank Trilogy 1) |
| 2015 / 2072 | New Pen Prize |
| 2016 / 2073 | Moves back to Tansen |
| 2017 / 2074 | *Before the Bridge* (Far-Bank 2) |
| 2018 / 2075 | Tarangini Prize shortlist |
| 2019 / 2076 | *Room Number Seven* (Rooms of the City 1) |
| 2020 / 2077 | *Sun on Wet Paper* (poems); Phulbari Poets' Fellowship |
| 2021 / 2078 | *The Road Back* (Far-Bank 3) |
| 2022 / 2079 | Tarangini Literary Prize |
| 2023 / 2080 | *The Cloud's Letter* (children's) |
| 2024 / 2081 | *The Leaking Roof* (Rooms of the City 2); Aksharayatra shortlist |
| 2025 / 2082 | *A Map of Weariness* (essays); Seti Writers' Residency |

Books are listed newest first. Series: Far-Bank Trilogy (3 books, 2014/2017/2021) and Rooms of the City (2 books, 2019/2024). Standalones: stories, poems, children's, essays.

## 2. Invented names (all fictional)

- **Prizes/fellowships:** Tansen Story Prize, New Pen Prize, Tarangini Literary Prize, Aksharayatra Fiction Prize, Phulbari Poets' Fellowship, Seti Writers' Residency.
- **Publishers:** Pipalbot Books, Dhunga Dhara Prakashan, Kholsi Books, Sirupate Prakashan.
- **Outlets:** Sahitya Sandhya, Kalam Weekly, Aksar Bimarsha, The Hill Review, Lakeside Literary Review, Bal Pustak Ghar.
- **Festivals/events:** Words & Rivers Festival, Lakeside Reading Weekend, Dharan Hill Literary Meet, Tansen Children's Book Fair, Open Door Reading Series, Palpa Library Anniversary Lecture, Young Writers' Gathering. Real towns (Kathmandu, Pokhara, Dharan, Tansen, Butwal) are used only as places.
- **People:** the illustrator (Pooja Karmacharya), photographers (Rina Shakya, Anil Ghale, Dipa Karki), contacts (Sunita Joshi, Prakash Thapa, Meera Pandey) and all characters are invented.
- **Addresses:** all emails use `example.com`/`example.org`; all hrefs use `https://example.com/...`. Social links are placeholders.
- **Characters and places:** Tansen's "Dhara Tole", "Chhaya Nivas" and the unnamed river are invented. No real texts are quoted.

## 3. How to swap in real content

1. Open `content.js` and keep every key. Replace the `en` and `ne` values together.
2. Replace `meta.authorName`, `siteTitle`, `siteUrl`.
3. For each book, replace the whole object, keeping `slug` (becomes the file name), `genre`, `series`, `themeIds` consistent with `writing.themes` and `genres`.
4. Replace emails and hrefs (`buyLinks`, `contact.social`).
5. Replace gallery placeholders by keeping `id`, `caption`, `alt` and giving the developer real image paths (schema change must go through the Lead).
6. Remove or edit `footer.note` (the fictional-site notice).
7. Dates: keep both `date` (ISO) and `dateBS`. BS year = AD + 57 from about 14 April to 31 December, AD + 56 from 1 January to about 13 April.
8. Do not leave a Nepali string equal to the English one; do not leave one empty.

## 4. Schema notes for the developer

- All keys follow the brief exactly; nothing added or renamed. The file is pure data (no functions, no imports).
- **Devanagari digits:** the data already contains Devanagari digits inside every `ne` string (e.g. "सन् २०११", "५ देखि ९ वर्ष"). Plain numeric fields (`year`, `yearBS`, `pages`, `readingMinutes`, `seriesNumber`, `stats.value`) are numbers; convert them to Devanagari in Nepali mode.
- **Tokens:** `{n}`, `{series}`, `{shown}`, `{total}`, `{i}` are used in `ui.bookOf`, `ui.filterCount`, `ui.readingTime`, `ui.imageCounter`; they are written in the same positions the language needs ("{series}को पुस्तक {n}", "जम्मा {total} मध्ये {shown} पुस्तक", "{n} मध्ये {i}").
- **Autonym exception:** `ui.langEnLabel` is `{en:"English", ne:"English"}` and `ui.langNeLabel` is `{en:"नेपाली", ne:"नेपाली"}`: each language is named in its own script in both modes, as language toggles conventionally do. These are the only identical pairs.
- `ui.noscript` and `newsletter.placeholder` keep the Latin tokens "JavaScript" and "name@example.com" inside the Nepali text.
- `achievements.awards[0]` (residency) has no `bookSlug` key (omitted, per the schema). Press items 2 has no `bookSlug`.
- `about.portrait.credit` and every `gallery.items[].credit` hold only a name; the developer prefixes `ui.portraitCreditLabel` / `ui.photoCreditLabel`.
- Journal `relatedBookSlug` is omitted on `longhand-first` (no related book).
- Poetry excerpt (`bhijeko-kagajma-ghaam`) is three short prose-poems, one per paragraph, titled by their first word ("Umbrella.", "Tea.", "Letter.").
- Book slugs: `thakaiko-naksa`, `chuhine-chhana`, `badalko-chithi`, `phirkine-bato`, `bhijeko-kagajma-ghaam`, `kotha-number-saat`, `pul-bannuaghi`, `paariko-maato`, `ukalo-ko-bhasha`. Journal slugs: `grandmothers-dialect`, `monsoon-and-endings`, `bus-to-kathmandu`, `longhand-first`, `how-the-essays-were-walked`, `reading-to-schoolchildren`.
- Cover and gallery motifs used: grid, window, moon, mountains, rain, door, lines, river, terraces, waves, circles (all from the fixed list).
- **Spelling:** British English (`meta.spelling: "british"`).
- **Word budgets:** Devanagari attaches postpositions to the preceding word, so a whitespace word count of a Nepali text runs about 15-25 percent below the English one for the same length. Nepali strings were written to the same *length in meaning*; my validation applied the brief's word ranges to English exactly and to Nepali at 75 percent of the lower bound. Character limits (titles <= 60, descriptions <= 160, nav labels <= 14) were enforced exactly in both languages.
- The home headline uses third person ("... उपन्यासकार, तानसेनमा बस्छन्") to match the "Novelist of ___, based in ___" pattern, while the What I write and Journal pages use first person.

## 5. Validation run (throwaway script, not saved)

Passed with 0 errors: `require()` works; all keys and counts in range; every `T` non-empty with `ne` containing Devanagari and differing from `en` (except the autonym pair); no ASCII digits in `ne`; no ZWJ/ZWNJ; slugs unique and `[a-z0-9-]`; all cross-references (genre, series, themeIds, theme `bookSlugs` in both directions, featured book, latest journal, related books, award `bookSlug`, gallery categories) resolve; hex colours valid; motifs in the fixed list; dates valid; `dateBS` years correct; no `"#"` hrefs, no lorem/TBD/coming soon; no real publisher or prize names.

## 6. Nepali review log

Every Nepali string was re-read after drafting. Rewrites and standardised choices:

**Terms standardised**
- **पुस्तक** everywhere (not किताब); **पुरस्कार** for prizes (not सम्मान); **लेखक** for the writer, **कथाकार/उपन्यासकार/कवि** only for genre roles (not साहित्यकार).
- **सङ्ग्रह** (Nepal Academy style, with पञ्चम वर्ण conjunct) everywhere, consistent with शृङ्खला, ढुङ्गेल, सङ्कोच, सङ्कीर्णता, अङ्ग्रेजी. Anusvara is kept only before स/श/ह (अंश, संस्मरण, संस्करण).
- **लोकार्पण** for book launch; **लघुसूची** for shortlist; **वाचन** for reading (event); **शृङ्खला** for series; **डेरा/डेरावाल/डेराघर** for rented room/tenant/lodging house; **टिपोट** for journal; **बसाइँसराइ** (with चन्द्रबिन्दु) for migration.
- **तपाईं** forms in all reader-facing microcopy (ui, forms, newsletter, contact).
- No ZWJ forms (गर्यो, पर्यो, खँखार्यो are written without joiners).

**Strings rewritten for idiom (not mirrored from English)**
- Home headline and hook; tagline; subhead; pull quote ("छिमेकीले नुन सापट दिएझैँ...").
- Page titles for Writing ("के लेख्छन् | विषय र सरोकार"), About intro (fifteen years, not a decade, to match the bio), Journal intro ("देखेँ", "चुकेँ" with correct चन्द्रबिन्दु).
- UI: filter count ("जम्मा {total} मध्ये {shown} पुस्तक"), image counter ("{n} मध्ये {i}"), reading time ("पढ्न {n} मिनेट"), series pattern, noscript.
- Fixes after the read-through: "सार्वजनिकीकरण" replaced by "लोकार्पण"; "साँझ्कालीन" replaced by "साँझको"; "खिल्ली" (mockery) corrected to "खिली" (peg); "डेराबाल" to "डेरावाल"; "थर-थर" to "तहतह"; "लैजाला झैँ" to "लैजालाझैँ"; particles attached after closing quotes (‘...’को, ‘...’का); stiff calques in the journal ("हिँड्नु भएका", "मौनतारूपी ताली", "जसले ... सम्झन्छ भनेरै") rewritten; "मन्द ढलान ठाडो उकालोभन्दा क्रूर" for "a gentle slope can be crueller than a steep one".
- Kinship and register: हजुरआमा/हजुरबा (not दादी/दादा), दिदी for the landlady, छोरी/बुहारी/भतिजी used in their Nepali senses; no Hindi-isms (e.g. प्रतीक्षा rather than इन्तजार).
- Fictional-proper-noun transliterations: तरङ्गिणी, अक्षरयात्रा, सिरुपाते, ढुङ्गाधारा, खोल्सी, पिपलबोट, छाया निवास.

## Round 1 response

1. Added `ui.publisherLabel` ("Publisher" / "प्रकाशक"), `ui.quickFactsLabel` ("At a glance" / "एक नजरमा"), `ui.timelineLabel` ("Timeline" / "जीवनयात्रा"), `ui.drivesLabel` ("What drives the work" / "लेखनको प्रेरणा"). All new keys, all `{en, ne}`.
3. Fixed "पुस्तकवरिपरिका" to "पुस्तकका वरिपरिका" in `gallery.intro` and `pages.gallery.intro` (the lede). No other occurrence in the data.
4. Added `contact.channelsHeading` ("Write to the right person" / "सही मान्छेलाई लेख्नुहोस्") and `contact.channelsLead` ("Pick the topic that fits and use that address." / "विषय मिल्ने ठेगाना रोजेर लेख्नुहोस्।"). Reworded `contact.intro` and `pages.contact.intro` to "Readers, editors, organisers and booksellers are all welcome. Write to us, or join the newsletter." (no "below"), so it works with the form first on mobile.
5. `newsletter.placeholder` is now "name@example.com" in both languages (identical pair, allowed Latin token).
12. `newsletter.successMessage` and `ui.formErrors.sent` now say the demo form is not connected and nothing was sent or saved, in both languages.

Validation re-run: 0 errors.
