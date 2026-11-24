#!/usr/bin/env node
/* build.js - static-site generator for the bilingual writer site.
   Usage:  node build.js            write every page
           node build.js --check    build, then verify links, ids, headings, alts
   No dependencies. Reads ./data/content.js (never edited here), writes .html next to this file.
   Deterministic: the same data always gives byte-identical output. */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = __dirname;
const D = require(path.join(ROOT, 'data', 'content.js'));
const Art = require(path.join(ROOT, 'js', 'art.js'));

/* ------------------------------------------------------------------ helpers */
const errors = [];
const fail = (msg) => { errors.push(msg); };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const DEV = '०१२३४५६७८९';
const dev = (s) => String(s).replace(/\d/g, (d) => DEV[d]);
const isT = (t) => t && typeof t === 'object' && typeof t.en === 'string' && typeof t.ne === 'string';
const num = (n) => ({ en: String(n), ne: dev(n) });          // number as a bilingual pair
const join = (...ts) => ({ en: ts.map((t) => t.en).join(''), ne: ts.map((t) => t.ne).join('') });
const lit = (s) => ({ en: s, ne: s });
const MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ne: ['जनवरी', 'फेब्रुअरी', 'मार्च', 'अप्रिल', 'मे', 'जुन', 'जुलाई', 'अगस्ट', 'सेप्टेम्बर', 'अक्टोबर', 'नोभेम्बर', 'डिसेम्बर']
};
const BS_MONTHS = {
  en: ['Baisakh', 'Jestha', 'Ashadh', 'Shrawan', 'Bhadra', 'Ashwin', 'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra'],
  ne: ['बैशाख', 'जेठ', 'असार', 'श्रावण', 'भदौ', 'असोज', 'कात्तिक', 'मंसिर', 'पौष', 'माघ', 'फागुन', 'चैत']
};

/* bilingual output: two sibling elements, one per language */
function bi(t, tag, cls, extra) {
  if (!isT(t)) { fail('bi(): not a bilingual pair: ' + JSON.stringify(t)); return ''; }
  tag = tag || 'span';
  const c = cls ? ' class="' + cls + '"' : '';
  const x = extra ? ' ' + extra : '';
  return '<' + tag + ' lang="en"' + c + x + '>' + esc(t.en) + '</' + tag + '><' + tag + ' lang="ne"' + c + x + '>' + esc(t.ne) + '</' + tag + '>';
}
/* token substitution by name; values: number | string | {en,ne} */
function fill(t, vals) {
  const out = {};
  ['en', 'ne'].forEach((l) => {
    out[l] = t[l].replace(/\{(\w+)\}/g, (m, k) => {
      if (!(k in vals)) { fail('unknown token ' + m + ' in "' + t[l] + '"'); return m; }
      const v = vals[k];
      if (isT(v)) { return v[l]; }
      if (typeof v === 'number') { return l === 'ne' ? dev(v) : String(v); }
      return String(v);
    });
  });
  return out;
}
/* a template that main.js fills at runtime (live counts) */
function tplSpans(t, vals, cls) {
  return ['en', 'ne'].map((l) => '<span lang="' + l + '" data-tpl="' + esc(t[l]) + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(fill(t, vals)[l]) + '</span>').join('');
}
const paras = (ts, cls) => ts.map((t) => bi(t, 'p', cls)).join('\n');
const yearBS = (year, ybs) => ({
  en: year + ' · ' + ybs + ' ' + D.ui.bsLabel.en,
  ne: dev(year) + ' · ' + D.ui.bsLabel.ne + ' ' + dev(ybs)
});
function dateT(iso, bs) {
  const [y, m, d] = iso.split('-').map(Number);
  const [by, bm, bd] = bs.split('-').map(Number);
  return {
    en: d + ' ' + MONTHS.en[m - 1] + ' ' + y + ' · ' + bd + ' ' + BS_MONTHS.en[bm - 1] + ' ' + by + ' ' + D.ui.bsLabel.en,
    ne: dev(d) + ' ' + MONTHS.ne[m - 1] + ' ' + dev(y) + ' · ' + D.ui.bsLabel.ne + ' ' + dev(by) + ' ' + BS_MONTHS.ne[bm - 1] + ' ' + dev(bd)
  };
}
const bsOnly = (y) => ({ en: y + ' ' + D.ui.bsLabel.en, ne: D.ui.bsLabel.ne + ' ' + dev(y) });

/* ------------------------------------------------------------------ data maps and validation */
const PAGE_FILE = { home: 'index.html', about: 'about.html', books: 'books.html', writing: 'writing.html', achievements: 'achievements.html', gallery: 'gallery.html', journal: 'journal.html', contact: 'contact.html' };
const PAGE_KEYS = Object.keys(PAGE_FILE);
const bookBy = {}; D.books.forEach((b) => { if (bookBy[b.slug]) fail('duplicate book slug ' + b.slug); bookBy[b.slug] = b; });
const entryBy = {}; D.journal.forEach((j) => { if (entryBy[j.slug]) fail('duplicate journal slug ' + j.slug); entryBy[j.slug] = j; });
const genreBy = {}; D.genres.forEach((g) => { genreBy[g.id] = g; });
const seriesBy = {}; D.series.forEach((s) => { seriesBy[s.id] = s; });
const themeBy = {}; D.writing.themes.forEach((t) => { themeBy[t.id] = t; });
const catBy = {}; D.gallery.categories.forEach((c) => { catBy[c.id] = c; });
const MOTIFS = Art.motifs;

function validate() {
  if (D.nav.length !== 8) fail('nav must have 8 items');
  D.nav.forEach((n) => { if (!PAGE_FILE[n.key]) fail('nav key unknown: ' + n.key); });
  PAGE_KEYS.forEach((k) => { if (!D.pages[k]) fail('pages.' + k + ' missing'); });
  const link = (l, where) => {
    if (typeof l !== 'string' || !l) return fail(where + ': empty link');
    if (/^https?:\/\//.test(l)) return;
    const m = /^(page|book|journal):(.+)$/.exec(l);
    if (!m) return fail(where + ': bad link string ' + l);
    if (m[1] === 'page' && !PAGE_FILE[m[2]]) fail(where + ': unknown page ' + l);
    if (m[1] === 'book' && !bookBy[m[2]]) fail(where + ': unknown book ' + l);
    if (m[1] === 'journal' && !entryBy[m[2]]) fail(where + ': unknown journal ' + l);
  };
  D.books.forEach((b) => {
    if (!/^[a-z0-9-]+$/.test(b.slug)) fail('bad slug ' + b.slug);
    if (!genreBy[b.genre]) fail(b.slug + ': unknown genre ' + b.genre);
    if (b.series && !seriesBy[b.series]) fail(b.slug + ': unknown series ' + b.series);
    if (b.series && !b.seriesNumber) fail(b.slug + ': series without seriesNumber');
    (b.themeIds || []).forEach((id) => { if (!themeBy[id]) fail(b.slug + ': unknown theme ' + id); });
    if (!MOTIFS.includes(b.cover.motif)) fail(b.slug + ': unknown motif ' + b.cover.motif);
    (b.buyLinks || []).forEach((l) => link(l.href, b.slug + ' buyLink'));
    (b.formats || []).forEach((f) => { if (!D.ui.formats[f]) fail(b.slug + ': unknown format ' + f); });
  });
  D.writing.themes.forEach((t) => t.bookSlugs.forEach((s) => { if (!bookBy[s]) fail('theme ' + t.id + ': unknown book ' + s); }));
  D.journal.forEach((j) => { if (j.relatedBookSlug && !bookBy[j.relatedBookSlug]) fail(j.slug + ': unknown relatedBookSlug'); if (!MOTIFS.includes(j.art.motif)) fail(j.slug + ': bad motif'); });
  if (!bookBy[D.home.featuredBookSlug]) fail('home.featuredBookSlug unknown');
  D.home.latestJournalSlugs.forEach((s) => { if (!entryBy[s]) fail('home.latestJournalSlugs unknown ' + s); });
  link(D.home.primaryCta.link, 'home.primaryCta'); link(D.home.secondaryCta.link, 'home.secondaryCta');
  D.home.quickLinks.forEach((q) => link(q.link, 'home.quickLinks'));
  D.achievements.awards.forEach((a) => { if (a.bookSlug && !bookBy[a.bookSlug]) fail('award unknown book ' + a.bookSlug); if (!D.ui.awardTypes[a.type]) fail('award type ' + a.type); });
  D.achievements.press.forEach((p) => { if (p.bookSlug && !bookBy[p.bookSlug]) fail('press unknown book ' + p.bookSlug); });
  D.gallery.items.forEach((i) => { if (!catBy[i.category]) fail('gallery ' + i.id + ': unknown category'); if (!MOTIFS.includes(i.placeholder.motif)) fail('gallery ' + i.id + ': bad motif'); });
  D.contact.social.forEach((s) => link(s.href, 'social ' + s.platform));
  if (new Set(D.gallery.items.map((i) => i.id)).size !== D.gallery.items.length) fail('duplicate gallery ids');
}

/* ------------------------------------------------------------------ links and paths */
function relPath(fromFile, toFile) {
  const r = path.posix.relative(path.posix.dirname(fromFile), toFile);
  return r || path.posix.basename(toFile);
}
function targetFile(link) {
  const m = /^(page|book|journal):(.+)$/.exec(link);
  if (!m) return null;
  if (m[1] === 'page') return PAGE_FILE[m[2]];
  if (m[1] === 'book') return 'books/' + m[2] + '.html';
  return 'journal/' + m[2] + '.html';
}
/* resolve a data link string to {href, ext} for a page at `from` */
function resolveLink(from, link) {
  if (/^https?:\/\//.test(link)) return { href: link, ext: true };
  return { href: relPath(from, targetFile(link)), ext: false };
}
const A = (from, link, inner, cls, extra) => {
  const r = resolveLink(from, link);
  return '<a href="' + esc(r.href) + '"' + (cls ? ' class="' + cls + '"' : '') + (r.ext ? ' rel="noopener noreferrer" target="_blank"' : '') + (extra ? ' ' + extra : '') + '>' + inner + '</a>';
};
const aFile = (from, file, inner, cls, extra) => '<a href="' + esc(relPath(from, file)) + '"' + (cls ? ' class="' + cls + '"' : '') + (extra ? ' ' + extra : '') + '>' + inner + '</a>';
const asset = (from, p) => relPath(from, p);

/* ------------------------------------------------------------------ art wrappers */
const decorative = (svg) => svg.replace(/ role="img" aria-label="[^"]*" data-label-en="[^"]*" data-label-ne="[^"]*"/, ' aria-hidden="true"');
const coverSvg = (b, deco) => { const s = Art.cover(b, D.meta); return deco ? decorative(s) : s; };
const coverBox = (b, deco) => '<span class="cover">' + coverSvg(b, deco) + '</span>';

/* ------------------------------------------------------------------ page chrome */
const FONTS = 'https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400&family=Hanken+Grotesk:wght@400;500;600&family=Noto+Serif+Devanagari:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;500;600&family=Tiro+Devanagari+Hindi&display=swap';

const HEAD_SCRIPT = "(function(){var d=document.documentElement,l='en';try{var m=/[?&]lang=(en|ne)\\b/.exec(location.search);if(m){l=m[1];try{localStorage.setItem('writer-lang',l)}catch(e){}}else{var s=null;try{s=localStorage.getItem('writer-lang')}catch(e){}if(s==='ne'||s==='en')l=s}}catch(e){}" +
  "d.setAttribute('data-lang',l);d.setAttribute('lang',l);d.className+=' js';" +
  "var t=document.querySelector('title');if(t&&l==='ne'){var a=t.getAttribute('data-title-ne');if(a)t.textContent=a}" +
  "var ms=document.querySelectorAll('meta[data-desc-ne],meta[data-title-ne]');for(var i=0;i<ms.length;i++){var v=ms[i].getAttribute(ms[i].hasAttribute('data-desc-ne')?'data-desc-ne':'data-title-ne');if(l==='ne'&&v)ms[i].setAttribute('content',v)}})();";

function metaTags(from, o) {
  const d = o.desc, t = o.title;
  let s = '';
  s += '<title data-title-en="' + esc(t.en) + '" data-title-ne="' + esc(t.ne) + '">' + esc(t.en) + '</title>\n';
  s += '<meta name="description" content="' + esc(d.en) + '" data-desc-en="' + esc(d.en) + '" data-desc-ne="' + esc(d.ne) + '">\n';
  s += '<meta name="keywords" content="' + esc(D.meta.keywords.en.join(', ')) + '" data-desc-en="' + esc(D.meta.keywords.en.join(', ')) + '" data-desc-ne="' + esc(D.meta.keywords.ne.join(', ')) + '">\n';
  s += '<meta property="og:title" content="' + esc(t.en) + '" data-title-en="' + esc(t.en) + '" data-title-ne="' + esc(t.ne) + '">\n';
  s += '<meta property="og:description" content="' + esc(d.en) + '" data-desc-en="' + esc(d.en) + '" data-desc-ne="' + esc(d.ne) + '">\n';
  s += '<meta property="og:type" content="' + (o.ogType || 'website') + '">\n';
  s += '<meta property="og:site_name" content="' + esc(D.meta.siteTitle.en) + '">\n';
  s += '<meta property="og:locale" content="en_GB">\n<meta property="og:locale:alternate" content="ne_NP">\n';
  s += '<meta name="twitter:card" content="summary">\n';
  if (D.meta.siteUrl) {
    const base = D.meta.siteUrl.replace(/\/+$/, '') + '/';
    s += '<link rel="canonical" href="' + esc(base + from) + '">\n<meta property="og:url" content="' + esc(base + from) + '">\n';
  }
  return s;
}
const ld = (obj) => '<script type="application/ld+json">' + JSON.stringify(obj).replace(/</g, '\\u003c') + '</script>';

function personLd() {
  return { '@context': 'https://schema.org', '@type': 'Person', name: D.meta.authorName.en, alternateName: D.meta.authorName.ne, description: D.meta.description.en, jobTitle: 'Writer', sameAs: D.contact.social.map((s) => s.href) };
}

function header(from, key) {
  const nav = D.nav.map((n) => {
    const cur = n.key === key ? ' aria-current="page"' : '';
    return '<li>' + aFile(from, PAGE_FILE[n.key], bi(n.label), '', cur.trim()) + '</li>';
  }).join('');
  return '<header class="site-header" id="top-bar">\n<div class="wrap hdr">\n' +
    aFile(from, 'index.html', '<svg class="brand-mark" viewBox="0 0 40 28" aria-hidden="true" focusable="false"><path d="M1 27 L12 9 L18 17 L26 3 L39 27 Z" fill="currentColor" opacity=".9"/><path d="M0 27.5 H40" stroke="currentColor" stroke-width="1.5"/></svg><span class="brand-name">' + bi(D.meta.authorName) + '</span>', 'brand') + '\n' +
    '<div class="hdr-tools">' +
    '<span id="lang-label" class="sr-only">' + bi(D.ui.langToggleLabel) + '</span>' +
    '<div class="lang-toggle" role="group" aria-labelledby="lang-label">' +
    '<button type="button" class="always" lang="en" data-setlang="en" aria-pressed="true" aria-label="' + esc(D.ui.langEnLabel.en) + '">EN</button>' +
    '<button type="button" class="always" lang="ne" data-setlang="ne" aria-pressed="false" aria-label="' + esc(D.ui.langNeLabel.ne) + '">' + esc(D.ui.langNeLabel.ne) + '</button></div>' +
    '<button type="button" class="menu-btn" aria-expanded="false" aria-controls="site-nav"><span class="bars" aria-hidden="true"></span><span class="sr-only lbl-open">' + bi(D.ui.menuOpen) + '</span><span class="sr-only lbl-close">' + bi(D.ui.menuClose) + '</span></button>' +
    '</div>\n' +
    '<nav id="site-nav" class="site-nav" aria-label="' + esc(D.meta.siteTitle.en) + '" data-label-en="' + esc(D.meta.siteTitle.en) + '" data-label-ne="' + esc(D.meta.siteTitle.ne) + '"><ul>' + nav + '</ul>' +
    '<a class="btn btn-small nl-link" href="#newsletter">' + bi(D.newsletter.buttonLabel) + '</a></nav>\n' +
    '</div>\n</header>';
}

function socialList(cls) {
  return '<ul class="' + cls + '">' + D.contact.social.map((s) =>
    '<li><a href="' + esc(s.href) + '" rel="noopener noreferrer" target="_blank">' + bi(s.label) + '</a></li>').join('') + '</ul>';
}

function footer(from) {
  const n = D.newsletter;
  const nav = D.nav.map((x) => '<li>' + aFile(from, PAGE_FILE[x.key], bi(x.label)) + '</li>').join('');
  return '<footer class="site-footer">\n' +
    '<section class="newsletter" id="newsletter" aria-labelledby="nl-h">\n<div class="wrap nl-grid">\n<div class="nl-copy">' +
    '<h2 id="nl-h" class="nl-title">' + bi(n.heading) + '</h2>' + bi(n.pitch, 'p', 'nl-pitch') +
    '<ul class="nl-benefits">' + n.benefits.map((b) => '<li>' + bi(b) + '</li>').join('') + '</ul></div>\n' +
    '<form class="nl-form" data-newsletter novalidate data-endpoint="" action="" method="post"><!-- data-endpoint: set to your mailing-list URL; empty = simulated success -->\n' +
    '<label for="nl-email">' + bi(n.emailLabel) + '</label>' +
    '<div class="nl-row"><input type="email" id="nl-email" name="email" autocomplete="email" inputmode="email" required placeholder="' + esc(n.placeholder.en) + '" data-ph-en="' + esc(n.placeholder.en) + '" data-ph-ne="' + esc(n.placeholder.ne) + '" aria-describedby="nl-privacy nl-err">' +
    '<button type="submit" class="btn">' + bi(n.buttonLabel) + '</button></div>' +
    '<div class="hp" aria-hidden="true"><label>Website <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>' +
    '<p class="form-error" id="nl-err" role="alert" hidden>' + bi(n.errorMessage) + '</p>' +
    '<p class="form-ok" id="nl-ok" role="status" hidden>' + bi(n.successMessage) + '</p>' +
    bi(n.privacyNote, 'p', 'privacy', '') .replace(/<p lang="en"/, '<p id="nl-privacy" lang="en"') +
    '</form>\n</div>\n</section>\n' +
    '<div class="foot-main"><div class="wrap foot-grid">\n' +
    '<div class="foot-brand"><p class="foot-name">' + bi(D.meta.authorName) + '</p>' + bi(D.meta.tagline, 'p', 'foot-tag') + '</div>\n' +
    '<nav aria-label="' + esc(D.meta.authorName.en) + '" data-label-en="' + esc(D.meta.authorName.en) + '" data-label-ne="' + esc(D.meta.authorName.ne) + '"><ul class="foot-nav">' + nav + '</ul></nav>\n' +
    socialList('foot-social') + '\n</div>\n' +
    '<div class="wrap foot-base"><p class="copy">&copy; <span lang="en">' + D.meta.copyrightYear + '</span><span lang="ne">' + dev(D.meta.copyrightYear) + '</span> ' + bi(D.footer.copyright) + '</p>' +
    bi(D.footer.note, 'p', 'foot-note') +
    '<a class="to-top" href="#top">' + bi(D.ui.backToTop) + '<span aria-hidden="true"> &uarr;</span></a></div></div>\n' +
    '<div class="foot-art" aria-hidden="true">' + Art.band('mountains', '#0d1a24', '#2f5d62', '#c9a45a', 'foot').replace(/<circle[^>]*\/>/g, '') + '</div>\n' +
    '</footer>';
}

function layout(o) {
  const { file, key } = o;
  const css = asset(file, 'css/styles.css'), js = asset(file, 'js/main.js'), fav = asset(file, 'assets/favicon.svg');
  return '<!DOCTYPE html>\n<html lang="en" data-lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    metaTags(file, o) +
    '<meta name="theme-color" content="#f2ebdb">\n<link rel="icon" type="image/svg+xml" href="' + fav + '">\n' +
    '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
    '<script>' + HEAD_SCRIPT + '</script>\n' +
    '<link rel="stylesheet" href="' + FONTS + '">\n' +
    '<link rel="stylesheet" href="' + css + '">\n' +
    (o.jsonld || []).map(ld).join('\n') + '\n</head>\n' +
    '<body id="top" class="page-' + (o.bodyClass || key) + '">\n' +
    '<a class="skip" href="#main">' + bi(D.ui.skipLink) + '</a>\n' +
    '<noscript><p class="noscript">' + bi(D.ui.noscript, 'span') + '</p></noscript>\n' +
    header(file, key) + '\n<main id="main" tabindex="-1">\n' + o.body + '\n</main>\n' + footer(file) + '\n' +
    '<script src="' + js + '"></script>\n</body>\n</html>\n';
}

/* ------------------------------------------------------------------ shared partials */
function crumbs(from, trail) {
  const items = [{ file: 'index.html', label: D.ui.breadcrumbHome }].concat(trail);
  return '<nav class="crumbs" aria-labelledby="crumb-label"><span id="crumb-label" class="sr-only">' + bi(D.ui.breadcrumbLabel) + '</span><ol>' +
    items.map((it, i) => {
      const last = i === items.length - 1;
      return '<li' + (last ? ' aria-current="page"' : '') + '>' + (last ? bi(it.label) : aFile(from, it.file, bi(it.label))) + '</li>';
    }).join('') + '</ol></nav>';
}
function pageHead(from, key, extra) {
  const p = D.pages[key];
  return '<div class="page-head"><div class="wrap">' + (extra || '') + '<h1 class="page-title">' + bi(p.heading) + '</h1>' + bi(p.intro, 'p', 'lede') + '</div></div>';
}
const sectionHead = (t, id, cls) => '<h2' + (id ? ' id="' + id + '"' : '') + ' class="sec-title' + (cls ? ' ' + cls : '') + '">' + bi(t) + '</h2>';
const bigNum = (n) => '<span class="bignum" aria-hidden="true">' + bi(num(String(n).padStart(2, '0'))) + '</span>';

function bookCard(from, b) {
  const s = b.series ? bi(fill(D.ui.bookOf, { n: b.seriesNumber, series: seriesBy[b.series].name }), 'span', 'card-series') : '';
  return '<li class="book-item" data-genre="' + esc(b.genre) + '" data-series="' + esc(b.series || 'none') + '">' +
    '<a class="book-card" href="' + esc(relPath(from, 'books/' + b.slug + '.html')) + '">' + coverBox(b, true) +
    '<span class="card-text"><span class="card-title">' + bi(b.title) + '</span>' + s +
    '<span class="card-meta">' + bi(genreBy[b.genre].label) + ' · ' + bi(num(b.year)) + '</span></span></a></li>';
}
function journalCard(from, j) {
  const art = decorative(Art.band(j.art.motif, j.art.palette[0], j.art.palette[1], j.art.palette[1], j.slug));
  return '<li class="entry-card"><a class="entry-link" href="' + esc(relPath(from, 'journal/' + j.slug + '.html')) + '">' +
    '<span class="entry-art" style="--ea:' + j.art.palette[0] + '">' + art + '</span><span class="entry-body">' +
    '<time datetime="' + j.date + '">' + bi(dateT(j.date, j.dateBS)) + '</time>' +
    '<span class="entry-title">' + bi(j.title) + '</span>' + bi(j.excerpt, 'span', 'entry-ex') +
    '<span class="entry-foot">' + bi(fill(D.ui.readingTime, { n: j.readingMinutes })) + '</span></span></a></li>';
}
const tags = (j) => '<ul class="tags">' + j.tags.map((t) => '<li>' + bi(t) + '</li>').join('') + '</ul>';
const bookTitleLink = (from, slug) => aFile(from, 'books/' + slug + '.html', bi(bookBy[slug].title), 'inline-link');

/* ------------------------------------------------------------------ pages */
function pageHome() {
  const file = 'index.html', h = D.home, fb = bookBy[h.featuredBookSlug];
  const arrow = '<span aria-hidden="true"> &rarr;</span>';
  const buy = fb.buyLinks[0];
  const hero = '<section class="hero" aria-labelledby="hero-h"><div class="hero-art" aria-hidden="true">' + Art.band('terraces', '#1d3a44', '#3d7377', '#c9a45a', 'hero').replace(/<circle[^>]*\/>/g, '') + '</div>' +
    '<div class="wrap hero-grid"><div class="hero-copy">' + bi(h.eyebrow, 'p', 'eyebrow') +
    '<h1 id="hero-h" class="hero-title">' + bi(h.headline) + '</h1>' + bi(h.subhead, 'p', 'hero-sub') +
    '<p class="cta-row">' + A(file, h.primaryCta.link, bi(h.primaryCta.label), 'btn') + A(file, h.secondaryCta.link, bi(h.secondaryCta.label), 'btn btn-ghost') + '</p></div>' +
    '<aside class="hero-book" aria-label="' + esc(fb.title.en) + '" data-label-en="' + esc(fb.title.en) + '" data-label-ne="' + esc(fb.title.ne) + '">' +
    aFile(file, 'books/' + fb.slug + '.html', coverBox(fb, false), 'hero-cover') +
    '<div class="hero-hook">' + bi(h.featuredHook, 'p', 'hook') + '<p class="hook-links">' + A(file, buy.href, bi(buy.label) + '<span aria-hidden="true"> &#8599;</span>', 'btn btn-small') +
    aFile(file, 'books/' + fb.slug + '.html', bi(D.ui.readMore) + arrow, 'arrow-link') + '</p></div></aside></div></section>';

  const about = '<section class="teaser teaser-about"><div class="wrap about-teaser"><figure class="portrait-sm">' + Art.portrait(D.about.portrait) + '</figure><div>' +
    '<h2 class="sec-title" id="ab-h">' + bi(D.pages.about.heading) + '</h2>' + bi(D.about.shortBio, 'p', 'lead') +
    '<p>' + aFile(file, 'about.html', bi(D.ui.readMore) + arrow, 'arrow-link') + '</p></div></div></section>';

  const picks = [fb].concat(D.books.filter((b) => b.slug !== fb.slug)).slice(0, 4);
  const books = '<section class="teaser"><div class="wrap"><h2 class="sec-title" id="bk-h">' + bi(D.nav[2].label) + '</h2>' +
    '<ul class="book-grid book-strip">' + picks.map((b) => bookCard(file, b)).join('') + '</ul>' +
    '<p class="more">' + aFile(file, 'books.html', bi(D.ui.allBooks) + arrow, 'arrow-link') + '</p></div></section>';

  const award = D.achievements.awards.filter((x) => x.type === 'award')[0] || D.achievements.awards[0];
  const press = D.achievements.press[0];
  const high = '<section class="teaser"><div class="wrap"><h2 class="sec-title" id="ach-h">' + bi(D.nav[4].label) + '</h2><div class="highlights">' +
    '<div class="hl"><span class="badge badge-' + award.type + '">' + bi(D.ui.awardTypes[award.type]) + '</span><p class="hl-title">' + bi(award.title) + '</p><p class="hl-sub">' + bi(num(award.year)) + '</p></div>' +
    '<figure class="hl hl-quote"><blockquote>' + bi(press.quote, 'p') + '</blockquote><figcaption>&mdash; ' + bi(press.outlet) + '</figcaption></figure></div>' +
    '<p class="more">' + aFile(file, 'achievements.html', bi(D.nav[4].label) + arrow, 'arrow-link') + '</p></div></section>';

  const j = entryBy[h.latestJournalSlugs[0]];
  const items = D.gallery.items.slice(0, 4);
  const duo = '<section class="teaser"><div class="wrap duo"><div><h2 class="sec-title" id="jr-h">' + bi(D.nav[6].label) + '</h2><ul class="entry-grid entry-one">' + journalCard(file, j) + '</ul>' +
    '<p class="more">' + aFile(file, 'journal.html', bi(D.ui.allEntries) + arrow, 'arrow-link') + '</p></div>' +
    '<div><h2 class="sec-title" id="gl-h">' + bi(D.nav[5].label) + '</h2><ul class="thumbs">' +
    items.map((i) => '<li>' + aFile(file, 'gallery.html', decorative(Art.photo(i)) + '<span class="sr-only">' + bi(i.caption) + '</span>', 'thumb') + '</li>').join('') + '</ul>' +
    '<p class="more">' + aFile(file, 'gallery.html', bi(D.nav[5].label) + arrow, 'arrow-link') + '</p></div></div></section>';
  return layout({ file, key: 'home', title: D.pages.home.title, desc: D.pages.home.description, body: hero + about + books + high + duo, jsonld: [personLd()] });
}

function pageAbout() {
  const file = 'about.html', a = D.about;
  const body = pageHead(file, 'about') + '<div class="wrap about-grid">' +
    '<figure class="portrait">' + Art.portrait(a.portrait) + '<figcaption>' + bi(a.portrait.caption, 'span', 'cap') + '<span class="credit">' + bi(D.ui.portraitCreditLabel) + ': ' + bi(a.portrait.credit) + '</span></figcaption></figure>' +
    '<div class="bio"><div class="bio-short">' + bi(a.shortBio, 'p', 'lead') + '</div>' +
    '<h2 class="sec-title" id="facts-h">' + bi(D.ui.quickFactsLabel) + '</h2>' +
    '<dl class="facts">' + a.quickFacts.map((f) => '<div><dt>' + bi(f.label) + '</dt><dd>' + bi(f.value) + '</dd></div>').join('') + '</dl></div></div>' +
    '<section class="wrap narrow-left long-bio-sec"><button type="button" class="btn btn-ghost bio-toggle" aria-expanded="false" aria-controls="long-bio" hidden><span class="t-more">' + bi(D.ui.readLonger) + '</span><span class="t-less">' + bi(D.ui.readShorter) + '</span></button>' +
    '<div class="bio-long prose" id="long-bio">' + paras(a.longBio) + '</div></section>' +
    '<section class="facts-sec"><div class="wrap"><h2 class="sec-title" id="timeline-h">' + bi(D.ui.timelineLabel) + '</h2><ol class="timeline">' +
    a.timeline.map((t) => '<li><span class="t-year">' + bi(num(t.year)) + '<small>' + bi(bsOnly(t.yearBS)) + '</small></span>' + bi(t.text, 'span', 't-text') + '</li>').join('') +
    '</ol></div></section>';
  return layout({ file, key: 'about', title: D.pages.about.title, desc: D.pages.about.description, body, jsonld: [personLd()] });
}

function pageBooks() {
  const file = 'books.html';
  const used = D.genres.filter((g) => D.books.some((b) => b.genre === g.id));
  const chip = (kind, value, label, pressed) => '<button type="button" class="chip" data-filter="' + kind + '" data-value="' + esc(value) + '" aria-pressed="' + pressed + '">' + bi(label) + '</button>';
  const group = (kind, labelT, items) => '<div class="f-group" role="group" aria-labelledby="fg-' + kind + '"><p class="f-label" id="fg-' + kind + '">' + bi(labelT) + '</p><div class="chips">' +
    chip(kind, 'all', D.ui.filterAll, 'true') + items.map((i) => chip(kind, i.id, i.label || i.name, 'false')).join('') + '</div></div>';
  const total = D.books.length;
  const filters = '<div class="filters" data-filters>' + group('genre', D.ui.filterGenre, used) + group('series', D.ui.filterSeries, D.series) +
    '<p class="f-count" aria-live="polite" data-total="' + total + '" data-count-tpl>' + tplSpans(D.ui.filterCount, { shown: total, total }) + '</p></div>';
  const grid = '<ul class="book-grid" data-grid>' + D.books.map((b) => bookCard(file, b)).join('') + '</ul>' +
    '<p class="empty" data-empty hidden>' + bi(D.ui.filterEmpty) + '</p>';
  const series = '<section class="series-sec"><div class="wrap"><h2 class="sec-title" id="series-h">' + bi(D.ui.seriesLabel) + '</h2><div class="series-list">' +
    D.series.map((s) => {
      const bs = D.books.filter((b) => b.series === s.id).sort((x, y) => x.seriesNumber - y.seriesNumber);
      return '<article class="series" id="series-' + s.id + '"><h3>' + bi(s.name) + '</h3>' + bi(s.description, 'p') +
        '<ol>' + bs.map((b) => '<li>' + bi(num(b.seriesNumber), 'span', 'sn') + aFile(file, 'books/' + b.slug + '.html', bi(b.title)) + ' <span class="yr">(' + bi(num(b.year)) + ')</span></li>').join('') + '</ol></article>';
    }).join('') + '</div></div></section>';
  const body = pageHead(file, 'books') + '<div class="wrap">' + filters + grid + '</div>' + series;
  return layout({ file, key: 'books', title: D.pages.books.title, desc: D.pages.books.description, body });
}

function pageBook(b, idx) {
  const file = 'books/' + b.slug + '.html';
  const prev = D.books[idx - 1], next = D.books[idx + 1];
  const metaRows = [];
  if (b.series) {
    metaRows.push([D.ui.seriesLabel, '<a href="' + esc(relPath(file, 'books.html')) + '#series=' + b.series + '">' + bi(fill(D.ui.bookOf, { n: b.seriesNumber, series: seriesBy[b.series].name })) + '</a>']);
  }
  metaRows.push([D.ui.genreLabel, '<a href="' + esc(relPath(file, 'books.html')) + '#genre=' + b.genre + '">' + bi(genreBy[b.genre].label) + '</a>']);
  metaRows.push([D.ui.yearLabel, bi(yearBS(b.year, b.yearBS))]);
  metaRows.push([D.ui.pagesLabel, bi(num(b.pages))]);
  metaRows.push([D.ui.formatsLabel, b.formats.map((f) => bi(D.ui.formats[f], 'span', 'fmt')).join('<span class="sep" aria-hidden="true"> · </span>')]);
  metaRows.push([D.ui.publisherLabel, bi(b.publisher)]);
  const dl = '<dl class="meta-list">' + metaRows.map((r) => '<div><dt>' + bi(r[0]) + '</dt><dd>' + r[1] + '</dd></div>').join('') + '</dl>';
  const themes = (b.themeIds || []).map((id) => '<li><a class="chip chip-link" href="' + esc(relPath(file, 'writing.html')) + '#theme-' + id + '">' + bi(themeBy[id].title) + '</a></li>').join('');
  const reviews = '<section class="b-sec" aria-labelledby="rev-h"><h2 class="sec-title" id="rev-h">' + bi(D.ui.reviewsLabel) + '</h2><div class="reviews">' +
    b.reviews.map((r) => '<figure class="review"><blockquote>' + bi(r.quote, 'p') + '</blockquote><figcaption>&mdash; ' + bi(r.source) + '</figcaption></figure>').join('') + '</div></section>';
  const buy = '<section class="b-sec buy" aria-labelledby="buy-h"><h2 class="sec-title" id="buy-h">' + bi(D.ui.buyLabel) + '</h2><ul class="buy-list">' +
    b.buyLinks.map((l) => '<li>' + A(file, l.href, bi(l.label) + '<span aria-hidden="true"> &#8599;</span>', 'btn btn-ghost') + '</li>').join('') + '</ul></section>';
  const pn = '<nav class="pn" aria-label="' + esc(D.nav[2].label.en) + '" data-label-en="' + esc(D.nav[2].label.en) + '" data-label-ne="' + esc(D.nav[2].label.ne) + '">' +
    (prev ? aFile(file, 'books/' + prev.slug + '.html', '<span class="pn-k">&larr; ' + bi(D.ui.prevBook) + '</span><span class="pn-t">' + bi(prev.title) + '</span>', 'pn-prev', 'rel="prev"') : aFile(file, 'books.html', bi(D.ui.allBooks), 'pn-prev pn-all')) +
    (next ? aFile(file, 'books/' + next.slug + '.html', '<span class="pn-k">' + bi(D.ui.nextBook) + ' &rarr;</span><span class="pn-t">' + bi(next.title) + '</span>', 'pn-next', 'rel="next"') : aFile(file, 'books.html', bi(D.ui.allBooks), 'pn-next pn-all')) +
    (prev && next ? aFile(file, 'books.html', bi(D.ui.allBooks), 'pn-all pn-wide') : '') + '</nav>';
  const body = '<div class="page-head book-head"><div class="wrap">' + crumbs(file, [{ file: 'books.html', label: D.nav[2].label }, { file: file, label: b.title }]) + '</div></div>' +
    '<article class="wrap book-page"><div class="book-hero"><div class="book-cover">' + coverBox(b, false) + '</div><div class="book-info">' +
    (b.series ? bi(fill(D.ui.bookOf, { n: b.seriesNumber, series: seriesBy[b.series].name }), 'p', 'eyebrow') : bi(genreBy[b.genre].label, 'p', 'eyebrow')) +
    '<h1 class="page-title book-title">' + bi(b.title) + '</h1>' + bi(b.subtitle, 'p', 'lede') + dl +
    (themes ? '<ul class="chips chips-themes">' + themes + '</ul>' : '') + '</div></div>' +
    '<div class="book-body"><div class="book-main">' +
    '<section class="b-sec" aria-labelledby="blurb-h"><h2 class="sec-title" id="blurb-h">' + bi(D.ui.blurbLabel) + '</h2>' + bi(b.blurb, 'p', 'lead') + '</section>' +
    '<section class="b-sec" aria-labelledby="syn-h"><h2 class="sec-title" id="syn-h">' + bi(D.ui.synopsisLabel) + '</h2><div class="prose">' + paras(b.synopsis) + '</div></section>' +
    reviews +
    '<section class="b-sec excerpt-sec" aria-labelledby="ex-h"><h2 class="sec-title" id="ex-h">' + bi(D.ui.excerptLabel) + '</h2><div class="excerpt prose">' + paras(b.excerpt) + '</div></section>' +
    (themes ? '<section class="b-sec" aria-labelledby="rel-h"><h2 class="sec-title" id="rel-h">' + bi(D.nav[3].label) + '</h2><ul class="theme-links">' + b.themeIds.map((id) => '<li><a href="' + esc(relPath(file, 'writing.html')) + '#theme-' + id + '">' + bi(themeBy[id].title) + '</a>' + bi(themeBy[id].summary, 'span', 'tl-sum') + '</li>').join('') + '</ul></section>' : '') +
    '</div><aside class="book-aside">' + buy + '</aside></div>' + pn + '</article>';
  const jsonld = [personLd(), {
    '@context': 'https://schema.org', '@type': 'Book', name: b.title.en, alternateName: b.title.ne, inLanguage: b.writtenIn, author: { '@type': 'Person', name: D.meta.authorName.en },
    publisher: { '@type': 'Organization', name: b.publisher.en }, datePublished: String(b.year), numberOfPages: b.pages, description: b.blurb.en, genre: genreBy[b.genre].label.en
  }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [D.ui.breadcrumbHome, D.nav[2].label, b.title].map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.en })) }];
  return layout({ file, key: 'books', bodyClass: 'book', title: b.seo.title, desc: b.seo.description, body, ogType: 'book', jsonld });
}

function pageWriting() {
  const file = 'writing.html', w = D.writing;
  const themes = w.themes.map((t, i) => {
    const bks = t.bookSlugs.map((s) => bookBy[s]);
    return '<article class="theme' + (i % 2 ? ' theme-alt' : '') + '" id="theme-' + t.id + '"><div class="theme-side">' + bigNum(i + 1) +
      '<ul class="kw">' + t.keywords.map((k) => '<li>' + bi(k) + '</li>').join('') + '</ul></div><div class="theme-main"><h3 class="theme-title">' + bi(t.title) + '</h3>' +
      bi(t.summary, 'p', 'lead') + '<div class="prose">' + paras(t.body) + '</div>' +
      '<div class="theme-books"><p class="f-label">' + bi(D.ui.relatedBooks) + '</p><ul>' + bks.map((b) => '<li>' + aFile(file, 'books/' + b.slug + '.html', coverBox(b, true) + '<span class="tb-t">' + bi(b.title) + '</span>', 'tb') + '</li>').join('') + '</ul></div>' +
      '<p class="theme-top"><a href="#top">' + bi(D.ui.backToTop) + '<span aria-hidden="true"> &uarr;</span></a></p></div></article>';
  }).join('');
  const genres = '<section class="genres"><div class="wrap"><h2 class="sec-title" id="genres-h">' + bi(D.ui.genreLabel) + '</h2><dl class="genre-list">' +
    w.genres.map((g) => { return '<div><dt><a href="books.html#genre=' + g.id + '">' + bi(g.label) + '</a></dt><dd>' + bi(g.description) + '</dd></div>'; }).join('') + '</dl></div></section>';
  const drives = '<section class="drives"><div class="wrap drives-grid"><h2 class="sec-title" id="drives-h">' + bi(D.ui.drivesLabel) + '</h2><div class="prose">' + paras(w.whatDrivesTheWork) + '</div></div></section>';
  const toc = '<nav class="toc" aria-label="' + esc(D.pages.writing.heading.en) + '" data-label-en="' + esc(D.pages.writing.heading.en) + '" data-label-ne="' + esc(D.pages.writing.heading.ne) + '"><div class="wrap"><ol>' +
    w.themes.map((t, i) => '<li><a href="#theme-' + t.id + '"><span class="toc-n" aria-hidden="true">' + bi(num(String(i + 1).padStart(2, '0'))) + '</span><span class="toc-t">' + bi(t.title) + '</span></a></li>').join('') + '</ol></div></nav>';
  const body = pageHead(file, 'writing') + toc + '<div class="wrap themes">' + themes + '</div>' + genres + drives;
  return layout({ file, key: 'writing', title: D.pages.writing.title, desc: D.pages.writing.description, body });
}

function pageAchievements() {
  const file = 'achievements.html', a = D.achievements;
  const stats = '<ul class="stats">' + a.stats.map((s) => '<li><span class="stat-num" data-count="' + s.value + '" data-suffix="' + esc(s.suffix) + '">' + bi(join(num(s.value), lit(s.suffix))) + '</span>' + bi(s.label, 'span', 'stat-label') + '</li>').join('') + '</ul>';
  const awards = '<section class="ach-sec"><h2 class="sec-title" id="aw-h">' + bi(D.ui.achievementsAwards) + '</h2><ol class="awards">' +
    a.awards.map((x) => '<li class="aw aw-' + x.type + '"><div class="aw-year">' + bi(num(x.year)) + '<small>' + bi(bsOnly(x.yearBS)) + '</small></div><div class="aw-body"><span class="badge badge-' + x.type + '">' + bi(D.ui.awardTypes[x.type]) + '</span><h3>' + bi(x.title) + '</h3>' + bi(x.detail, 'p') +
      (x.bookSlug ? '<p class="aw-book">' + bookTitleLink(file, x.bookSlug) + '</p>' : '') + '</div></li>').join('') + '</ol></section>';
  const press = '<section class="ach-sec press-sec"><h2 class="sec-title" id="press-h">' + bi(D.ui.achievementsPress) + '</h2><ul class="press">' +
    a.press.map((p) => '<li><figure><blockquote>' + bi(p.quote, 'p') + '</blockquote><figcaption><strong>' + bi(p.outlet) + '</strong> ' + bi(p.source, 'span', 'src') + (p.bookSlug ? ' · ' + bookTitleLink(file, p.bookSlug) : '') + '</figcaption></figure></li>').join('') + '</ul></section>';
  const speaking = '<section class="ach-sec"><h2 class="sec-title" id="sp-h">' + bi(D.ui.achievementsSpeaking) + '</h2><ul class="speaking">' +
    a.speaking.map((s) => '<li><span class="sp-year">' + bi(num(s.year)) + '</span><div><h3>' + bi(s.event) + '</h3><p class="sp-place">' + bi(s.place) + '</p>' + bi(s.note, 'p') + '</div></li>').join('') + '</ul></section>';
  const body = pageHead(file, 'achievements') + '<div class="wrap">' + stats + awards + press + speaking + '</div>';
  return layout({ file, key: 'achievements', title: D.pages.achievements.title, desc: D.pages.achievements.description, body });
}

function pageGallery() {
  const file = 'gallery.html', g = D.gallery;
  const used = g.categories.filter((c) => g.items.some((i) => i.category === c.id));
  const total = g.items.length;
  const filters = '<div class="filters" data-gfilters><div class="f-group" role="group" aria-labelledby="fg-cat"><p class="f-label" id="fg-cat">' + bi(D.ui.galleryFilterLabel) + '</p><div class="chips">' +
    '<button type="button" class="chip" data-gfilter="all" aria-pressed="true">' + bi(D.ui.filterAll) + '</button>' +
    used.map((c) => '<button type="button" class="chip" data-gfilter="' + c.id + '" aria-pressed="false">' + bi(c.label) + '</button>').join('') + '</div></div></div>';
  const items = '<ul class="g-grid" data-ggrid>' + g.items.map((i, n) => '<li class="g-item" data-cat="' + i.category + '"><figure><button type="button" class="g-open" data-index="' + n + '" aria-haspopup="dialog">' + Art.photo(i) + '<span class="sr-only">' + bi(D.ui.openImage) + '</span></button><figcaption>' + bi(i.caption, 'span', 'cap') + '<span class="credit">' + bi(D.ui.photoCreditLabel) + ': ' + bi(i.credit) + '</span></figcaption></figure></li>').join('') + '</ul>';
  const lb = '<dialog class="lightbox" id="lightbox" aria-labelledby="lb-cap"><div class="lb-inner">' +
    '<button type="button" class="lb-btn lb-close" data-lb="close"><span aria-hidden="true">&times;</span><span class="sr-only">' + bi(D.ui.closeImage) + '</span></button>' +
    '<button type="button" class="lb-btn lb-prev" data-lb="prev"><span aria-hidden="true">&lsaquo;</span><span class="sr-only">' + bi(D.ui.prevImage) + '</span></button>' +
    '<button type="button" class="lb-btn lb-next" data-lb="next"><span aria-hidden="true">&rsaquo;</span><span class="sr-only">' + bi(D.ui.nextImage) + '</span></button>' +
    '<figure class="lb-fig"><div class="lb-art" data-lb-art></div><figcaption id="lb-cap" data-lb-cap></figcaption></figure>' +
    '<p class="lb-count" aria-live="polite">' + tplSpans(D.ui.imageCounter, { i: 1, n: total }) + '</p></div></dialog>';
  const body = pageHead(file, 'gallery') + '<div class="wrap">' + filters + items + '</div>' + lb;
  return layout({ file, key: 'gallery', title: D.pages.gallery.title, desc: D.pages.gallery.description, body });
}

function pageJournal() {
  const file = 'journal.html';
  const body = pageHead(file, 'journal') + '<div class="wrap"><ul class="entry-grid entry-grid-list">' + D.journal.map((j) => journalCard(file, j)).join('') + '</ul></div>';
  return layout({ file, key: 'journal', title: D.pages.journal.title, desc: D.pages.journal.description, body });
}

function pageEntry(j, idx) {
  const file = 'journal/' + j.slug + '.html';
  const prev = D.journal[idx - 1], next = D.journal[idx + 1];
  const rel = j.relatedBookSlug ? bookBy[j.relatedBookSlug] : null;
  const pn = '<nav class="pn" aria-label="' + esc(D.nav[6].label.en) + '" data-label-en="' + esc(D.nav[6].label.en) + '" data-label-ne="' + esc(D.nav[6].label.ne) + '">' +
    (prev ? aFile(file, 'journal/' + prev.slug + '.html', '<span class="pn-k">&larr; ' + bi(D.ui.prevEntry) + '</span><span class="pn-t">' + bi(prev.title) + '</span>', 'pn-prev', 'rel="prev"') : aFile(file, 'journal.html', bi(D.ui.allEntries), 'pn-prev pn-all')) +
    (next ? aFile(file, 'journal/' + next.slug + '.html', '<span class="pn-k">' + bi(D.ui.nextEntry) + ' &rarr;</span><span class="pn-t">' + bi(next.title) + '</span>', 'pn-next', 'rel="next"') : aFile(file, 'journal.html', bi(D.ui.allEntries), 'pn-next pn-all')) +
    (prev && next ? aFile(file, 'journal.html', bi(D.ui.allEntries), 'pn-all pn-wide') : '') + '</nav>';
  const body = '<div class="page-head entry-head"><div class="wrap narrow">' + crumbs(file, [{ file: 'journal.html', label: D.nav[6].label }, { file, label: j.title }]) +
    '<div class="entry-art-head" style="--ea:' + j.art.palette[0] + '" aria-hidden="true">' + decorative(Art.band(j.art.motif, j.art.palette[0], j.art.palette[1], j.art.palette[1], j.slug)) + '</div>' +
    '<p class="entry-meta"><time datetime="' + j.date + '">' + bi(dateT(j.date, j.dateBS)) + '</time> · ' + bi(fill(D.ui.readingTime, { n: j.readingMinutes })) + '</p>' +
    '<h1 class="page-title">' + bi(j.title) + '</h1>' + tags(j) + '</div></div>' +
    '<article class="wrap narrow entry"><div class="prose dropcap">' + paras(j.body) + '</div>' +
    (rel ? '<aside class="rel-book" aria-labelledby="rb-h"><h2 id="rb-h" class="f-label">' + bi(D.ui.relatedBooks) + '</h2>' + aFile(file, 'books/' + rel.slug + '.html', coverBox(rel, true) + '<span class="rb-text"><span class="card-title">' + bi(rel.title) + '</span>' + bi(rel.subtitle, 'span', 'card-meta') + '</span>', 'rb-link') + '</aside>' : '') +
    pn + '</article>';
  const jsonld = [personLd(), {
    '@context': 'https://schema.org', '@type': 'Article', headline: j.title.en, alternativeHeadline: j.title.ne, datePublished: j.date, inLanguage: ['en', 'ne'],
    author: { '@type': 'Person', name: D.meta.authorName.en }, description: j.excerpt.en, keywords: j.tags.map((t) => t.en).join(', ')
  }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [D.ui.breadcrumbHome, D.nav[6].label, j.title].map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.en })) }];
  return layout({ file, key: 'journal', bodyClass: 'entry', title: j.seo.title, desc: j.seo.description, body, ogType: 'article', jsonld });
}

function pageContact() {
  const file = 'contact.html', c = D.contact, f = D.ui.formLabels, fe = D.ui.formErrors;
  const channels = '<ul class="channels">' + c.channels.map((ch) => '<li><h3>' + bi(ch.label) + '</h3><p class="ch-name">' + bi(ch.name) + '</p>' + bi(ch.note, 'p') + '<p><a class="mail" href="mailto:' + esc(ch.email) + '">' + esc(ch.email) + '</a></p></li>').join('') + '</ul>';
  const map = {}; c.channels.forEach((ch) => { map[ch.id] = ch.email; });
  const topicOpts = c.topics.map((t) => '<option value="' + t.id + '" data-t-en="' + esc(t.label.en) + '" data-t-ne="' + esc(t.label.ne) + '">' + esc(t.label.en) + '</option>').join('');
  const field = (id, label, inner, err) => '<div class="field" data-field><label for="f-' + id + '">' + bi(label) + '</label>' + inner + '<p class="field-err" id="f-' + id + '-err" hidden data-err="' + id + '">' + bi(err) + '</p></div>';
  const form = '<form class="contact-form" data-contact novalidate data-map="' + esc(JSON.stringify(map)) + '" data-fallback="' + esc(c.channels[c.channels.length - 1].email) + '">' +
    field('name', f.name, '<input type="text" id="f-name" name="name" autocomplete="name" required aria-describedby="f-name-err">', fe.required) +
    field('email', f.email, '<input type="email" id="f-email" name="email" autocomplete="email" inputmode="email" required aria-describedby="f-email-err">', fe.email) +
    '<div class="field"><label for="f-topic">' + bi(f.topic) + '</label><select id="f-topic" name="topic">' + topicOpts + '</select></div>' +
    field('message', f.message, '<textarea id="f-message" name="message" rows="6" required aria-describedby="f-message-err"></textarea>', fe.message) +
    '<div class="hp" aria-hidden="true"><label>Website <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>' +
    '<button type="submit" class="btn">' + bi(f.submit) + '</button><p class="form-ok" id="f-sent" role="status" hidden>' + bi(fe.sent) + '</p>' +
    '<span class="err-required" hidden data-en="' + esc(fe.required.en) + '" data-ne="' + esc(fe.required.ne) + '"></span></form>';
  const body = pageHead(file, 'contact') + '<div class="wrap contact-grid"><div class="contact-main"><h2 class="sec-title" id="form-h">' + bi(f.submit) + '</h2>' + form + '</div>' +
    '<aside><h2 class="sec-title" id="ch-h">' + bi(c.channelsHeading) + '</h2>' + bi(c.channelsLead, 'p', 'lead') + channels + socialList('social-list') + '</aside></div>';
  return layout({ file, key: 'contact', title: D.pages.contact.title, desc: D.pages.contact.description, body, jsonld: [personLd()] });
}

/* ------------------------------------------------------------------ write + check */
function allPages() {
  const pages = [
    ['index.html', pageHome], ['about.html', pageAbout], ['books.html', pageBooks], ['writing.html', pageWriting],
    ['achievements.html', pageAchievements], ['gallery.html', pageGallery], ['journal.html', pageJournal], ['contact.html', pageContact]
  ].map(([f, fn]) => [f, fn]);
  D.books.forEach((b, i) => pages.push(['books/' + b.slug + '.html', () => pageBook(b, i)]));
  D.journal.forEach((j, i) => pages.push(['journal/' + j.slug + '.html', () => pageEntry(j, i)]));
  return pages;
}

function build() {
  validate();
  if (errors.length) return false;
  const pages = allPages();
  const out = [];
  pages.forEach(([f, fn]) => out.push([f, fn()]));
  if (errors.length) return false;
  ['books', 'journal'].forEach((d) => {
    const dir = path.join(ROOT, d);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const keep = new Set(out.map(([f]) => f));
    fs.readdirSync(dir).forEach((n) => { if (n.endsWith('.html') && !keep.has(d + '/' + n)) { fs.unlinkSync(path.join(dir, n)); console.log('removed stale ' + d + '/' + n); } });
  });
  fs.readdirSync(ROOT).forEach((n) => { if (n.endsWith('.html') && !out.some(([f]) => f === n)) { fs.unlinkSync(path.join(ROOT, n)); console.log('removed stale ' + n); } });
  out.forEach(([f, html]) => fs.writeFileSync(path.join(ROOT, f), html));
  console.log('Built ' + out.length + ' pages (8 fixed + ' + D.books.length + ' books + ' + D.journal.length + ' journal entries):');
  out.forEach(([f, html]) => console.log('  ' + f + '  (' + Math.round(html.length / 1024) + ' KB)'));
  return out.map(([f]) => f);
}

function check(files) {
  const problems = [];
  const idsByFile = {};
  const htmlOf = {};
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
    if (h1 !== 1) problems.push(f + ': ' + h1 + ' h1 elements');
    if (!/<html lang="en" data-lang="en">/.test(h)) problems.push(f + ': html lang/data-lang missing');
    if (!/lang="ne"/.test(h)) problems.push(f + ': no lang="ne" content');
    if (/href="#"/.test(h)) problems.push(f + ': href="#"');
    if (/href=""/.test(body)) problems.push(f + ': empty href');
    if (/<base[\s>]/.test(h)) problems.push(f + ': <base> used');
    [...body.matchAll(/<img\b[^>]*>/g)].forEach((m) => { if (!/\salt="[^"]+"/.test(m[0])) problems.push(f + ': img without alt'); });
    [...body.matchAll(/<svg\b[^>]*role="img"[^>]*>/g)].forEach((m) => { if (!/aria-label="[^"]+"/.test(m[0])) problems.push(f + ': role=img svg without aria-label'); });
    if (/lorem ipsum/i.test(h)) problems.push(f + ': lorem ipsum');
    [...h.matchAll(/\s(?:href|src)="([^"]*)"/g)].forEach((m) => {
      const u = m[1];
      if (/^(https?:|mailto:)/.test(u)) return;
      if (/^(\/|\/\/)/.test(u)) { problems.push(f + ': absolute or protocol-relative url ' + u); return; }
      const [p, frag] = u.split('#');
      const target = p ? path.posix.normalize(path.posix.join(path.posix.dirname(f), p)) : f;
      if (p && !fs.existsSync(path.join(ROOT, target))) { problems.push(f + ': dead link ' + u); return; }
      if (frag && /^(genre|series)=/.test(frag)) {
        const id = frag.split('=')[1]; if (!(genreBy[id] || seriesBy[id])) problems.push(f + ': bad filter hash ' + u); return;
      }
      if (frag && target.endsWith('.html')) {
        const set = idsByFile[target];
        if (!set || !set.has(frag)) problems.push(f + ': missing fragment ' + u);
      }
    });
  });
  const expected = new Set(files);
  ['', 'books', 'journal'].forEach((d) => {
    fs.readdirSync(path.join(ROOT, d)).forEach((n) => { if (n.endsWith('.html') && !expected.has(d ? d + '/' + n : n)) problems.push('stale file ' + (d ? d + '/' : '') + n); });
  });
  ['css/styles.css', 'js/main.js', 'js/art.js', 'assets/favicon.svg'].forEach((a) => { if (!fs.existsSync(path.join(ROOT, a))) problems.push('missing asset ' + a); });
  return problems;
}

const files = build();
if (!files) {
  console.error('\nBUILD FAILED:\n - ' + errors.join('\n - '));
  process.exit(1);
}
if (process.argv.includes('--check')) {
  const problems = check(files);
  if (problems.length) { console.error('\nCHECK FAILED (' + problems.length + '):\n - ' + problems.join('\n - ')); process.exit(1); }
  console.log('\nCHECK OK: ' + files.length + ' pages, links resolve, ids unique, one h1 each.');
}
