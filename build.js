#!/usr/bin/env node
/* build.js - static-site generator for the bilingual website of Dr. Vijay Prasad Mishra.
   Usage:  node build.js            write every page, sitemap.xml and robots.txt
           node build.js --check    build, then validate links, ids, headings, language pairs
   No dependencies. Reads ./data/content.js, writes .html files next to this file.
   Deterministic: the same data always gives byte-identical output.
   Optional data fields are never rendered as empty boxes: a missing field simply does not appear. */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ROOT = __dirname;
const D = require(path.join(ROOT, 'data', 'content.js'));

/* ------------------------------------------------------------------ helpers */
const errors = [];
const fail = (msg) => { errors.push(msg); };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const DEV = '०१२३४५६७८९';
const dev = (s) => String(s).replace(/\d/g, (d) => DEV[d]);
const isT = (t) => t && typeof t === 'object' && typeof t.en === 'string' && typeof t.ne === 'string';
const LANGS = ['en', 'ne'];
const MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ne: ['जनवरी', 'फेब्रुअरी', 'मार्च', 'अप्रिल', 'मे', 'जुन', 'जुलाई', 'अगस्ट', 'सेप्टेम्बर', 'अक्टोबर', 'नोभेम्बर', 'डिसेम्बर']
};

/* bilingual output: two sibling elements, one per language (CSS shows the active one) */
function bi(t, tag, cls, extra) {
  if (!isT(t)) { fail('bi(): not a bilingual pair: ' + JSON.stringify(t)); return ''; }
  tag = tag || 'span';
  const c = cls ? ' class="' + cls + '"' : '';
  const x = extra ? ' ' + extra : '';
  return LANGS.map((l) => '<' + tag + ' lang="' + l + '"' + c + x + '>' + esc(t[l]) + '</' + tag + '>').join('');
}
function fill(t, vals) {
  const out = {};
  LANGS.forEach((l) => {
    out[l] = t[l].replace(/\{(\w+)\}/g, (m, k) => {
      if (!(k in vals)) { fail('unknown token ' + m + ' in "' + t[l] + '"'); return m; }
      return l === 'ne' ? dev(vals[k]) : String(vals[k]);
    });
  });
  return out;
}
const tplSpans = (t, vals, cls) => LANGS.map((l) => '<span lang="' + l + '" data-tpl="' + esc(t[l]) + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(fill(t, vals)[l]) + '</span>').join('');
const paras = (ts, cls) => ts.map((t) => bi(t, 'p', cls)).join('\n');
const T = (en, ne) => ({ en, ne });

/* "when" values: { bs: 2049 } | { bs: [a, b|'present'] } | { ad: 2013 } | { ad: [a, b] } | { text: T } */
function whenT(w) {
  if (!w) return null;
  if (w.text) return w.text;
  const yr = (v, l) => (v === 'present' ? D.ui.present[l] : (l === 'ne' ? dev(v) : String(v)));
  const span = (arr, l) => (arr.length > 1 ? yr(arr[0], l) + '–' + yr(arr[1], l) : yr(arr[0], l));
  if (w.bs !== undefined) {
    const a = [].concat(w.bs);
    return T(span(a, 'en') + ' ' + D.ui.bsLabel.en, D.ui.bsLabel.ne + ' ' + span(a, 'ne'));
  }
  if (w.ad !== undefined) {
    const a = [].concat(w.ad);
    return T(span(a, 'en'), D.ui.adLabel.ne + ' ' + span(a, 'ne'));
  }
  fail('bad when: ' + JSON.stringify(w));
  return null;
}
function dateT(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) { fail('bad date ' + iso); return T(iso, iso); }
  const y = +m[1], mo = +m[2], d = +m[3];
  return T(d + ' ' + MONTHS.en[mo - 1] + ' ' + y, dev(d) + ' ' + MONTHS.ne[mo - 1] + ' ' + dev(y));
}

/* ------------------------------------------------------------------ data maps and validation */
const GALLERY_ON = !!(D.features && D.features.gallery && D.gallery.items.length);
/* items with status "hold" stay in data/content.js but are never built or linked */
const isHold = (x) => x.status === 'hold';
const ARTICLES = D.articles.filter((a) => !isHold(a));
const VIDEOS = (D.videos || []).filter((v) => !isHold(v));
const HELD = { articles: D.articles.filter(isHold), videos: (D.videos || []).filter(isHold) };
const VIDEOS_ON = VIDEOS.length > 0;
const NAV = D.nav.slice();
const insertBeforeContact = (item) => { const at = NAV.findIndex((n) => n.key === 'contact'); NAV.splice(at < 0 ? NAV.length : at, 0, item); };
if (VIDEOS_ON) insertBeforeContact({ key: 'videos', label: D.pages.videos.heading });
if (GALLERY_ON) insertBeforeContact({ key: 'gallery', label: D.pages.gallery.heading });
/* menu labels are looked up by key, never by position */
const navLabel = (key) => { const n = D.nav.find((x) => x.key === key); if (!n) throw new Error('nav key missing in data: ' + key); return n.label; };
const PAGE_FILE = { home: 'index.html', about: 'about.html', books: 'books.html', themes: 'themes.html', work: 'work.html', articles: 'articles.html', videos: 'videos.html', gallery: 'gallery.html', contact: 'contact.html' };
const bookBy = {}; D.books.forEach((b) => { if (bookBy[b.slug]) fail('duplicate book slug ' + b.slug); bookBy[b.slug] = b; });
const articleBy = {}; D.articles.forEach((a) => { if (articleBy[a.slug]) fail('duplicate article slug ' + a.slug); if (!isHold(a)) articleBy[a.slug] = a; });
const videoIds = {}; (D.videos || []).forEach((v) => { if (videoIds[v.id]) fail('duplicate video id ' + v.id); videoIds[v.id] = true; });
const genreBy = {}; D.genres.forEach((g) => { genreBy[g.id] = g; });
const themeBy = {}; D.themes.forEach((t) => { themeBy[t.id] = t; });
const themesOfBook = {}; D.books.forEach((b) => { themesOfBook[b.slug] = D.themes.filter((t) => t.bookSlugs.includes(b.slug)); });
const researchBy = {}; D.work.researchGroups.forEach((g) => g.items.forEach((i) => { if (i.id) researchBy[i.id] = Object.assign({ group: g }, i); }));

/* walk the content and check every bilingual pair */
function walkPairs(node, where) {
  if (Array.isArray(node)) { node.forEach((n, i) => walkPairs(n, where + '[' + i + ']')); return; }
  if (!node || typeof node !== 'object') return;
  if ('en' in node && 'ne' in node && Object.keys(node).length === 2 && !Array.isArray(node.en)) {
    if (!isT(node)) { fail(where + ': en/ne must be strings'); return; }
    if (!node.en.trim() || !node.ne.trim()) fail(where + ': empty language');
    if (/[0-9]/.test(node.ne)) fail(where + ': ASCII digit in Nepali text: ' + node.ne);
    if (!/[\u0900-\u097F]/.test(node.ne) && node.ne !== node.en) fail(where + ': Nepali text without Devanagari: ' + node.ne);
    if (node.ne === node.en && /[A-Za-z]{4,}/.test(node.ne) && node.ne !== 'English') fail(where + ': Nepali equals English: ' + node.ne);
    if (/[\u200c\u200d]/.test(node.ne)) fail(where + ': ZWJ/ZWNJ in Nepali (check)');
    if (/  /.test(node.en) || /  /.test(node.ne)) fail(where + ': double space');
    return;
  }
  Object.keys(node).forEach((k) => walkPairs(node[k], where + '.' + k));
}
const BAD = /Ashesh|Dhungel|Tansen|Pipalbot|example\.com|example\.org|Tarangini|fictional|lorem|TBD/i;

function validate() {
  walkPairs(D, 'D');
  if (BAD.test(JSON.stringify(D))) fail('content contains a forbidden placeholder/fictional string: ' + BAD.exec(JSON.stringify(D))[0]);
  D.nav.forEach((n) => { if (!PAGE_FILE[n.key]) fail('nav key unknown: ' + n.key); });
  Object.keys(PAGE_FILE).concat(['notFound']).forEach((k) => { if (!D.pages[k]) fail('pages.' + k + ' missing'); });
  const link = (l, where) => {
    if (typeof l !== 'string' || !l) return fail(where + ': empty link');
    if (/^(https?:\/\/|mailto:)/.test(l) || /^assets\//.test(l)) return;
    const m = /^(page|book|article):(.+)$/.exec(l);
    if (!m) return fail(where + ': bad link string ' + l);
    if (m[1] === 'page' && !PAGE_FILE[m[2]]) fail(where + ': unknown page ' + l);
    if (m[1] === 'book' && !bookBy[m[2]]) fail(where + ': unknown book ' + l);
    if (m[1] === 'article' && !articleBy[m[2]]) fail(where + ': unknown article ' + l);
  };
  D.books.forEach((b) => {
    if (!/^[a-z0-9-]+$/.test(b.slug)) fail('bad slug ' + b.slug);
    if (!genreBy[b.genre]) fail(b.slug + ': unknown genre ' + b.genre);
    if (!isT(b.title)) fail(b.slug + ': title');
    (b.links || []).forEach((l) => link(l.href, b.slug + ' link'));
    if (b.pdf) link(b.pdf, b.slug + ' pdf');
  });
  D.themes.forEach((t) => t.bookSlugs.forEach((s) => { if (!bookBy[s]) fail('theme ' + t.id + ': unknown book ' + s); }));
  if (!bookBy[D.home.featuredBookSlug]) fail('home.featuredBookSlug unknown');
  D.home.bookStrip.forEach((s) => { if (!bookBy[s]) fail('home.bookStrip unknown ' + s); });
  D.home.researchPicks.forEach((s) => { if (!researchBy[s]) fail('home.researchPicks unknown ' + s); });
  link(D.home.primaryCta.link, 'home.primaryCta'); link(D.home.secondaryCta.link, 'home.secondaryCta');
  validateMedia(link);
  D.gallery.items.forEach((i) => { if (!i.src || !i.width || !i.height) fail('gallery ' + i.id + ': src, width and height are required'); if (!isT(i.alt)) fail('gallery ' + i.id + ': alt'); });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(D.meta.email)) fail('meta.email invalid');
}


/* ------------------------------------------------------------------ articles and videos: validation */
const HOST_OK = ['nepjol.info', 'doi.org', 'youtube.com', 'youtu.be'];
const hostOk = (u) => { try { const h = new URL(u).hostname.toLowerCase(); return HOST_OK.some((x) => h === x || h.endsWith('.' + x)); } catch (e) { return false; } };
const NAME_OK = /^Vij(ay|aya) Prasad Mishra$/;
const CITE_NAME = 'Vijaya Prasad Mishra'; /* the site's spelling; a journal's misprint is shown only in the "Published as" row */
const exists = (p) => fs.existsSync(path.join(ROOT, p));
const warnings = [];
function validateMedia(link) {
  D.articles.forEach((a) => {
    const w = 'article ' + a.slug;
    if (!/^[a-z0-9-]+$/.test(a.slug)) fail('bad article slug ' + a.slug);
    if (a.status && !['published', 'hold'].includes(a.status)) fail(w + ': status must be "published" or "hold"');
    if (a.kind && !D.ui.articleKinds[a.kind]) fail(w + ': unknown kind ' + a.kind);
    if (a.genre && !genreBy[a.genre]) fail(w + ': unknown genre ' + a.genre);
    (a.themeIds || []).forEach((id) => { if (!themeBy[id]) fail(w + ': unknown theme ' + id); });
    if (a.bookSlug && !bookBy[a.bookSlug]) fail(w + ': unknown bookSlug');
    if (a.date && !/^\d{4}-\d{2}-\d{2}$/.test(a.date)) fail(w + ': date must be YYYY-MM-DD');
    if (a.doi && !/^10\.\d{4,9}\/\S+$/.test(a.doi)) fail(w + ': doi must look like 10.1234/abc, without https://doi.org/');
    if (a.url && !hostOk(a.url)) fail(w + ': url host not allowed (use nepjol.info, doi.org or youtube.com): ' + a.url);
    if (a.publishedAs && !NAME_OK.test(a.publishedAs) && !isT(a.publishedAsNote)) fail(w + ': publishedAsNote T(..) is required when the printed name differs from the site spelling');
    if (a.pdf && !a.rightsNote) fail(w + ': a pdf needs a rightsNote (permission to host it)');
    if (a.pdf) link(a.pdf, w + ' pdf');
    if (a.thumb && !exists(a.thumb)) fail(w + ': thumbnail file missing ' + a.thumb);
    if (isHold(a)) { warnings.push('HELD article "' + a.slug + '" (' + (a.publishedAs || '?') + ')' + (a.coauthors ? ' co-author(s): ' + a.coauthors.join(', ') : '') + ': not built'); return; }
    if (!isT(a.title)) fail(w + ': title must be T(en, ne)');
    if (!isT(a.summary)) fail(w + ': summary must be T(en, ne)');
    else if (a.summary.en.length < 80) warnings.push(w + ': summary is short (under 80 characters)');
    if (!a.url && !a.pdf) fail(w + ': needs url (NepJOL or DOI page) or pdf');
    if (a.venue && !isT(a.venue)) fail(w + ': venue must be T(en, ne)');
    if (a.venue && !a.venueEn) fail(w + ': venueEn (plain English journal name, used in citations) is required with venue');
    if (!a.year && !a.date) fail(w + ': year is required');
    if ((a.coauthors && a.coauthors.length) || (a.publishedAs && !NAME_OK.test(a.publishedAs))) { if (a.verified !== true) fail(w + ': verified: true is required (co-author or a different spelling of the name)'); }
  });
  (D.videos || []).forEach((v) => {
    const w = 'video ' + v.id;
    if (!/^[a-z0-9-]+$/.test(v.id)) fail('bad video id ' + v.id);
    if (v.status && !['published', 'hold'].includes(v.status)) fail(w + ': status must be "published" or "hold"');
    if (!/^[\w-]{11}$/.test(v.youtubeId || '')) fail(w + ': youtubeId must be 11 characters (letters, digits, - or _)');
    if (!['video', 'short'].includes(v.format)) fail(w + ': format must be "video" or "short"');
    if (v.kind && !D.ui.videoKinds[v.kind]) fail(w + ': unknown kind ' + v.kind);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date || '')) fail(w + ': date must be YYYY-MM-DD');
    if (!/^\d{1,2}(:\d{2}){1,2}$/.test(v.duration || '')) fail(w + ': duration must look like 0:31 or 1:02:03');
    if (v.url && !hostOk(v.url)) fail(w + ': url host not allowed: ' + v.url);
    (v.themeIds || []).forEach((id) => { if (!themeBy[id]) fail(w + ': unknown theme ' + id); });
    if (v.thumb) { if (!exists(v.thumb)) fail(w + ': thumbnail file missing ' + v.thumb); if (!v.thumbW || !v.thumbH) fail(w + ': thumbW and thumbH are required with thumb'); if (!v.credit) fail(w + ': a thumbnail needs a credit line'); }
    if (isHold(v)) { warnings.push('HELD video "' + v.id + '" (' + v.youtubeId + ', ' + v.duration + '): not built'); return; }
    if (v.verified !== true) fail(w + ': verified: true is required to publish (watch it and confirm it is Dr. Mishra)');
    ['title', 'channel', 'summary', 'credit'].forEach((k) => { if (!isT(v[k])) fail(w + ': ' + k + ' must be T(en, ne)'); });
  });
}

/* ------------------------------------------------------------------ links and paths */
let ABSOLUTE = false; /* true only while building 404.html, which can be served from any depth */
function relPath(fromFile, toFile) {
  if (ABSOLUTE) return '/' + toFile;
  const r = path.posix.relative(path.posix.dirname(fromFile), toFile);
  return r || path.posix.basename(toFile);
}
function targetFile(link) {
  const m = /^(page|book|article):(.+)$/.exec(link);
  if (!m) return null;
  if (m[1] === 'page') return PAGE_FILE[m[2]];
  if (m[1] === 'book') return 'books/' + m[2] + '.html';
  return 'articles/' + m[2] + '.html';
}
function resolveLink(from, link) {
  if (/^(https?:\/\/|mailto:)/.test(link)) return { href: link, ext: /^https?:/.test(link) };
  if (/^assets\//.test(link)) return { href: relPath(from, link), ext: false };
  return { href: relPath(from, targetFile(link)), ext: false };
}
const A = (from, link, inner, cls, extra) => {
  const r = resolveLink(from, link);
  return '<a href="' + esc(r.href) + '"' + (cls ? ' class="' + cls + '"' : '') + (r.ext ? ' rel="noopener noreferrer" target="_blank"' : '') + (extra ? ' ' + extra : '') + '>' + inner + '</a>';
};
const aFile = (from, file, inner, cls, extra) => '<a href="' + esc(relPath(from, file)) + '"' + (cls ? ' class="' + cls + '"' : '') + (extra ? ' ' + extra : '') + '>' + inner + '</a>';
const asset = (from, p) => relPath(from, p);
const ARROW = '<span aria-hidden="true"> &rarr;</span>';
const EXT = '<span aria-hidden="true"> &#8599;</span>';
const extNote = () => '<span class="sr-only">(' + bi(D.ui.openLink) + ')</span>';
const absUrl = (file) => D.meta.siteUrl.replace(/\/+$/, '') + '/' + (file === 'index.html' ? '' : file);

/* ------------------------------------------------------------------ small components */
const lenClass = (s) => {
  const n = [...s].length, w = Math.max(...s.split(/\s+/).map((x) => [...x].length));
  let c = n <= 12 ? 0 : n <= 24 ? 1 : n <= 40 ? 2 : 3;
  if (w >= 14) c = 3; else if (w >= 10) c = Math.max(c, 2); else if (w >= 8) c = Math.max(c, 1);
  return ['xl', 'lg', 'md', 'sm'][c];
};

/* Typographic cover, built from the title. A real image replaces it when book.cover is set. */
function cover(b, o) {
  o = o || {};
  if (b.cover) {
    const alt = o.decorative ? '' : esc(b.title.en + ' (cover)');
    return '<span class="cover cover-img">' + '<img src="' + esc(relPath(o.from, b.cover)) + '" alt="' + alt + '"' + ' width="' + (b.coverWidth || 800) + '" height="' + (b.coverHeight || 1200) + '"' + ' loading="' + (o.eager ? 'eager' : 'lazy') + '" decoding="async"></span>';
  }
  const g = genreBy[b.genre];
  const titles = LANGS.map((l) => '<span lang="' + l + '" class="cv-title cv-' + lenClass(b.title[l]) + '">' + esc(b.title[l]) + '</span>').join('');
  return '<span class="cover tone-' + g.tone + '" aria-hidden="true"><span class="cv-frame">' +
    '<span class="cv-field">' + bi(g.short) + '</span><span class="cv-mid">' + titles + '</span>' +
    '<span class="cv-orn"></span><span class="cv-author">' + bi(D.meta.authorName) + '</span></span></span>';
}

/* Portrait: real photograph when about.portrait.src is set, otherwise an elegant monogram. */
function portrait(from, cls) {
  const p = D.about.portrait;
  if (p.src) {
    return '<figure class="portrait ' + (cls || '') + '"><img src="' + esc(relPath(from, p.src)) + '" alt="' + esc(p.alt.en) + '" data-alt-en="' + esc(p.alt.en) + '" data-alt-ne="' + esc(p.alt.ne) + '" width="' + (p.width || 800) + '" height="' + (p.height || 1000) + '" decoding="async">' +
      (p.credit ? '<figcaption>' + bi(p.credit) + '</figcaption>' : '') + '</figure>';
  }
  return '<div class="portrait portrait-mono ' + (cls || '') + '" aria-hidden="true"><span class="mono-inner"><span class="mono-glyph always" lang="ne">' + esc(D.meta.monogram) + '</span><span class="mono-rule"></span></span></div>';
}

function bookCard(from, b) {
  return '<li class="book-item" data-genre="' + esc(b.genre) + '"><a class="book-card" href="' + esc(relPath(from, 'books/' + b.slug + '.html')) + '">' +
    cover(b, { from, decorative: true }) +
    '<span class="card-text"><span class="card-field">' + bi(genreBy[b.genre].label) + '</span><span class="card-title">' + bi(b.title) + '</span>' +
    (b.year ? '<span class="card-year">' + bi({ en: String(b.year), ne: dev(b.year) }) + '</span>' : '') + '</span></a></li>';
}

const sectionHead = (t, id, cls) => '<h2' + (id ? ' id="' + id + '"' : '') + ' class="sec-title' + (cls ? ' ' + cls : '') + '">' + bi(t) + '</h2>';
const whenSpan = (w, cls) => { const t = whenT(w); return t ? bi(t, 'span', cls || 'when') : ''; };

/* ------------------------------------------------------------------ page chrome */
const HEAD_SCRIPT = "(function(){var d=document.documentElement,l='en';try{var m=/[?&]lang=(en|ne)\\b/.exec(location.search);if(m){l=m[1];try{localStorage.setItem('mishra-lang',l)}catch(e){}}else{var s=null;try{s=localStorage.getItem('mishra-lang')}catch(e){}if(s==='ne'||s==='en')l=s}}catch(e){}" +
  "d.setAttribute('data-lang',l);d.setAttribute('lang',l);d.className+=' js';" +
  "var t=document.querySelector('title');if(t&&l==='ne'){var a=t.getAttribute('data-title-ne');if(a)t.textContent=a}" +
  "var ms=document.querySelectorAll('meta[data-desc-ne],meta[data-title-ne]');for(var i=0;i<ms.length;i++){var v=ms[i].getAttribute(ms[i].hasAttribute('data-desc-ne')?'data-desc-ne':'data-title-ne');if(l==='ne'&&v)ms[i].setAttribute('content',v)}})();";

function metaTags(from, o) {
  const d = o.desc, t = o.title;
  const base = D.meta.siteUrl.replace(/\/+$/, '') + '/';
  const img = base + D.meta.ogImage;
  let s = '';
  s += '<title data-title-en="' + esc(t.en) + '" data-title-ne="' + esc(t.ne) + '">' + esc(t.en) + '</title>\n';
  s += '<meta name="description" content="' + esc(d.en) + '" data-desc-en="' + esc(d.en) + '" data-desc-ne="' + esc(d.ne) + '">\n';
  if (o.noindex) s += '<meta name="robots" content="noindex">\n';
  s += '<meta name="author" content="' + esc(D.meta.authorName.en) + '">\n';
  s += '<meta property="og:title" content="' + esc(t.en) + '" data-title-en="' + esc(t.en) + '" data-title-ne="' + esc(t.ne) + '">\n';
  s += '<meta property="og:description" content="' + esc(d.en) + '" data-desc-en="' + esc(d.en) + '" data-desc-ne="' + esc(d.ne) + '">\n';
  s += '<meta property="og:type" content="' + (o.ogType || 'website') + '">\n';
  s += '<meta property="og:site_name" content="' + esc(D.meta.siteTitle.en) + '">\n';
  s += '<meta property="og:locale" content="en_GB">\n<meta property="og:locale:alternate" content="ne_NP">\n';
  s += '<meta property="og:image" content="' + esc(img) + '">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n';
  s += '<meta property="og:image:alt" content="' + esc(D.meta.authorName.en + ', ' + D.meta.role.en) + '">\n';
  s += '<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:image" content="' + esc(img) + '">\n';
  if (!o.noindex) s += '<link rel="canonical" href="' + esc(absUrl(from)) + '">\n<meta property="og:url" content="' + esc(absUrl(from)) + '">\n';
  return s;
}
const ld = (obj) => '<script type="application/ld+json">' + JSON.stringify(obj).replace(/</g, '\\u003c') + '</script>';

function personLd() {
  const o = {
    '@context': 'https://schema.org', '@type': 'Person', '@id': absUrl('index.html') + '#person',
    name: D.meta.authorName.en, alternateName: D.meta.authorName.ne, url: absUrl('index.html'),
    jobTitle: ['Historian', 'Researcher', 'Journalist', 'Author'],
    description: D.meta.description.en,
    affiliation: { '@type': 'CollegeOrUniversity', name: 'Tribhuvan University' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Tribhuvan University' },
    knowsLanguage: ['ne', 'mai', 'en'],
    knowsAbout: D.meta.keywords.en,
    homeLocation: { '@type': 'Place', name: 'Lalitpur, Nepal' }
  };
  if (D.about.portrait.src) o.image = D.meta.siteUrl.replace(/\/+$/, '') + '/' + D.about.portrait.src;
  return o;
}
const crumbLd = (items, file) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.en })) });

function header(from, key) {
  const nav = NAV.map((n) => '<li>' + aFile(from, PAGE_FILE[n.key], bi(n.label), '', n.key === key ? 'aria-current="page"' : '') + '</li>').join('');
  return '<header class="site-header" id="top-bar">\n<div class="wrap hdr">\n' +
    aFile(from, 'index.html', '<span class="brand-mark always" aria-hidden="true" lang="ne">' + esc(D.meta.monogram) + '</span><span class="brand-name">' + bi(D.meta.authorName) + '</span>', 'brand') + '\n' +
    '<div class="hdr-tools">' +
    '<span id="lang-label" class="sr-only">' + bi(D.ui.langToggleLabel) + '</span>' +
    '<div class="lang-toggle" role="group" aria-labelledby="lang-label">' +
    '<button type="button" class="always" lang="en" data-setlang="en" aria-pressed="true" aria-label="' + esc(D.ui.langEnLabel.en) + '">EN</button>' +
    '<button type="button" class="always" lang="ne" data-setlang="ne" aria-pressed="false" aria-label="' + esc(D.ui.langNeLabel.ne) + '">' + esc(D.ui.langNeLabel.ne) + '</button></div>' +
    '<button type="button" class="menu-btn" aria-expanded="false" aria-controls="site-nav"><span class="bars" aria-hidden="true"></span><span class="sr-only lbl-open">' + bi(D.ui.menuOpen) + '</span><span class="sr-only lbl-close">' + bi(D.ui.menuClose) + '</span></button>' +
    '</div>\n' +
    '<nav id="site-nav" class="site-nav" aria-label="' + esc(D.ui.menuLabel.en) + '" data-label-en="' + esc(D.ui.menuLabel.en) + '" data-label-ne="' + esc(D.ui.menuLabel.ne) + '"><ul>' + nav + '</ul></nav>\n' +
    '</div>\n</header>';
}

function footer(from) {
  const nav = NAV.map((x) => '<li>' + aFile(from, PAGE_FILE[x.key], bi(x.label)) + '</li>').join('');
  return '<footer class="site-footer">\n<div class="wrap foot-grid">\n' +
    '<div class="foot-brand"><p class="foot-name">' + bi(D.meta.authorName) + '</p>' + bi(D.meta.tagline, 'p', 'foot-tag') + '</div>\n' +
    '<nav aria-label="' + esc(D.ui.menuLabel.en) + '" data-label-en="' + esc(D.ui.menuLabel.en) + '" data-label-ne="' + esc(D.ui.menuLabel.ne) + '"><ul class="foot-nav">' + nav + '</ul></nav>\n' +
    '<div class="foot-contact"><p class="foot-k">' + bi(D.ui.emailLabel) + '</p><p><a href="mailto:' + esc(D.meta.email) + '">' + esc(D.meta.email) + '</a></p></div>\n</div>\n' +
    '<div class="wrap foot-base"><p class="copy">&copy; <span lang="en">' + D.meta.copyrightYear + '</span><span lang="ne">' + dev(D.meta.copyrightYear) + '</span> ' + bi(D.footer.copyright) + '</p>' +
    '<a class="to-top" href="#top">' + bi(D.ui.backToTop) + '<span aria-hidden="true"> &uarr;</span></a></div>\n</footer>';
}

function layout(o) {
  const { file, key } = o;
  const css = asset(file, 'css/styles.css'), js = asset(file, 'js/main.js'), fav = asset(file, 'assets/favicon.svg');
  return '<!DOCTYPE html>\n<html lang="en" data-lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    metaTags(file, o) + (o.head || '') +
    '<meta name="theme-color" content="#f6f0e3" media="(prefers-color-scheme: light)">\n<meta name="theme-color" content="#16130f" media="(prefers-color-scheme: dark)">\n' +
    '<link rel="icon" type="image/svg+xml" href="' + fav + '">\n<link rel="apple-touch-icon" href="' + asset(file, 'assets/apple-touch-icon.png') + '">\n' +
    '<script>' + HEAD_SCRIPT + '</script>\n' +
    '<link rel="preload" href="' + asset(file, 'assets/fonts/newsreader-latin-400-normal.woff2') + '" as="font" type="font/woff2" crossorigin>\n' +
    '<link rel="stylesheet" href="' + css + '">\n' +
    (o.jsonld || []).map(ld).join('\n') + '\n</head>\n' +
    '<body id="top" class="page-' + (o.bodyClass || key) + '">\n' +
    '<a class="skip" href="#main">' + bi(D.ui.skipLink) + '</a>\n' +
    '<noscript><p class="noscript">' + bi(D.ui.noscript) + '</p></noscript>\n' +
    header(file, key) + '\n<main id="main" tabindex="-1">\n' + o.body + '\n</main>\n' + footer(file) + '\n' +
    '<script src="' + js + '"></script>\n</body>\n</html>\n';
}

function crumbs(from, trail) {
  const items = [{ file: 'index.html', label: D.ui.breadcrumbHome }].concat(trail);
  return '<nav class="crumbs" aria-labelledby="crumb-label"><span id="crumb-label" class="sr-only">' + bi(D.ui.breadcrumbLabel) + '</span><ol>' +
    items.map((it, i) => {
      const last = i === items.length - 1;
      return '<li' + (last ? ' aria-current="page"' : '') + '>' + (last ? bi(it.label) : aFile(from, it.file, bi(it.label))) + '</li>';
    }).join('') + '</ol></nav>';
}
function pageHead(key, extra) {
  const p = D.pages[key];
  return '<div class="page-head"><div class="wrap">' + (extra || '') + '<h1 class="page-title">' + bi(p.heading) + '</h1>' + bi(p.intro, 'p', 'lede') + '</div></div>';
}

/* ------------------------------------------------------------------ pages */
function pageHome() {
  const file = 'index.html', h = D.home, fb = bookBy[h.featuredBookSlug];
  const hero = '<section class="hero" aria-labelledby="hero-h"><div class="wrap hero-grid"><div class="hero-copy">' +
    bi(h.eyebrow, 'p', 'eyebrow') + '<h1 id="hero-h" class="hero-title">' + bi(D.meta.authorName) + '</h1>' + bi(h.subhead, 'p', 'hero-sub') +
    '<p class="cta-row">' + A(file, h.primaryCta.link, bi(h.primaryCta.label), 'btn') + A(file, h.secondaryCta.link, bi(h.secondaryCta.label), 'btn btn-ghost') + '</p></div>' +
    '<div class="hero-portrait">' + portrait(file, 'portrait-hero') + '</div></div></section>';

  const featured = '<section class="featured" aria-labelledby="feat-h"><div class="wrap feat-grid">' +
    aFile(file, 'books/' + fb.slug + '.html', cover(fb, { from: file, decorative: true, eager: false }), 'feat-cover', 'tabindex="-1" aria-hidden="true"') +
    '<div class="feat-copy">' + bi(D.ui.featuredBook, 'p', 'eyebrow') + '<h2 id="feat-h" class="feat-title">' + bi(fb.title) + '</h2>' +
    bi(h.featuredHook, 'p', 'lead') + editionsBlock(fb) +
    '<p class="cta-row">' + aFile(file, 'books/' + fb.slug + '.html', bi(D.ui.aboutBookLabel) + ARROW, 'btn') + '</p></div></div></section>';

  const about = '<section class="teaser teaser-about" aria-labelledby="ab-h"><div class="wrap about-teaser">' + portrait(file, 'portrait-sm') + '<div>' +
    '<h2 class="sec-title" id="ab-h">' + bi(D.ui.aboutTeaser) + '</h2>' + bi(D.about.shortBio, 'p', 'lead') +
    '<p>' + aFile(file, 'about.html', bi(D.ui.readMore) + ARROW, 'arrow-link') + '</p></div></div></section>';

  const strip = h.bookStrip.slice(0, 4).map((s) => bookBy[s]);
  const books = '<section class="teaser" aria-labelledby="bk-h"><div class="wrap"><div class="sec-row">' + sectionHead(D.ui.booksHeading, 'bk-h') +
    aFile(file, 'books.html', bi(D.ui.allBooks) + ARROW, 'arrow-link') + '</div>' +
    '<ul class="book-grid book-strip">' + strip.map((b) => bookCard(file, b)).join('') + '</ul></div></section>';

  const themes = '<section class="teaser teaser-alt" aria-labelledby="th-h"><div class="wrap"><div class="sec-row">' + sectionHead(D.ui.themesHeading, 'th-h') +
    aFile(file, 'themes.html', bi(D.ui.allThemes) + ARROW, 'arrow-link') + '</div>' + bi(h.themesLead, 'p', 'lede') +
    '<ol class="theme-chips">' + D.themes.map((t, i) => '<li>' + aFile(file, 'themes.html#theme-' + t.id, '<span class="tc-n" aria-hidden="true">' + bi({ en: String(i + 1), ne: dev(i + 1) }) + '</span><span class="tc-t">' + bi(t.title) + '</span>', 'theme-chip') + '</li>').join('') + '</ol></div></section>';

  const awards = '<section class="teaser" aria-labelledby="aw-h"><div class="wrap duo"><div>' + sectionHead(D.ui.awardsHeading, 'aw-h') + bi(h.awardsLead, 'p', 'lede') +
    '<ol class="award-list">' + D.work.awards.map((a) => '<li><span class="aw-year">' + whenSpan(a.when, 'aw-when') + '</span><span class="aw-name">' + bi(a.name) + '</span></li>').join('') + '</ol>' +
    '<p class="more">' + aFile(file, 'work.html#awards', bi(D.ui.allWork) + ARROW, 'arrow-link') + '</p></div>' +
    '<div>' + sectionHead(D.ui.researchHeading, 'rs-h') + bi(h.researchLead, 'p', 'lede') +
    '<ul class="pick-list">' + h.researchPicks.map((id) => { const r = researchBy[id]; return '<li><span class="pk-t">' + bi(r.title) + '</span><span class="pk-m">' + (r.org ? bi(r.org) : '') + (r.org && r.when ? '<span aria-hidden="true"> · </span>' : '') + whenSpan(r.when, 'pk-w') + '</span></li>'; }).join('') + '</ul>' +
    '<p class="more">' + aFile(file, 'work.html#research', bi(D.ui.researchHeading) + ARROW, 'arrow-link') + '</p></div></div></section>';

  const gal = GALLERY_ON ? gallery_teaser(file) : '';
  const cta = '<section class="cta-band" aria-labelledby="cta-h"><div class="wrap cta-inner"><h2 id="cta-h" class="cta-title">' + bi(D.pages.contact.heading) + '</h2>' + bi(D.pages.contact.intro, 'p') +
    '<p>' + aFile(file, 'contact.html', bi(D.ui.writeEmail) + ARROW, 'btn btn-light') + '</p></div></section>';
  return layout({ file, key: 'home', title: D.pages.home.title, desc: D.pages.home.description, body: hero + featured + about + books + homeRecent(file) + themes + awards + gal + cta, jsonld: [personLd(), { '@context': 'https://schema.org', '@type': 'WebSite', name: D.meta.siteTitle.en, url: absUrl('index.html'), inLanguage: ['en', 'ne'] }] });
}

function editionsBlock(b) {
  if (!(b.translations && b.translations.length) && !(b.inPreparation && b.inPreparation.length)) return '';
  let s = '<dl class="editions">';
  if (b.translations && b.translations.length) s += '<div><dt>' + bi(D.ui.translationsLabel) + '</dt><dd><ul class="pills">' + b.translations.map((t) => '<li>' + bi(t) + '</li>').join('') + '</ul></dd></div>';
  if (b.inPreparation && b.inPreparation.length) s += '<div><dt>' + bi(D.ui.inPreparationLabel) + '</dt><dd><ul class="pills pills-soft">' + b.inPreparation.map((t) => '<li>' + bi(t) + '</li>').join('') + '</ul></dd></div>';
  return s + '</dl>';
}

function pageAbout() {
  const file = 'about.html', a = D.about;
  const kinds = Object.keys(D.ui.kinds).filter((k) => a.timeline.some((t) => t.kind === k));
  const facts = '<dl class="facts">' + a.quickFacts.map((f) => '<div><dt>' + bi(f.label) + '</dt><dd>' + bi(f.value) + '</dd></div>').join('') + '</dl>';
  const filters = '<div class="filters" data-tl-filters hidden><span class="f-label" id="tl-f">' + bi(D.ui.timelineLegend) + '</span><div class="chips" role="group" aria-labelledby="tl-f">' +
    '<button type="button" class="chip" data-kind="all" aria-pressed="true">' + bi(D.ui.timelineAll) + '</button>' +
    kinds.map((k) => '<button type="button" class="chip" data-kind="' + k + '" aria-pressed="false">' + bi(D.ui.kinds[k]) + '</button>').join('') + '</div></div>';
  const tl = '<ol class="timeline">' + a.timeline.map((t) => '<li data-kind="' + t.kind + '"><span class="t-when">' + whenSpan(t.when, 't-year') + '</span><span class="t-body">' + bi(D.ui.kinds[t.kind], 'span', 't-kind') + bi(t.text, 'span', 't-text') + '</span></li>').join('') + '</ol>';
  const body = pageHead('about') + '<div class="wrap about-grid"><aside class="about-side">' + portrait(file, 'portrait-lg') +
    '<h2 class="sec-title sec-small" id="facts-h">' + bi(D.ui.quickFactsLabel) + '</h2>' + facts + '</aside>' +
    '<div class="bio"><div class="prose">' + bi(a.shortBio, 'p', 'lead') + paras(a.longBio) + '</div></div></div>' +
    '<section class="facts-sec" aria-labelledby="timeline-h"><div class="wrap">' + sectionHead(D.ui.timelineLabel, 'timeline-h') + filters + tl + '</div></section>';
  return layout({ file, key: 'about', title: D.pages.about.title, desc: D.pages.about.description, body, jsonld: [personLd(), crumbLd([D.ui.breadcrumbHome, D.pages.about.heading])] });
}

function pageBooks() {
  const file = 'books.html';
  const used = D.genres.filter((g) => D.books.some((b) => b.genre === g.id));
  const chip = (value, label, pressed) => '<button type="button" class="chip" data-filter="genre" data-value="' + esc(value) + '" aria-pressed="' + pressed + '">' + bi(label) + '</button>';
  const total = D.books.length;
  const filters = '<div class="filters" data-filters hidden><span class="f-label" id="fg-genre">' + bi(D.ui.filterLabel) + '</span><div class="chips" role="group" aria-labelledby="fg-genre">' +
    chip('all', D.ui.filterAll, 'true') + used.map((g) => chip(g.id, g.label, 'false')).join('') + '</div>' +
    '<p class="f-count" aria-live="polite" data-total="' + total + '" data-count-tpl>' + tplSpans(D.ui.filterCount, { shown: total, total }) + '</p></div>';
  const grid = '<ul class="book-grid" data-grid>' + D.books.map((b) => bookCard(file, b)).join('') + '</ul>';
  const body = pageHead('books') + '<div class="wrap">' + filters + grid + '</div>';
  return layout({ file, key: 'books', title: D.pages.books.title, desc: D.pages.books.description, body, jsonld: [crumbLd([D.ui.breadcrumbHome, D.pages.books.heading])] });
}

function pageBook(b, idx) {
  const file = 'books/' + b.slug + '.html';
  const g = genreBy[b.genre];
  const prev = D.books[idx - 1], next = D.books[idx + 1];
  const rows = [];
  rows.push([D.ui.genreLabel, '<a href="' + esc(relPath(file, 'books.html')) + '#genre=' + b.genre + '">' + bi(g.label) + '</a>']);
  rows.push([D.ui.nepaliTitleLabel, '<span class="always" lang="ne">' + esc(b.title.ne) + '</span>', 'row-en-only']);
  if (b.language) rows.push([D.ui.languageLabel, bi(b.language)]);
  if (b.year) rows.push([D.ui.yearLabel, bi({ en: String(b.year), ne: dev(b.year) })]);
  if (b.publisher) rows.push([D.ui.publisherLabel, bi(b.publisher)]);
  if (b.pages) rows.push([D.ui.pagesLabel, bi({ en: String(b.pages), ne: dev(b.pages) })]);
  if (b.isbn) rows.push([D.ui.isbnLabel, '<span>' + esc(b.isbn) + '</span>']);
  /* the Nepali-title row only helps English readers: CSS hides it in Nepali mode */
  const dl = '<dl class="meta-list">' + rows.map((r) => '<div' + (r[2] ? ' class="' + r[2] + '"' : '') + '><dt>' + bi(r[0]) + '</dt><dd>' + r[1] + '</dd></div>').join('') + '</dl>';
  const actions = [];
  if (b.pdf) actions.push(A(file, b.pdf, bi(D.ui.openPdf), 'btn', 'download'));
  (b.links || []).forEach((l, i) => actions.push(A(file, l.href, bi(l.label) + EXT + (/^https?:/.test(l.href) ? extNote() : ''), i === 0 && !b.pdf ? 'btn' : 'btn btn-ghost')));
  const themes = themesOfBook[b.slug];
  const same = D.books.filter((x) => x.genre === b.genre && x.slug !== b.slug);
  const more = (same.length ? same : D.books.filter((x) => x.slug !== b.slug)).slice(0, 4);
  const secs = [];
  secs.push('<section class="b-sec" aria-labelledby="ab-h"><h2 class="sec-title sec-small" id="ab-h">' + bi(D.ui.aboutBookLabel) + '</h2>' +
    (b.summary ? bi(b.summary, 'p', 'lead') : '') + (b.blurb ? '<div class="prose">' + paras(b.blurb) + '</div>' : '') + editionsBlock(b) +
    (!b.year && !b.publisher && !b.pdf && !(b.links && b.links.length) ? bi(D.ui.detailsPending, 'p', 'pending') : '') + '</section>');
  if (b.excerpt) secs.push('<section class="b-sec" aria-labelledby="ex-h"><h2 class="sec-title sec-small" id="ex-h">' + bi(D.ui.excerptLabel) + '</h2><div class="excerpt prose">' + paras(b.excerpt) + '</div></section>');
  if (themes.length) secs.push('<section class="b-sec" aria-labelledby="rel-h"><h2 class="sec-title sec-small" id="rel-h">' + bi(D.ui.relatedThemes) + '</h2><ul class="theme-links">' +
    themes.map((t) => '<li><a href="' + esc(relPath(file, 'themes.html')) + '#theme-' + t.id + '">' + bi(t.title) + '</a>' + bi(t.summary, 'span', 'tl-sum') + '</li>').join('') + '</ul></section>');
  const pn = '<nav class="pn" aria-label="' + esc(navLabel('books').en) + '" data-label-en="' + esc(navLabel('books').en) + '" data-label-ne="' + esc(navLabel('books').ne) + '">' +
    (prev ? aFile(file, 'books/' + prev.slug + '.html', '<span class="pn-k">&larr; ' + bi(D.ui.prevBook) + '</span><span class="pn-t">' + bi(prev.title) + '</span>', 'pn-prev', 'rel="prev"') : aFile(file, 'books.html', '<span class="pn-k">&larr;</span><span class="pn-t">' + bi(D.ui.allBooks) + '</span>', 'pn-prev')) +
    (next ? aFile(file, 'books/' + next.slug + '.html', '<span class="pn-k">' + bi(D.ui.nextBook) + ' &rarr;</span><span class="pn-t">' + bi(next.title) + '</span>', 'pn-next', 'rel="next"') : aFile(file, 'books.html', '<span class="pn-k">&rarr;</span><span class="pn-t">' + bi(D.ui.allBooks) + '</span>', 'pn-next')) + '</nav>';
  const body = '<div class="page-head book-head"><div class="wrap">' + crumbs(file, [{ file: 'books.html', label: navLabel('books') }, { file, label: b.title }]) + '</div></div>' +
    '<article class="wrap book-page"><div class="book-hero"><div class="book-cover">' + cover(b, { from: file, eager: true }) + '</div><div class="book-info">' +
    bi(g.label, 'p', 'eyebrow') + '<h1 class="page-title book-title">' + bi(b.title) + '</h1>' + (b.subtitle ? bi(b.subtitle, 'p', 'lede') : '') +
    '<p class="by">' + bi(D.ui.byAuthor) + ' ' + bi(D.meta.authorName) + '</p>' + dl +
    (actions.length ? '<p class="cta-row">' + actions.join('') + '</p>' : '') + '</div></div>' +
    '<div class="book-body">' + secs.join('') + '</div>' +
    '<section class="b-sec more-books" aria-labelledby="mb-h"><h2 class="sec-title sec-small" id="mb-h">' + bi(same.length ? D.ui.moreInField : D.ui.moreBooks) + '</h2><ul class="book-grid book-strip">' + more.map((x) => bookCard(file, x)).join('') + '</ul></section>' +
    pn + '</article>';
  const bk = { '@context': 'https://schema.org', '@type': 'Book', name: b.title.en, alternateName: b.title.ne, url: absUrl(file), genre: g.label.en, author: { '@type': 'Person', name: D.meta.authorName.en, '@id': absUrl('index.html') + '#person' } };
  if (b.year) bk.datePublished = String(b.year);
  if (b.publisher) bk.publisher = { '@type': 'Organization', name: b.publisher.en };
  if (b.pages) bk.numberOfPages = b.pages;
  if (b.isbn) bk.isbn = b.isbn;
  if (b.summary) bk.description = b.summary.en;
  if (b.cover) bk.image = D.meta.siteUrl.replace(/\/+$/, '') + '/' + b.cover;
  const ttl = T(b.title.en + ' | Dr. Vijay Prasad Mishra', b.title.ne + ' | डा. विजय प्रसाद मिश्र');
  const desc = b.summary ? T(b.summary.en + ' A book by Dr. Vijay Prasad Mishra.', b.summary.ne + ' डा. विजय प्रसाद मिश्रको पुस्तक।') : T('A book by Dr. Vijay Prasad Mishra.', 'डा. विजय प्रसाद मिश्रको पुस्तक।');
  return layout({ file, key: 'books', bodyClass: 'book', title: ttl, desc, body, ogType: 'book', jsonld: [personLd(), bk, crumbLd([D.ui.breadcrumbHome, navLabel('books'), b.title])] });
}

function pageThemes() {
  const file = 'themes.html';
  const toc = '<nav class="toc" aria-label="' + esc(D.pages.themes.heading.en) + '" data-label-en="' + esc(D.pages.themes.heading.en) + '" data-label-ne="' + esc(D.pages.themes.heading.ne) + '"><div class="wrap"><ol>' +
    D.themes.map((t, i) => '<li><a href="#theme-' + t.id + '"><span class="toc-n" aria-hidden="true">' + bi({ en: String(i + 1), ne: dev(i + 1) }) + '</span><span class="toc-t">' + bi(t.title) + '</span></a></li>').join('') + '</ol></div></nav>';
  const themes = D.themes.map((t, i) => {
    const bks = t.bookSlugs.map((s) => bookBy[s]);
    return '<article class="theme" id="theme-' + t.id + '" aria-labelledby="th-' + t.id + '"><div class="theme-side"><span class="bignum" aria-hidden="true">' + bi({ en: String(i + 1).padStart(2, '0'), ne: dev(String(i + 1).padStart(2, '0')) }) + '</span>' +
      '<ul class="kw" aria-label="' + esc(D.ui.keyWords.en) + '" data-label-en="' + esc(D.ui.keyWords.en) + '" data-label-ne="' + esc(D.ui.keyWords.ne) + '">' + t.keywords.map((k) => '<li>' + bi(k) + '</li>').join('') + '</ul></div>' +
      '<div class="theme-main"><h2 class="theme-title" id="th-' + t.id + '">' + bi(t.title) + '</h2>' + bi(t.summary, 'p', 'lead') + '<div class="prose">' + paras(t.body) + '</div>' +
      '<div class="theme-books"><p class="f-label">' + bi(D.ui.relatedBooks) + '</p><ul>' + bks.map((b) => '<li>' + aFile(file, 'books/' + b.slug + '.html', cover(b, { from: file, decorative: true }) + '<span class="tb-t">' + bi(b.title) + '</span>', 'tb') + '</li>').join('') + '</ul></div></div></article>';
  }).join('');
  const body = pageHead('themes') + toc + '<div class="wrap themes">' + themes + '</div>';
  return layout({ file, key: 'themes', title: D.pages.themes.title, desc: D.pages.themes.description, body, jsonld: [crumbLd([D.ui.breadcrumbHome, D.pages.themes.heading])] });
}

function detailsGroup(title, count, innerHtml, open, id) {
  return '<details class="group"' + (open ? ' open' : '') + (id ? ' id="' + id + '"' : '') + '><summary><span class="g-title">' + bi(title) + '</span><span class="g-count" aria-hidden="true">' + bi({ en: String(count), ne: dev(count) }) + '</span></summary><div class="g-body">' + innerHtml + '</div></details>';
}
const itemRow = (i) => '<li>' + (i.when ? '<span class="i-when">' + whenSpan(i.when, 'when') + '</span>' : '<span class="i-when i-none" aria-hidden="true">·</span>') +
  '<span class="i-body"><span class="i-title">' + bi(i.title) + '</span>' + (i.org ? bi(i.org, 'span', 'i-org') : '') + '</span></li>';

function pageWork() {
  const file = 'work.html', w = D.work, tr = w.training;
  const idx = '<nav class="toc toc-work" aria-label="' + esc(D.ui.workIndexLabel.en) + '" data-label-en="' + esc(D.ui.workIndexLabel.en) + '" data-label-ne="' + esc(D.ui.workIndexLabel.ne) + '"><div class="wrap"><ol>' +
    [['awards', D.ui.awardsHeading], ['media', D.ui.mediaHeading], ['research', D.ui.researchHeading], ['training', D.ui.trainingHeading]].map((x, i) => '<li><a href="#' + x[0] + '"><span class="toc-n" aria-hidden="true">' + bi({ en: String(i + 1), ne: dev(i + 1) }) + '</span><span class="toc-t">' + bi(x[1]) + '</span></a></li>').join('') + '</ol></div></nav>';
  const awards = '<section class="work-sec" id="awards" aria-labelledby="aw-h"><div class="wrap">' + sectionHead(D.ui.awardsHeading, 'aw-h') + bi(D.ui.awardsLead, 'p', 'lede') +
    '<ol class="award-cards">' + w.awards.map((a) => '<li class="award-card"><span class="ac-year">' + whenSpan(a.when, 'ac-when') + '</span><span class="ac-name">' + bi(a.name) + '</span></li>').join('') + '</ol></div></section>';
  const media = '<section class="work-sec work-alt" id="media" aria-labelledby="md-h"><div class="wrap">' + sectionHead(D.ui.mediaHeading, 'md-h') +
    '<div class="groups">' + w.mediaGroups.map((g, i) => detailsGroup(g.title, g.items.length, '<ul class="item-list">' + g.items.map(itemRow).join('') + '</ul>', true)).join('') + '</div></div></section>';
  const research = '<section class="work-sec" id="research" aria-labelledby="rs-h"><div class="wrap">' + sectionHead(D.ui.researchHeading, 'rs-h') +
    '<div class="groups">' + w.researchGroups.map((g, i) => detailsGroup(g.title, g.items.length, '<ul class="item-list">' + g.items.map(itemRow).join('') + '</ul>', i < 2)).join('') + '</div></div></section>';
  const training = '<section class="work-sec work-alt" id="training" aria-labelledby="tn-h"><div class="wrap">' + sectionHead(D.ui.trainingHeading, 'tn-h') +
    '<div class="stat"><span class="stat-num">' + bi({ en: tr.districts + '+', ne: dev(tr.districts) + '+' }) + '</span>' + bi(D.ui.districtsStat, 'span', 'stat-label') + '</div>' +
    '<div class="two-col"><div><h3 class="sub-title">' + bi(D.ui.trainingGiven) + '</h3><ul class="pills pills-wrap">' + tr.topics.map((t) => '<li>' + bi(t) + '</li>').join('') + '</ul>' +
    '<h3 class="sub-title">' + bi(D.ui.trainingPlaces) + '</h3><ul class="pills pills-wrap pills-soft">' + tr.places.map((t) => '<li>' + bi(t) + '</li>').join('') + '</ul>' +
    '<h3 class="sub-title">' + bi(D.ui.trainingOrganisers) + '</h3><ul class="pills pills-wrap pills-soft">' + tr.organisers.map((t) => '<li>' + bi(t) + '</li>').join('') + '</ul></div>' +
    '<div><h3 class="sub-title">' + bi(D.ui.trainingReceived) + '</h3><ul class="item-list">' + tr.received.map(itemRow).join('') + '</ul></div></div></div></section>';
  const body = pageHead('work') + idx + awards + media + research + training;
  return layout({ file, key: 'work', title: D.pages.work.title, desc: D.pages.work.description, body, jsonld: [crumbLd([D.ui.breadcrumbHome, D.pages.work.heading])] });
}

/* ---- articles ---- */
const yearT = (y) => ({ en: String(y), ne: dev(y) });
const articleYear = (a) => a.year || +String(a.date).slice(0, 4);
const kindT = (a) => D.ui.articleKinds[a.kind || 'article'];
const langNameT = (l) => (l === 'en' ? T('English', 'अङ्ग्रेजी') : T('Nepali', 'नेपाली'));
const venueLine = (a) => {
  if (!a.venue) return '';
  let s = bi(a.venue);
  if (a.volume) {
    const vi = fill(D.ui.volIssueFmt, { v: a.volume, n: a.issue || '' });
    s += '<span aria-hidden="true"> · </span>' + bi(a.issue ? vi : T('Vol. ' + a.volume, 'खण्ड ' + dev(a.volume)));
  }
  return s + '<span aria-hidden="true"> · </span>' + bi(yearT(articleYear(a)));
};
const doiUrl = (a) => 'https://doi.org/' + a.doi;

/* Typographic thumbnail built from the title (the same idea as the book covers). No scraped images. */
function articleThumb(a) {
  const g = genreBy[a.genre || 'history'];
  const titles = LANGS.map((l) => '<span lang="' + l + '" class="at-title at-' + lenClass(a.title[l]) + '">' + esc(a.title[l]) + '</span>').join('');
  return '<span class="ar-thumb tone-' + g.tone + '" aria-hidden="true"><span class="at-frame"><span class="at-kind">' + bi(kindT(a)) + '</span><span class="at-mid">' + titles + '</span>' +
    '<span class="at-foot"><span class="at-venue">' + (a.venue ? bi(a.venue) : '') + '</span><span class="at-year">' + bi(yearT(articleYear(a))) + '</span></span></span></span>';
}
function citeText(a) {
  const parts = CITE_NAME.split(/\s+/), last = parts.pop();
  let names = last + ', ' + parts.map((x) => x[0] + '.').join(' ');
  (a.coauthors || []).forEach((c) => { const q = c.split(/\s+/), l = q.pop(); names += ', ' + l + ', ' + q.map((x) => x[0] + '.').join(' '); });
  return names + ' (' + articleYear(a) + '). ' + (a.citeTitle || a.title.en) + '. ' + (a.venueEn || '') + (a.volume ? ', ' + a.volume + (a.issue ? '(' + a.issue + ')' : '') : '') +
    (a.pages ? ', ' + a.pages.replace('-', '\u2013') : '') + '. ' + (a.doi ? doiUrl(a) : a.url || '');
}
function articleButtons(from, a, small) {
  const out = [];
  const sz = small ? ' btn-small' : '';
  if (a.url) out.push(A(from, a.url, bi(D.ui.readOnNepjol) + EXT + extNote(), 'btn' + sz));
  if (a.doi) out.push(A(from, doiUrl(a), bi(D.ui.doiLabel) + EXT + extNote(), 'btn btn-ghost' + sz));
  if (a.pdf) out.push(A(from, a.pdf, bi(D.ui.openPdf), 'btn btn-ghost' + sz, 'download'));
  return out.join('');
}
const themeTags = (from, a) => (a.themeIds && a.themeIds.length ? '<ul class="ar-tags" aria-label="' + esc(D.ui.themesLabel.en) + '" data-label-en="' + esc(D.ui.themesLabel.en) + '" data-label-ne="' + esc(D.ui.themesLabel.ne) + '">' +
  a.themeIds.map((id) => '<li>' + aFile(from, 'themes.html#theme-' + id, bi(themeBy[id].title)) + '</li>').join('') + '</ul>' : '');

function articleCard(from, a) {
  const href = relPath(from, 'articles/' + a.slug + '.html');
  return '<li class="article-card">' +
    '<a class="ar-thumb-link" href="' + esc(href) + '" tabindex="-1" aria-hidden="true">' + articleThumb(a) + '</a>' +
    '<div class="ar-body"><p class="ar-meta">' + bi(kindT(a), 'span', 'ar-kind') + bi(T('In ' + langNameT(a.lang || 'ne').en, langNameT(a.lang || 'ne').ne + 'मा'), 'span', 'ar-langname') + '</p>' +
    '<h2 class="ar-title"><a href="' + esc(href) + '">' + bi(a.title) + '</a></h2>' +
    '<p class="ar-venue">' + venueLine(a) + '</p>' +
    bi(a.summary, 'p', 'ar-sum') + (a.noteCredit === false ? '' : bi(D.ui.summaryCredit, 'p', 'ar-credit')) +
    themeTags(from, a) +
    '<p class="cta-row ar-actions">' + articleButtons(from, a, true) + '</p></div></li>';
}
function pageArticles() {
  const file = 'articles.html';
  let inner;
  if (ARTICLES.length) inner = '<ul class="article-list">' + ARTICLES.map((a) => articleCard(file, a)).join('') + '</ul>';
  else inner = '<div class="empty-state"><span class="es-mark always" aria-hidden="true" lang="ne">लेख</span><h2 class="es-title">' + bi(D.ui.articlesEmptyTitle) + '</h2>' + bi(D.ui.articlesEmptyText, 'p') +
    bi(D.ui.articlesEmptyKinds, 'p', 'es-kinds') +
    '<p class="cta-row">' + aFile(file, 'books.html', bi(D.ui.allBooks) + ARROW, 'btn') + aFile(file, 'work.html#research', bi(D.ui.researchHeading) + ARROW, 'btn btn-ghost') + '</p></div>';
  const body = pageHead('articles') + '<div class="wrap">' + inner + '</div>';
  return layout({ file, key: 'articles', title: D.pages.articles.title, desc: D.pages.articles.description, body, jsonld: [crumbLd([D.ui.breadcrumbHome, D.pages.articles.heading])] });
}
function scholarMeta(a) {
  const m = (n, v) => (v ? '<meta name="' + n + '" content="' + esc(v) + '">\n' : '');
  const dateStr = (a.date || String(a.year)).replace(/-/g, '/');
  let s = m('citation_title', a.citeTitle || a.title.en);
  s += m('citation_author', CITE_NAME);
  (a.coauthors || []).forEach((c) => { s += m('citation_author', c); });
  s += m('citation_publication_date', dateStr) + m('citation_journal_title', a.venueEn) + m('citation_issn', a.issn) + m('citation_volume', a.volume) + m('citation_issue', a.issue);
  if (a.pages) { const pp = a.pages.split('-'); s += m('citation_firstpage', pp[0]) + m('citation_lastpage', pp[1]); }
  s += m('citation_doi', a.doi) + m('citation_language', a.lang || 'ne') + m('citation_abstract_html_url', a.url);
  return s;
}
function articleLd(a, file) {
  const o = { '@context': 'https://schema.org', '@type': 'ScholarlyArticle', headline: a.title.en, alternativeHeadline: a.title.ne, name: a.citeTitle || a.title.en, inLanguage: a.lang || 'ne', url: absUrl(file),
    author: [{ '@type': 'Person', '@id': absUrl('index.html') + '#person', name: D.meta.authorName.en, alternateName: a.publishedAs && NAME_OK.test(a.publishedAs) ? a.publishedAs : undefined }].concat((a.coauthors || []).map((c) => ({ '@type': 'Person', name: c }))),
    description: a.summary.en, datePublished: a.date || String(a.year) };
  if (a.pages) { const pp = a.pages.split('-'); o.pageStart = pp[0]; o.pageEnd = pp[1]; }
  if (a.doi) { o.identifier = { '@type': 'PropertyValue', propertyID: 'DOI', value: a.doi }; o.sameAs = doiUrl(a); }
  if (a.venueEn) {
    let part = { '@type': 'Periodical', name: a.venueEn }; if (a.issn) part.issn = a.issn;
    if (a.volume) part = { '@type': 'PublicationVolume', volumeNumber: a.volume, isPartOf: part };
    if (a.issue) part = { '@type': 'PublicationIssue', issueNumber: a.issue, isPartOf: part };
    o.isPartOf = part;
  }
  return o;
}
function pageArticle(a, idx) {
  const file = 'articles/' + a.slug + '.html';
  const prev = ARTICLES[idx - 1], next = ARTICLES[idx + 1];
  const rel = a.bookSlug ? bookBy[a.bookSlug] : null;
  const acts = articleButtons(file, a, false);
  const pn = '<nav class="pn" aria-label="' + esc(navLabel('articles').en) + '" data-label-en="' + esc(navLabel('articles').en) + '" data-label-ne="' + esc(navLabel('articles').ne) + '">' +
    (prev ? aFile(file, 'articles/' + prev.slug + '.html', '<span class="pn-k">&larr; ' + bi(D.ui.prevArticle) + '</span><span class="pn-t">' + bi(prev.title) + '</span>', 'pn-prev', 'rel="prev"') : aFile(file, 'articles.html', '<span class="pn-k">&larr;</span><span class="pn-t">' + bi(D.ui.allArticles) + '</span>', 'pn-prev')) +
    (next ? aFile(file, 'articles/' + next.slug + '.html', '<span class="pn-k">' + bi(D.ui.nextArticle) + ' &rarr;</span><span class="pn-t">' + bi(next.title) + '</span>', 'pn-next', 'rel="next"') : aFile(file, 'articles.html', '<span class="pn-k">&rarr;</span><span class="pn-t">' + bi(D.ui.allArticles) + '</span>', 'pn-next')) + '</nav>';
  const rows = [];
  if (a.venue) rows.push([D.ui.journalLabel, bi(a.venue)]);
  if (a.volume) rows.push([D.ui.volumeIssueLabel, bi(a.issue ? fill(D.ui.volIssueFmt, { v: a.volume, n: a.issue }) : T('Vol. ' + a.volume, 'खण्ड ' + dev(a.volume)))]);
  if (a.pages) { const pp = a.pages.split('-'); rows.push([D.ui.pagesLabel, bi(fill(D.ui.pagesFmt, { a: pp[0], b: pp[1] }))]); }
  rows.push([D.ui.yearLabel, bi(yearT(articleYear(a)))]);
  rows.push([D.ui.articleLangLabel, bi(langNameT(a.lang || 'ne'))]);
  if (a.publishedAs) rows.push([D.ui.publishedAsLabel, '<!--ap--><span>' + esc(a.publishedAs) + '</span>' + (a.publishedAsNote ? ' (' + bi(a.publishedAsNote) + ')' : '') + '<!--/ap-->']);
  if (a.doi) rows.push([D.ui.doiLabel, A(file, doiUrl(a), esc(a.doi) + extNote())]);
  if (a.issn) rows.push([T('ISSN', 'आइएसएसएन'), '<span>' + esc(a.issn) + '</span>']);
  const dl = '<dl class="meta-list">' + rows.map((r) => '<div><dt>' + bi(r[0]) + '</dt><dd>' + r[1] + '</dd></div>').join('') + '</dl>';
  const body = '<div class="page-head entry-head"><div class="wrap narrow">' + crumbs(file, [{ file: 'articles.html', label: navLabel('articles') }, { file, label: a.title }]) +
    '<p class="entry-meta">' + bi(kindT(a), 'span', 'ar-kind') + '<span>' + bi(yearT(articleYear(a))) + '</span></p>' +
    '<h1 class="page-title">' + bi(a.title) + '</h1>' + bi(a.summary, 'p', 'lede') + (a.noteCredit === false ? '' : bi(D.ui.summaryCredit, 'p', 'ar-credit')) +
    (acts ? '<p class="cta-row">' + acts + '</p>' : '') + '</div></div>' +
    '<article class="wrap narrow entry">' + dl +
    '<section class="cite-sec" aria-labelledby="cite-h"><h2 class="sec-title sec-small" id="cite-h">' + bi(D.ui.citeLabel) + '</h2><p class="citation">' + esc(citeText(a)) + '</p></section>' +
    (a.body ? '<div class="prose">' + paras(a.body) + '</div>' : '') +
    (a.url ? bi(D.ui.articleHostNote, 'p', 'host-note') : '') + themeTags(file, a) +
    (a.tags && a.tags.length ? '<ul class="pills pills-wrap">' + a.tags.map((t) => '<li>' + bi(t) + '</li>').join('') + '</ul>' : '') +
    (rel ? '<aside class="rel-book" aria-labelledby="rb-h"><h2 id="rb-h" class="f-label">' + bi(D.ui.relatedBooks) + '</h2>' + aFile(file, 'books/' + rel.slug + '.html', cover(rel, { from: file, decorative: true }) + '<span class="card-title">' + bi(rel.title) + '</span>', 'rb-link') + '</aside>' : '') +
    pn + '</article>';
  const jsonld = [personLd(), articleLd(a, file), crumbLd([D.ui.breadcrumbHome, navLabel('articles'), a.title])];
  return layout({ file, key: 'articles', bodyClass: 'entry', title: T(a.title.en + ' | Dr. Vijay Prasad Mishra', a.title.ne + ' | डा. विजय प्रसाद मिश्र'), desc: a.summary, body, ogType: 'article', jsonld, head: scholarMeta(a) });
}

/* ---- talks and interviews ---- */
const watchUrl = (v) => 'https://www.youtube.com/' + (v.format === 'short' ? 'shorts/' : 'watch?v=') + v.youtubeId;
const fmtDuration = (d) => T(d, dev(d));
/* Poster: a credited still when v.thumb is set, otherwise a designed card. Nothing is requested from YouTube. */
function posterArt(from, v) {
  const play = '<span class="vp-icon" aria-hidden="true"></span>';
  if (v.thumb) return '<img class="vp-img" src="' + esc(relPath(from, v.thumb)) + '" alt="" width="' + v.thumbW + '" height="' + v.thumbH + '" loading="lazy" decoding="async">' + play;
  return '<span class="vp-art tone-3" aria-hidden="true"><span class="vp-art-in"><span class="vp-art-kind">' + bi(D.ui.videoKinds[v.kind || 'talk']) + '</span><span class="vp-art-title">' + bi(v.title) + '</span><span class="vp-art-src">' + bi(v.channel) + '</span></span></span>' + play;
}
function videoCard(from, v) {
  const lbl = LANGS.map((l) => '<span lang="' + l + '">' + esc(D.ui.playVideo[l] + ': ' + v.title[l]) + '</span>').join('');
  const meta = bi(D.ui.videoKinds[v.kind || 'talk'], 'span', 'ar-kind') + (v.format === 'short' ? bi(D.ui.formatShort, 'span') : '') +
    '<span>' + bi(fmtDuration(v.duration)) + '</span><time datetime="' + v.date + '">' + bi(dateT(v.date)) + '</time>';
  return '<li class="video-card video-' + v.format + '">' +
    '<div class="vp vp-' + v.format + '" data-vp data-yt="' + esc(v.youtubeId) + '" data-title-en="' + esc(v.title.en) + '" data-title-ne="' + esc(v.title.ne) + '"><div class="vp-stage">' + posterArt(from, v) +
    '<button type="button" class="vp-play" hidden><span class="sr-only">' + lbl + '</span></button></div></div>' +
    '<div class="vc-body"><p class="ar-meta">' + meta + '</p><h3 class="vc-title">' + bi(v.title) + '</h3>' + bi(v.summary, 'p', 'vc-sum') +
    '<p class="vc-credit">' + bi(v.credit) + '</p>' +
    '<p class="cta-row">' + A(from, watchUrl(v), bi(D.ui.watchOnYoutube) + EXT + extNote(), 'btn btn-ghost btn-small') + '</p></div></li>';
}
function pageVideos() {
  const file = 'videos.html';
  const shorts = VIDEOS.filter((v) => v.format === 'short'), longs = VIDEOS.filter((v) => v.format !== 'short');
  const sec = (id, title, list, cls) => (list.length ? '<section class="vid-sec" aria-labelledby="' + id + '"><h2 class="sec-title sec-small" id="' + id + '">' + bi(title) + '</h2><ul class="video-grid ' + cls + '">' + list.map((v) => videoCard(file, v)).join('') + '</ul></section>' : '');
  const note = '<p class="videos-note">' + bi(D.ui.videosNote, 'span') + ' <a href="mailto:' + esc(D.meta.email) + '">' + esc(D.meta.email) + '</a>.</p>';
  const body = pageHead('videos') + '<div class="wrap">' + sec('vid-long', D.ui.videosHeading, longs, 'video-grid-wide') + sec('vid-short', D.ui.shortsHeading, shorts, 'video-grid-short') + note + '</div>';
  return layout({ file, key: 'videos', title: D.pages.videos.title, desc: D.pages.videos.description, body, jsonld: [crumbLd([D.ui.breadcrumbHome, D.pages.videos.heading])] });
}

/* ---- home strip: latest two articles and one talk, hidden when there is nothing to show ---- */
function homeRecent(file) {
  const arts = ARTICLES.slice(0, 2), vid = VIDEOS[0];
  if (!arts.length && !vid) return '';
  const items = arts.map((a) => '<li class="rc"><a class="rc-link" href="' + esc(relPath(file, 'articles/' + a.slug + '.html')) + '">' + articleThumb(a) +
    '<span class="rc-text">' + bi(kindT(a), 'span', 'ar-kind') + '<span class="rc-title">' + bi(a.title) + '</span><span class="ar-venue">' + venueLine(a) + '</span></span></a></li>');
  if (vid) items.push('<li class="rc rc-video"><a class="rc-link" href="' + esc(relPath(file, 'videos.html')) + '"><span class="rc-poster">' + posterArt(file, vid) + '</span>' +
    '<span class="rc-text">' + bi(D.ui.videoKinds[vid.kind || 'talk'], 'span', 'ar-kind') + '<span class="rc-title">' + bi(vid.title) + '</span><span class="ar-venue">' + bi(vid.channel) + '</span></span></a></li>');
  const links = (arts.length ? aFile(file, 'articles.html', bi(D.ui.allArticles) + ARROW, 'arrow-link') : '') + (vid ? aFile(file, 'videos.html', bi(D.ui.allTalks) + ARROW, 'arrow-link') : '');
  return '<section class="teaser" aria-labelledby="rc-h"><div class="wrap"><div class="sec-row">' + sectionHead(D.ui.recentHeading, 'rc-h') + '<span class="sec-links">' + links + '</span></div>' +
    '<ul class="recent-grid">' + items.join('') + '</ul></div></section>';
}

function gallery_teaser(from) {
  const items = D.gallery.items.slice(0, 4);
  return '<section class="teaser" aria-labelledby="gl-h"><div class="wrap"><div class="sec-row">' + sectionHead(D.pages.gallery.heading, 'gl-h') + aFile(from, 'gallery.html', bi(D.pages.gallery.heading) + ARROW, 'arrow-link') + '</div>' +
    '<ul class="thumbs">' + items.map((i) => '<li>' + aFile(from, 'gallery.html', '<img src="' + esc(relPath(from, i.src)) + '" alt="' + esc(i.alt.en) + '" data-alt-en="' + esc(i.alt.en) + '" data-alt-ne="' + esc(i.alt.ne) + '" width="' + i.width + '" height="' + i.height + '" loading="lazy" decoding="async">', 'thumb') + '</li>').join('') + '</ul></div></section>';
}
function pageGallery() {
  const file = 'gallery.html', total = D.gallery.items.length;
  const items = '<ul class="g-grid" data-ggrid>' + D.gallery.items.map((i, n) => '<li class="g-item"><figure><button type="button" class="g-open" data-index="' + n + '" aria-haspopup="dialog"><img src="' + esc(relPath(file, i.src)) + '" alt="' + esc(i.alt.en) + '" data-alt-en="' + esc(i.alt.en) + '" data-alt-ne="' + esc(i.alt.ne) + '" width="' + i.width + '" height="' + i.height + '" loading="lazy" decoding="async"><span class="sr-only">' + bi(D.ui.openImage) + '</span></button>' +
    (i.caption || i.credit ? '<figcaption>' + (i.caption ? bi(i.caption, 'span', 'cap') : '') + (i.credit ? '<span class="credit">' + bi(D.ui.photoCreditLabel) + ': ' + bi(i.credit) + '</span>' : '') + '</figcaption>' : '') + '</figure></li>').join('') + '</ul>';
  const lb = '<dialog class="lightbox" id="lightbox" aria-labelledby="lb-cap"><div class="lb-inner">' +
    '<button type="button" class="lb-btn lb-close" data-lb="close"><span aria-hidden="true">&times;</span><span class="sr-only">' + bi(D.ui.closeImage) + '</span></button>' +
    '<button type="button" class="lb-btn lb-prev" data-lb="prev"><span aria-hidden="true">&lsaquo;</span><span class="sr-only">' + bi(D.ui.prevImage) + '</span></button>' +
    '<button type="button" class="lb-btn lb-next" data-lb="next"><span aria-hidden="true">&rsaquo;</span><span class="sr-only">' + bi(D.ui.nextImage) + '</span></button>' +
    '<figure class="lb-fig"><div class="lb-art" data-lb-art></div><figcaption id="lb-cap" data-lb-cap></figcaption></figure>' +
    '<p class="lb-count" aria-live="polite">' + tplSpans(D.ui.imageCounter, { i: 1, n: total }) + '</p></div></dialog>';
  const body = pageHead('gallery') + '<div class="wrap">' + items + '</div>' + lb;
  return layout({ file, key: 'gallery', title: D.pages.gallery.title, desc: D.pages.gallery.description, body, jsonld: [crumbLd([D.ui.breadcrumbHome, D.pages.gallery.heading])] });
}

function pageContact() {
  const file = 'contact.html', c = D.contact, email = D.meta.email;
  const cards = c.topics.map((t) => {
    const mk = (l) => 'mailto:' + email + '?subject=' + encodeURIComponent(t.subject[l]);
    return '<li class="topic"><h2 class="topic-title">' + bi(t.label) + '</h2>' + bi(t.note, 'p') +
      LANGS.map((l) => '<a lang="' + l + '" class="btn btn-ghost" href="' + esc(mk(l)) + '">' + esc(D.ui.writeEmail[l]) + '<span class="sr-only"> (' + esc(t.label[l]) + ')</span></a>').join('') + '</li>';
  }).join('');
  const addr = '<div class="addr"><p class="addr-k">' + bi(D.ui.emailLabel) + '</p><p class="addr-v"><a class="mail" id="mail-addr" href="mailto:' + esc(email) + '">' + esc(email) + '</a></p>' +
    '<button type="button" class="btn btn-small btn-ghost" data-copy="' + esc(email) + '" hidden>' + bi(D.ui.copyEmail) + '</button>' +
    '<p class="copied" role="status" aria-live="polite" data-copied data-en="' + esc(D.ui.copied.en) + '" data-ne="' + esc(D.ui.copied.ne) + '"></p></div>';
  const body = pageHead('contact') + '<div class="wrap contact-grid"><ul class="topics">' + cards + '</ul><aside class="contact-aside">' + portrait(file, 'portrait-sm contact-portrait') + addr + '</aside></div>';
  return layout({ file, key: 'contact', title: D.pages.contact.title, desc: D.pages.contact.description, body, jsonld: [personLd(), crumbLd([D.ui.breadcrumbHome, D.pages.contact.heading])] });
}

function pageNotFound() {
  const file = '404.html';
  ABSOLUTE = true;
  const links = NAV.map((n) => '<li>' + aFile(file, PAGE_FILE[n.key], bi(n.label), 'btn btn-ghost') + '</li>').join('');
  const body = pageHead('notFound') + '<div class="wrap"><p class="more">' + bi(D.ui.notFoundLinks, 'span', 'f-label') + '</p><ul class="nf-links">' + links + '</ul></div>';
  const html = layout({ file, key: 'notFound', bodyClass: 'notfound', title: D.pages.notFound.title, desc: D.pages.notFound.description, body, noindex: true });
  ABSOLUTE = false;
  return html;
}

/* ------------------------------------------------------------------ write + check */
function allPages() {
  const pages = [
    ['index.html', pageHome], ['about.html', pageAbout], ['books.html', pageBooks], ['themes.html', pageThemes],
    ['work.html', pageWork], ['articles.html', pageArticles], ['contact.html', pageContact], ['404.html', pageNotFound]
  ];
  if (GALLERY_ON) pages.push(['gallery.html', pageGallery]);
  D.books.forEach((b, i) => pages.push(['books/' + b.slug + '.html', () => pageBook(b, i)]));
  if (VIDEOS_ON) pages.push(['videos.html', pageVideos]);
  ARTICLES.forEach((a, i) => pages.push(['articles/' + a.slug + '.html', () => pageArticle(a, i)]));
  return pages;
}

function sitemap(files) {
  const urls = files.filter((f) => f !== '404.html').map((f) => '  <url><loc>' + esc(absUrl(f)) + '</loc></url>');
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.join('\n') + '\n</urlset>\n';
}
/* Content-Security-Policy: the only inline script on every page is the language picker in <head>; its hash is computed here so it can never go stale. */
const HEAD_SCRIPT_HASH = "'sha256-" + crypto.createHash('sha256').update(HEAD_SCRIPT, 'utf8').digest('base64') + "'";
const CSP = ["default-src 'self'", "script-src 'self' " + HEAD_SCRIPT_HASH, "style-src 'self'", "img-src 'self' data:", "font-src 'self'", "connect-src 'self'",
  'frame-src https://www.youtube-nocookie.com', "base-uri 'self'", "form-action 'self'", "object-src 'none'"].join('; ');
function vercelJson() {
  const cfg = {
    headers: [
      { source: '/assets/fonts/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/(.*)', headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Content-Security-Policy', value: CSP }
      ] }
    ]
  };
  return JSON.stringify(cfg, null, 2) + '\n';
}
const robots = () => 'User-agent: *\nAllow: /\n\nSitemap: ' + D.meta.siteUrl.replace(/\/+$/, '') + '/sitemap.xml\n';

function build() {
  validate();
  if (errors.length) return false;
  const out = [];
  allPages().forEach(([f, fn]) => out.push([f, fn()]));
  if (errors.length) return false;
  ['books', 'articles'].forEach((d) => {
    const dir = path.join(ROOT, d);
    const keep = new Set(out.map(([f]) => f));
    if (!fs.existsSync(dir)) { if (out.some(([f]) => f.startsWith(d + '/'))) fs.mkdirSync(dir, { recursive: true }); return; }
    fs.readdirSync(dir).forEach((n) => { if (n.endsWith('.html') && !keep.has(d + '/' + n)) { fs.unlinkSync(path.join(dir, n)); console.log('removed stale ' + d + '/' + n); } });
    if (!fs.readdirSync(dir).length) fs.rmdirSync(dir);
  });
  fs.readdirSync(ROOT).forEach((n) => { if (n.endsWith('.html') && !out.some(([f]) => f === n)) { fs.unlinkSync(path.join(ROOT, n)); console.log('removed stale ' + n); } });
  out.forEach(([f, html]) => { const p = path.join(ROOT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, html); });
  const files = out.map(([f]) => f);
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap(files));
  fs.writeFileSync(path.join(ROOT, 'robots.txt'), robots());
  fs.writeFileSync(path.join(ROOT, 'vercel.json'), vercelJson());
  console.log('Built ' + out.length + ' pages (' + D.books.length + ' books, ' + ARTICLES.length + ' articles, ' + VIDEOS.length + ' videos' + (HELD.articles.length + HELD.videos.length ? ', ' + (HELD.articles.length + HELD.videos.length) + ' on hold' : '') + (GALLERY_ON ? ', gallery on' : ', gallery off') + '), sitemap.xml, robots.txt');
  return files;
}

function check(files) {
  const problems = [];
  const idsByFile = {}, htmlOf = {};
  files.forEach((f) => {
    if (!fs.existsSync(path.join(ROOT, f))) { problems.push(f + ': file missing'); return; }
    const h = fs.readFileSync(path.join(ROOT, f), 'utf8');
    htmlOf[f] = h;
    const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    const seen = new Set();
    ids.forEach((i) => { if (seen.has(i)) problems.push(f + ': duplicate id ' + i); seen.add(i); });
    idsByFile[f] = seen;
  });
  files.forEach((f) => {
    const h = htmlOf[f]; if (!h) return;
    const body = h.replace(/<script[\s\S]*?<\/script>/g, '');
    const h1 = (body.match(/<h1[\s>]/g) || []).length;
    if (h1 !== 1) problems.push(f + ': expected exactly one h1, found ' + h1);
    if (!/<html lang="en" data-lang="en">/.test(h)) problems.push(f + ': html lang/data-lang missing');
    if (!/lang="ne"/.test(h)) problems.push(f + ': no lang="ne" content');
    const nEn = (body.match(/ lang="en"/g) || []).length, nNe = (body.match(/ lang="ne"/g) || []).length;
    if (nEn === 0 || nNe === 0) problems.push(f + ': missing a language');
    if (/href="#"/.test(h)) problems.push(f + ': href="#"');
    if (/href=""/.test(body)) problems.push(f + ': empty href');
    if (/<base[\s>]/.test(h)) problems.push(f + ': <base> used');
    if (BAD.test(h)) problems.push(f + ': forbidden fictional/placeholder string "' + BAD.exec(h)[0] + '"');
    if (/\bplaceholder\b/i.test(body.replace(/placeholder-shown/g, ''))) problems.push(f + ': the word "placeholder" appears in the page');
    [...body.matchAll(/<img\b[^>]*>/g)].forEach((m) => { if (!/\salt="/.test(m[0])) problems.push(f + ': img without alt'); if (!/\swidth="/.test(m[0]) && !/class="cover/.test(m[0])) problems.push(f + ': img without width/height'); });
    [...h.matchAll(/\s(?:href|src)="([^"]*)"/g)].forEach((m) => {
      const u = m[1];
      if (/^(https?:|mailto:)/.test(u)) return;
      if (f === '404.html' && u.startsWith('/')) { const t = u.slice(1).split('#')[0]; if (t && !fs.existsSync(path.join(ROOT, t))) problems.push(f + ': dead link ' + u); return; }
      if (/^(\/|\/\/)/.test(u)) { problems.push(f + ': absolute or protocol-relative url ' + u); return; }
      const [p, frag] = u.split('#');
      const target = p ? path.posix.normalize(path.posix.join(path.posix.dirname(f), p)) : f;
      if (p && !fs.existsSync(path.join(ROOT, target))) { problems.push(f + ': dead link ' + u); return; }
      if (frag && /^genre=/.test(frag)) { if (!genreBy[frag.split('=')[1]]) problems.push(f + ': bad filter hash ' + u); return; }
      if (frag && target.endsWith('.html')) {
        const set = idsByFile[target];
        if (!set || !set.has(frag)) problems.push(f + ': missing fragment ' + u);
      }
    });
  });
  /* CSP safety: one inline script (hash is in vercel.json), no inline styles, no inline handlers */
  const vj = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
  const cspHeader = JSON.stringify(vj).includes(HEAD_SCRIPT_HASH);
  if (!cspHeader) problems.push('vercel.json: CSP does not contain the hash of the inline script');
  const siteHost = new URL(D.meta.siteUrl).hostname;
  const heldTokens = HELD.articles.map((a) => a.slug).concat(HELD.articles.map((a) => a.doi).filter(Boolean), HELD.videos.map((v) => v.youtubeId), HELD.videos.map((v) => v.id));
  files.forEach((f) => {
    const h = htmlOf[f]; if (!h) return;
    const inline = [...h.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)];
    if (inline.length !== 1 || inline[0][1] !== HEAD_SCRIPT) problems.push(f + ': expected exactly one inline script (the language picker), found ' + inline.length);
    if (/<style[\s>]/i.test(h) || /\sstyle="/i.test(h)) problems.push(f + ': inline style (blocked by the CSP)');
    if (/\son[a-z]+="/i.test(h.replace(/<script[\s\S]*?<\/script>/g, ''))) problems.push(f + ': inline event handler (blocked by the CSP)');
    [...h.matchAll(/<(?:a|link|img|script|iframe)\b[^>]*?\s(?:href|src)="(https?:\/\/[^"]+)"/g)].forEach((m) => {
      const host = new URL(m[1]).hostname;
      if (host !== siteHost && !hostOk(m[1])) problems.push(f + ': external host not on the allowlist: ' + host);
    });
    heldTokens.forEach((t) => { if (h.includes(t)) problems.push(f + ': contains a held item (' + t + ')'); });
    if (/Bijaya/i.test(h.replace(/<!--ap-->[\s\S]*?<!--\/ap-->/g, ''))) problems.push(f + ': "Bijaya" appears outside the Published-as row');
    if (/\bAI\b/.test(h.replace(/<script[\s\S]*?<\/script>/g, ''))) problems.push(f + ': the word "AI" appears');
  });
  const expected = new Set(files);
  ['', 'books', 'articles'].forEach((d) => {
    const dir = path.join(ROOT, d);
    if (!fs.existsSync(dir)) return;
    fs.readdirSync(dir).forEach((n) => { if (n.endsWith('.html') && !expected.has(d ? d + '/' + n : n)) problems.push('stale file ' + (d ? d + '/' : '') + n); });
  });
  ['css/styles.css', 'js/main.js', 'assets/favicon.svg', 'assets/apple-touch-icon.png', D.meta.ogImage].forEach((a) => { if (!fs.existsSync(path.join(ROOT, a))) problems.push('missing asset ' + a); });
  return problems;
}

const files = build();
if (!files) {
  console.error('\nBUILD FAILED:\n - ' + errors.join('\n - '));
  process.exit(1);
}
if (process.argv.includes('--check')) {
  const problems = check(files);
  if (warnings.length) console.log('\nWarnings (' + warnings.length + '):\n - ' + warnings.join('\n - '));
  if (problems.length) { console.error('\nCHECK FAILED (' + problems.length + '):\n - ' + problems.join('\n - ')); process.exit(1); }
  console.log('\nCHECK OK: ' + files.length + ' pages, links resolve, ids unique, one h1 each, no fictional strings.');
}
