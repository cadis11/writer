/* main.js - progressive enhancement only. No modules; works from file://.
   Language toggle, mobile menu, book and timeline filters, copy button, gallery lightbox, reveal. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var DEV = '०१२३४५६७८९';
  var KEY = 'mishra-lang';
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function dev(s) { return String(s).replace(/\d/g, function (d) { return DEV.charAt(d); }); }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- language ---------- */
  function store(l) { try { localStorage.setItem(KEY, l); } catch (e) { /* private mode */ } }
  function getLang() { return root.getAttribute('data-lang') === 'ne' ? 'ne' : 'en'; }

  /* file:// pages in some browsers do not share localStorage between files, so carry the choice in the URL there */
  function decorateLinks(l) {
    if (location.protocol !== 'file:') { return; }
    $$('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (!h || /^(https?:|mailto:|#)/.test(h)) { return; }
      var parts = h.split('#'), base = parts[0].replace(/([?&])lang=(en|ne)&?/, '$1').replace(/[?&]$/, '');
      a.setAttribute('href', base + (base.indexOf('?') > -1 ? '&' : '?') + 'lang=' + l + (parts[1] ? '#' + parts[1] : ''));
    });
  }

  var onLang = [];
  function setLang(l, persist) {
    root.setAttribute('data-lang', l);
    root.setAttribute('lang', l);
    if (persist !== false) { store(l); }
    $$('[data-setlang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-setlang') === l)); });
    var t = $('title');
    if (t && t.getAttribute('data-title-' + l)) { t.textContent = t.getAttribute('data-title-' + l); }
    $$('meta[data-title-en]').forEach(function (m) { m.setAttribute('content', m.getAttribute('data-title-' + l)); });
    $$('meta[data-desc-en]').forEach(function (m) { m.setAttribute('content', m.getAttribute('data-desc-' + l)); });
    $$('[data-label-en]').forEach(function (n) { n.setAttribute('aria-label', n.getAttribute('data-label-' + l)); });
    $$('img[data-alt-en]').forEach(function (n) { n.setAttribute('alt', n.getAttribute('data-alt-' + l)); });
    decorateLinks(l);
    onLang.forEach(function (fn) { fn(l); });
  }
  $$('[data-setlang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-setlang')); });
  });

  /* ---------- mobile menu ---------- */
  var menuBtn = $('.menu-btn'), nav = $('#site-nav');
  function closeMenu(focus) {
    if (!menuBtn) { return; }
    menuBtn.setAttribute('aria-expanded', 'false'); nav.classList.remove('open');
    if (focus) { menuBtn.focus(); }
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = menuBtn.getAttribute('aria-expanded') !== 'true';
      menuBtn.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('open', open);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') { closeMenu(true); }
    });
    nav.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) { closeMenu(false); } });
    window.addEventListener('resize', function () { if (window.innerWidth >= 960) { closeMenu(false); } });
  }

  /* ---------- live counts: spans carry a template with {tokens}; digits follow the span language ---------- */
  function fillTpl(container, vals) {
    $$('[data-tpl]', container).forEach(function (s) {
      var ne = s.getAttribute('lang') === 'ne';
      s.textContent = s.getAttribute('data-tpl').replace(/\{(\w+)\}/g, function (m, k) {
        return k in vals ? (ne ? dev(vals[k]) : String(vals[k])) : m;
      });
    });
  }

  /* ---------- book filters (genre) ---------- */
  var filters = $('[data-filters]');
  if (filters) {
    filters.hidden = false;
    var grid = $('[data-grid]'), items = $$('.book-item', grid), count = $('[data-count-tpl]');
    var genre = 'all';
    var applyBooks = function () {
      var shown = 0;
      items.forEach(function (li) {
        var ok = genre === 'all' || li.getAttribute('data-genre') === genre;
        li.hidden = !ok; if (ok) { shown++; }
      });
      $$('[data-filter]', filters).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-value') === genre)); });
      fillTpl(count, { shown: shown, total: items.length });
    };
    $$('[data-filter]', filters).forEach(function (b) {
      b.addEventListener('click', function () {
        genre = b.getAttribute('data-value'); applyBooks();
        if (history.replaceState) { history.replaceState(null, '', genre === 'all' ? location.pathname + location.search : '#genre=' + genre); }
      });
    });
    var fromHash = function () {
      var m = /^#genre=([\w-]+)$/.exec(location.hash);
      if (m && $$('[data-filter]', filters).some(function (b) { return b.getAttribute('data-value') === m[1]; })) { genre = m[1]; applyBooks(); }
    };
    window.addEventListener('hashchange', fromHash);
    fromHash(); applyBooks();
  }

  /* ---------- timeline filter ---------- */
  var tlf = $('[data-tl-filters]');
  if (tlf) {
    tlf.hidden = false;
    var rows = $$('.timeline li');
    $$('[data-kind]', tlf).forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-kind');
        rows.forEach(function (li) { li.hidden = !(k === 'all' || li.getAttribute('data-kind') === k); });
        $$('[data-kind]', tlf).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      });
    });
  }

  /* ---------- copy e-mail address ---------- */
  var copyBtn = $('[data-copy]'), copied = $('[data-copied]');
  if (copyBtn && copied) {
    var done = function () {
      copied.textContent = copied.getAttribute('data-' + getLang());
      setTimeout(function () { copied.textContent = ''; }, 3000);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      copyBtn.hidden = false;
      copyBtn.addEventListener('click', function () {
        navigator.clipboard.writeText(copyBtn.getAttribute('data-copy')).then(done, function () { /* clipboard blocked: the address stays selectable */ });
      });
    }
  }

  /* ---------- gallery: lightbox (used only when the gallery is switched on) ---------- */
  var gGrid = $('[data-ggrid]');
  if (gGrid) {
    var gItems = $$('.g-item', gGrid);
    var dlg = $('#lightbox'), artBox = $('[data-lb-art]'), capBox = $('[data-lb-cap]'), lbCount = $('.lb-count');
    var cur = 0, opener = null, touchX = null;
    var show = function (n) {
      var li = gItems[n], img = $('img', li), cap = $('figcaption', li);
      artBox.innerHTML = ''; artBox.appendChild(img.cloneNode(false));
      var big = $('img', artBox); big.removeAttribute('loading');
      capBox.innerHTML = cap ? cap.innerHTML : '';
      fillTpl(lbCount, { i: n + 1, n: gItems.length });
      cur = n;
    };
    var step = function (d) { show((cur + d + gItems.length) % gItems.length); };
    var closeLb = function () { if (dlg.open) { dlg.close(); } };
    $$('.g-open', gGrid).forEach(function (btn) {
      btn.addEventListener('click', function () {
        opener = btn; show(+btn.getAttribute('data-index'));
        if (dlg.showModal) { dlg.showModal(); } else { dlg.setAttribute('open', ''); }
        var c = $('.lb-close', dlg); if (c) { c.focus(); }
      });
    });
    dlg.addEventListener('close', function () { if (opener) { opener.focus(); } });
    dlg.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-lb]');
      if (b) { var a = b.getAttribute('data-lb'); if (a === 'close') { closeLb(); } else { step(a === 'next' ? 1 : -1); } return; }
      if (e.target === dlg || e.target.classList.contains('lb-inner')) { closeLb(); }
    });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { step(1); } else if (e.key === 'ArrowLeft') { step(-1); }
    });
    dlg.addEventListener('touchstart', function (e) { touchX = e.changedTouches[0].clientX; }, { passive: true });
    dlg.addEventListener('touchend', function (e) {
      if (touchX === null) { return; }
      var dx = e.changedTouches[0].clientX - touchX; touchX = null;
      if (Math.abs(dx) > 50) { step(dx < 0 ? 1 : -1); }
    }, { passive: true });
  }

  /* ---------- talks: click-to-play. Nothing is requested from YouTube until the play button is pressed ---------- */
  $$('[data-vp]').forEach(function (box) {
    var btn = $('.vp-play', box), id = box.getAttribute('data-yt');
    if (!btn || !/^[\w-]{11}$/.test(id || '')) { return; }
    btn.hidden = false;
    btn.addEventListener('click', function () {
      var stage = $('.vp-stage', box), l = getLang();
      var f = doc.createElement('iframe');
      f.className = 'vp-frame';
      f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1&hl=' + l;
      f.title = box.getAttribute('data-title-' + l) || '';
      f.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
      f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      while (stage.firstChild) { stage.removeChild(stage.firstChild); }
      stage.appendChild(f);
      f.focus();
      onLang.push(function (nl) { f.title = box.getAttribute('data-title-' + nl) || ''; });
    });
  });

  /* ---------- print: open every collapsed group ---------- */
  var wasClosed = [];
  window.addEventListener('beforeprint', function () {
    wasClosed = $$('details:not([open])'); wasClosed.forEach(function (d) { d.setAttribute('open', ''); });
  });
  window.addEventListener('afterprint', function () { wasClosed.forEach(function (d) { d.removeAttribute('open'); }); wasClosed = []; });

  /* ---------- reveal (transform only: content is always visible) ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    var targets = $$('.book-item, .theme, .award-card, .group, .topic, .article-card, .video-card, .teaser .wrap > *, .work-sec .wrap > h2, .timeline li');
    targets.forEach(function (t) { t.classList.add('reveal'); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  }

  /* initial pass: align title/meta/aria with the language the head script chose */
  setLang(getLang(), false);
  var qs = /[?&]lang=(en|ne)\b/.exec(location.search);
  if (qs) { store(qs[1]); }
})();
