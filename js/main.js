/* main.js - progressive enhancement only. No modules; works from file://.
   Language toggle, mobile menu, book + gallery filters, lightbox, bio toggle, forms, reveal, count-up. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var DEV = '०१२३४५६७८९';
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function dev(s) { return String(s).replace(/\d/g, function (d) { return DEV.charAt(d); }); }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- language ---------- */
  function store(l) { try { localStorage.setItem('writer-lang', l); } catch (e) { /* private mode */ } }
  function getLang() { return root.getAttribute('data-lang') === 'ne' ? 'ne' : 'en'; }

  function decorateLinks(l) {
    /* file:// pages in some browsers do not share localStorage between files, so carry the choice in the URL there */
    if (location.protocol !== 'file:') { return; }
    $$('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (!h || /^(https?:|mailto:|#)/.test(h)) { return; }
      var parts = h.split('#'), base = parts[0].replace(/([?&])lang=(en|ne)&?/, '$1').replace(/[?&]$/, '');
      var out = base + (base.indexOf('?') > -1 ? '&' : '?') + 'lang=' + l + (parts[1] ? '#' + parts[1] : '');
      a.setAttribute('href', out);
    });
  }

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
    $$('[data-ph-en]').forEach(function (n) { n.setAttribute('placeholder', n.getAttribute('data-ph-' + l)); });
    $$('[data-t-en]').forEach(function (n) { n.textContent = n.getAttribute('data-t-' + l); });
    decorateLinks(l);
    if (typeof onLang === 'function') { onLang(l); }
  }
  var onLang = null;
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
      if (open) { var first = $('a', nav); if (first) { first.focus(); } }
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') { closeMenu(true); }
    });
    nav.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) { closeMenu(false); } });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1200) { closeMenu(false); } });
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

  /* ---------- book filters ---------- */
  var filters = $('[data-filters]');
  if (filters) {
    var grid = $('[data-grid]'), items = $$('.book-item', grid), empty = $('[data-empty]'), count = $('[data-count-tpl]');
    var state = { genre: 'all', series: 'all' };
    var applyBooks = function () {
      var shown = 0;
      items.forEach(function (li) {
        var ok = (state.genre === 'all' || li.getAttribute('data-genre') === state.genre) &&
          (state.series === 'all' || li.getAttribute('data-series') === state.series);
        li.hidden = !ok; if (ok) { shown++; }
      });
      $$('[data-filter]', filters).forEach(function (b) { b.setAttribute('aria-pressed', String(state[b.getAttribute('data-filter')] === b.getAttribute('data-value'))); });
      fillTpl(count, { shown: shown, total: items.length });
      empty.hidden = shown !== 0;
    };
    $$('[data-filter]', filters).forEach(function (b) {
      b.addEventListener('click', function () { state[b.getAttribute('data-filter')] = b.getAttribute('data-value'); applyBooks(); });
    });
    var fromHash = function () {
      var m = /^#(genre|series)=([\w-]+)$/.exec(location.hash);
      if (m) {
        state = { genre: 'all', series: 'all' };
        var has = $$('[data-filter="' + m[1] + '"]', filters).some(function (b) { return b.getAttribute('data-value') === m[2]; });
        if (has) { state[m[1]] = m[2]; }
        applyBooks();
      }
    };
    window.addEventListener('hashchange', fromHash);
    fromHash(); applyBooks();
  }

  /* ---------- gallery: filter + lightbox ---------- */
  var gGrid = $('[data-ggrid]');
  if (gGrid) {
    var gItems = $$('.g-item', gGrid);
    $$('[data-gfilter]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-gfilter');
        gItems.forEach(function (li) { li.hidden = !(v === 'all' || li.getAttribute('data-cat') === v); });
        $$('[data-gfilter]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      });
    });
    var dlg = $('#lightbox'), artBox = $('[data-lb-art]'), capBox = $('[data-lb-cap]'), lbCount = $('.lb-count');
    var cur = 0, opener = null, touchX = null;
    var visible = function () { return gItems.filter(function (li) { return !li.hidden; }); };
    var show = function (li) {
      var svg = $('svg', li), cap = $('figcaption', li);
      var sfx = '-lb';
      artBox.innerHTML = svg.outerHTML.replace(/\bid="([^"]+)"/g, 'id="$1' + sfx + '"').replace(/url\(#([^)]+)\)/g, 'url(#$1' + sfx + ')');
      capBox.innerHTML = cap.innerHTML;
      var v = visible();
      fillTpl(lbCount, { i: v.indexOf(li) + 1, n: v.length });
      cur = gItems.indexOf(li);
    };
    var step = function (d) {
      var v = visible(); if (!v.length) { return; }
      var i = v.indexOf(gItems[cur]); i = (i + d + v.length) % v.length; show(v[i]);
    };
    var closeLb = function () { if (dlg.open) { dlg.close(); } };
    $$('.g-open', gGrid).forEach(function (btn) {
      btn.addEventListener('click', function () {
        opener = btn; show(btn.closest('.g-item'));
        if (dlg.showModal) { dlg.showModal(); } else { dlg.setAttribute('open', ''); }
        root.classList.add('lb-open');
        var c = $('.lb-close', dlg); if (c) { c.focus(); }
      });
    });
    dlg.addEventListener('close', function () { root.classList.remove('lb-open'); if (opener) { opener.focus(); } });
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

  /* ---------- about: short / long bio ---------- */
  var bioBtn = $('.bio-toggle'), bioLong = $('#long-bio');
  if (bioBtn && bioLong) {
    bioBtn.hidden = false; bioLong.classList.add('is-collapsed');
    bioBtn.addEventListener('click', function () {
      var open = bioBtn.getAttribute('aria-expanded') !== 'true';
      bioBtn.setAttribute('aria-expanded', String(open));
      bioLong.classList.toggle('is-collapsed', !open);
    });
  }

  /* ---------- forms ---------- */
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
  $$('[data-newsletter]').forEach(function (f) {
    var input = $('input[type="email"]', f), err = $('.form-error', f), ok = $('.form-ok', f);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (f.elements.website && f.elements.website.value) { return; } /* honeypot */
      if (!validEmail(input.value.trim())) {
        err.hidden = false; ok.hidden = true; input.setAttribute('aria-invalid', 'true'); input.focus(); return;
      }
      err.hidden = true; input.removeAttribute('aria-invalid');
      /* data-endpoint hook: when set, POST the address there; otherwise success is simulated */
      var endpoint = f.getAttribute('data-endpoint');
      if (endpoint && window.fetch) { try { fetch(endpoint, { method: 'POST', body: new FormData(f) }); } catch (x) { /* ignore */ } }
      ok.hidden = false; f.reset();
    });
  });
  $$('[data-contact]').forEach(function (f) {
    var map = {}; try { map = JSON.parse(f.getAttribute('data-map')); } catch (x) { map = {}; }
    var sent = $('#f-sent', f);
    function check(el, bad) {
      var p = $('[data-err="' + el.name + '"]', f);
      el.setAttribute('aria-invalid', String(bad)); if (p) { p.hidden = !bad; }
      return !bad;
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (f.elements.website && f.elements.website.value) { return; }
      var n = f.elements.name, m = f.elements.email, msg = f.elements.message;
      var r = [check(n, !n.value.trim()), check(m, !validEmail(m.value.trim())), check(msg, msg.value.trim().length < 12)];
      var firstBad = [n, m, msg].filter(function (_, i) { return !r[i]; })[0];
      if (firstBad) { firstBad.focus(); sent.hidden = true; return; }
      var sel = f.elements.topic, opt = sel.options[sel.selectedIndex], l = getLang();
      var to = map[sel.value] || f.getAttribute('data-fallback');
      var subject = opt.getAttribute('data-t-' + l) + ' - ' + n.value.trim();
      var body = msg.value.trim() + '\n\n' + n.value.trim() + ' <' + m.value.trim() + '>';
      sent.hidden = false;
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
    $$('input, textarea', f).forEach(function (el) {
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') { var p = $('[data-err="' + el.name + '"]', f); el.setAttribute('aria-invalid', 'false'); if (p) { p.hidden = true; } } });
    });
  });

  /* ---------- reveal (transform only: content is always visible) + stat count-up ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    var targets = $$('.quick-tile, .entry-card, .book-item, .theme, .aw, .press li, .review, .stats li, .pull-quote');
    targets.forEach(function (t) { t.classList.add('reveal'); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    targets.forEach(function (t) { io.observe(t); });
    var counters = $$('[data-count]');
    if (counters.length) {
      var co = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (!en.isIntersecting) { return; }
          co.unobserve(en.target);
          var el = en.target, end = +el.getAttribute('data-count'), suf = el.getAttribute('data-suffix') || '', t0 = null;
          var spans = $$('[lang]', el);
          (function tick(ts) {
            t0 = t0 || ts; var p = Math.min(1, (ts - t0) / 900), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
            spans.forEach(function (s) { s.textContent = (s.getAttribute('lang') === 'ne' ? dev(v) : v) + suf; });
            if (p < 1) { requestAnimationFrame(tick); }
          })(performance.now());
        });
      }, { threshold: .6 });
      counters.forEach(function (c) { co.observe(c); });
    }
  }

  /* initial pass: align title/meta/aria/placeholders with the language the head script chose */
  setLang(getLang(), false);
  var qs = /[?&]lang=(en|ne)\b/.exec(location.search);
  if (qs) { store(qs[1]); }
})();
