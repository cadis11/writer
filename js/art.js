/* art.js - SVG generators for covers, gallery placeholders and the portrait.
   One function per motif: waves mountains circles lines grid moon leaf door tower rain stars river terraces window.
   UMD: build.js require()s this file and inlines the SVG at build time, so covers and photos need no JavaScript.
   Both languages are emitted as <text lang="en"> / <text lang="ne">; CSS shows the active one. */
(function (root, factory) {
  var SiteArt = factory();
  if (typeof module !== 'undefined' && module.exports) { module.exports = SiteArt; } else { root.SiteArt = SiteArt; }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var uid = 0;


  /* ---------- helpers ---------- */
  function hex(c) {
    c = String(c).replace('#', '');
    if (c.length === 3) { c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2]; }
    return [parseInt(c.substr(0, 2), 16), parseInt(c.substr(2, 2), 16), parseInt(c.substr(4, 2), 16)];
  }
  function toHex(r) {
    return '#' + r.map(function (v) {
      v = Math.max(0, Math.min(255, Math.round(v)));
      return (v < 16 ? '0' : '') + v.toString(16);
    }).join('');
  }
  function mix(c1, c2, t) {
    var a = hex(c1), b = hex(c2);
    return toHex([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
  }
  function lum(c) {
    var v = hex(c).map(function (x) {
      x /= 255;
      return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function f(n) { return Math.round(n * 10) / 10; }
  function seeded(str) {
    var h = 2166136261, i;
    for (i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () {
      h += 0x6D2B79F5;
      var t = Math.imul(h ^ (h >>> 15), 1 | h);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function wavePath(w, h, y0, amp, freq, phase) {
    var d = 'M0 ' + f(y0), x, steps = 24;
    for (x = 0; x <= steps; x++) {
      d += ' L' + f(x / steps * w) + ' ' + f(y0 + Math.sin(x / steps * Math.PI * 2 * freq + phase) * amp);
    }
    return d + ' L' + w + ' ' + h + ' L0 ' + h + ' Z';
  }

  /* ---------- motifs: (w, h, p{a,b,c}, rnd) -> inner SVG markup ---------- */
  var motifs = {
    waves: function (w, h, p) {
      var s = '', i;
      for (i = 0; i < 7; i++) {
        s += '<path d="' + wavePath(w, h, h * (0.52 + i * 0.07), h * 0.022, 1.6 + i * 0.25, i * 1.3) +
          '" fill="' + mix(p.b, p.a, i / 8) + '" opacity="' + f(0.55 + i * 0.06) + '"/>';
      }
      s += '<circle cx="' + f(w * 0.7) + '" cy="' + f(h * 0.44) + '" r="' + f(w * 0.09) + '" fill="' + p.c + '" opacity=".16"/>';
      s += '<circle cx="' + f(w * 0.7) + '" cy="' + f(h * 0.44) + '" r="' + f(w * 0.035) + '" fill="' + p.c + '"/>';
      s += '<rect x="' + f(w * 0.7 - 1) + '" y="' + f(h * 0.47) + '" width="2" height="' + f(h * 0.2) + '" fill="' + p.c + '" opacity=".35"/>';
      return s;
    },
    mountains: function (w, h, p, r) {
      var s = '', layer, i, d, x, y, n = 4;
      s += '<circle cx="' + f(w * 0.72) + '" cy="' + f(h * 0.4) + '" r="' + f(w * 0.07) + '" fill="' + p.c + '" opacity=".85"/>';
      for (layer = 0; layer < n; layer++) {
        y = h * (0.5 + layer * 0.1);
        d = 'M0 ' + h + ' L0 ' + f(y);
        for (i = 1; i <= 6; i++) {
          x = i / 6 * w;
          d += ' L' + f(x - w / 12) + ' ' + f(y - h * (0.05 + r() * 0.12)) + ' L' + f(x) + ' ' + f(y + h * 0.02);
        }
        d += ' L' + w + ' ' + h + ' Z';
        s += '<path d="' + d + '" fill="' + mix(p.b, p.a, 0.15 + layer * 0.22) + '" opacity="' + f(0.7 + layer * 0.1) + '"/>';
      }
      return s;
    },
    circles: function (w, h, p) {
      var s = '', i, cx = w / 2, cy = h * 0.6, k;
      for (i = 6; i >= 1; i--) {
        s += '<circle cx="' + cx + '" cy="' + f(cy) + '" r="' + f(i * w * 0.075) + '" fill="' + mix(p.b, p.a, i / 9) + '" opacity=".35" stroke="' + p.b + '" stroke-opacity=".5" stroke-width="1"/>';
      }
      s += '<circle cx="' + cx + '" cy="' + f(cy) + '" r="' + f(w * 0.075) + '" fill="' + p.c + '"/>';
      for (k = 0; k < 7; k++) {
        var a = k / 7 * Math.PI * 2 + 0.3;
        s += '<line x1="' + f(cx + Math.cos(a) * w * 0.075) + '" y1="' + f(cy + Math.sin(a) * w * 0.075) + '" x2="' + f(cx + Math.cos(a + 0.2) * w * 0.46) + '" y2="' + f(cy + Math.sin(a + 0.2) * w * 0.46) + '" stroke="' + p.c + '" stroke-opacity=".4" stroke-width="1"/>';
      }
      return s;
    },
    lines: function (w, h, p) {
      var s = '', y, i = 0;
      for (y = h * 0.4; y < h * 0.92; y += h * 0.035) {
        s += '<line x1="' + f(w * 0.1) + '" y1="' + f(y) + '" x2="' + f(w * 0.9) + '" y2="' + f(y) + '" stroke="' + p.b + '" stroke-opacity="' + (i % 4 === 0 ? 0.7 : 0.35) + '" stroke-width="1"/>';
        i++;
      }
      s += '<line x1="' + f(w * 0.2) + '" y1="' + f(h * 0.36) + '" x2="' + f(w * 0.2) + '" y2="' + f(h * 0.92) + '" stroke="' + p.b + '" stroke-opacity=".6"/>';
      s += '<line x1="' + f(w * 0.1) + '" y1="' + f(h * 0.7) + '" x2="' + f(w * 0.9) + '" y2="' + f(h * 0.58) + '" stroke="' + p.c + '" stroke-width="3" stroke-linecap="round"/>';
      return s;
    },
    grid: function (w, h, p, r) {
      var s = '', cols = 6, rows = 7, cw = w * 0.8 / cols, ch = h * 0.4 / rows, i, j, hot = Math.floor(r() * cols * rows);
      for (i = 0; i < rows; i++) {
        for (j = 0; j < cols; j++) {
          var isHot = (i * cols + j === hot);
          s += '<rect x="' + f(w * 0.1 + j * cw + 2) + '" y="' + f(h * 0.42 + i * ch + 2) + '" width="' + f(cw - 4) + '" height="' + f(ch - 4) + '" fill="' + (isHot ? p.c : p.b) + '" opacity="' + (isHot ? 1 : f(0.18 + r() * 0.5)) + '"/>';
        }
      }
      return s;
    },
    moon: function (w, h, p) {
      var s = '', i, cx = w * 0.62, cy = h * 0.36;
      s += '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(w * 0.2) + '" fill="' + p.c + '" opacity=".12"/>';
      s += '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(w * 0.13) + '" fill="' + p.c + '" opacity=".3"/>';
      s += '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(w * 0.085) + '" fill="' + p.c + '"/>';
      s += '<rect y="' + f(h * 0.62) + '" width="' + w + '" height="' + f(h * 0.38) + '" fill="' + mix(p.a, '#000000', 0.25) + '" opacity=".7"/>';
      for (i = 0; i < 9; i++) {
        var ww = w * (0.22 - i * 0.02);
        s += '<rect x="' + f(cx - ww / 2) + '" y="' + f(h * 0.64 + i * h * 0.04) + '" width="' + f(ww) + '" height="3" rx="1.5" fill="' + p.c + '" opacity="' + f(0.55 - i * 0.05) + '"/>';
      }
      s += '<path d="' + wavePath(w, h, h * 0.62, 2, 4, 0) + '" fill="none" stroke="' + p.b + '" stroke-opacity=".5"/>';
      return s;
    },
    leaf: function (w, h, p, r) {
      var s = '', b, i, x, y, a;
      for (b = 0; b < 4; b++) {
        var x0 = w * (0.05 + b * 0.28), x1 = x0 + w * (0.25 + r() * 0.15), y1 = h * (0.42 + r() * 0.12);
        s += '<path d="M' + f(x0) + ' ' + h + ' Q' + f(x0 + w * 0.05) + ' ' + f(h * 0.7) + ' ' + f(x1) + ' ' + f(y1) + '" fill="none" stroke="' + p.b + '" stroke-width="2.2" opacity=".8"/>';
        for (i = 0; i < 7; i++) {
          var t = (i + 1) / 8;
          x = x0 + (x1 - x0) * t + Math.sin(t * 5) * 6;
          y = h - (h - y1) * t - Math.abs(Math.sin(t * 3)) * 10;
          a = (i % 2 ? 1 : -1) * (35 + r() * 25);
          s += '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="' + f(w * 0.05) + '" ry="' + f(w * 0.022) + '" transform="rotate(' + f(a - 90) + ' ' + f(x) + ' ' + f(y) + ')" fill="' + mix(p.b, p.a, r() * 0.5) + '" opacity=".9"/>';
        }
      }
      s += '<circle cx="' + f(w * 0.58) + '" cy="' + f(h * 0.5) + '" r="' + f(w * 0.045) + '" fill="' + p.c + '"/>';
      s += '<circle cx="' + f(w * 0.58) + '" cy="' + f(h * 0.5) + '" r="' + f(w * 0.09) + '" fill="' + p.c + '" opacity=".14"/>';
      return s;
    },
    door: function (w, h, p) {
      var s = '', i, n = 5, dw = w * 0.15, gap = w * 0.04, x0 = (w - (n * dw + (n - 1) * gap)) / 2, top = h * 0.46, dh = h * 0.36, x;
      s += '<rect y="' + f(top + dh) + '" width="' + w + '" height="' + f(h - top - dh) + '" fill="' + mix(p.a, '#000000', 0.3) + '" opacity=".7"/>';
      for (i = 0; i < n; i++) {
        x = x0 + i * (dw + gap);
        s += '<rect x="' + f(x - 4) + '" y="' + f(top - 4) + '" width="' + f(dw + 8) + '" height="' + f(dh + 4) + '" fill="' + mix(p.b, p.a, 0.5) + '" opacity=".6"/>';
        s += '<rect x="' + f(x) + '" y="' + f(top) + '" width="' + f(dw) + '" height="' + f(dh) + '" fill="' + mix(p.b, p.a, 0.2 + i * 0.05) + '"/>';
        s += '<circle cx="' + f(x + dw * 0.82) + '" cy="' + f(top + dh * 0.55) + '" r="2.2" fill="' + p.c + '" opacity=".7"/>';
        if (i === 2) {
          s += '<polygon points="' + f(x + dw) + ',' + f(top) + ' ' + f(x + dw + dw * 0.5) + ',' + f(top - 3) + ' ' + f(x + dw + dw * 0.5) + ',' + f(top + dh + 3) + ' ' + f(x + dw) + ',' + f(top + dh) + '" fill="' + p.c + '" opacity=".9"/>';
          s += '<rect x="' + f(x) + '" y="' + f(top) + '" width="' + f(dw * 0.12) + '" height="' + f(dh) + '" fill="' + p.c + '" opacity=".85"/>';
        } else {
          s += '<rect x="' + f(x + dw * 0.22) + '" y="' + f(top + dh * 0.12) + '" width="' + f(dw * 0.56) + '" height="' + f(dh * 0.22) + '" fill="' + p.a + '" opacity=".5"/>';
        }
      }
      return s;
    },
    tower: function (w, h, p) {
      var s = '', cx = w / 2, topY = h * 0.34, baseY = h * 0.78, tw = w * 0.1, i;
      s += '<circle cx="' + cx + '" cy="' + f(topY) + '" r="' + f(w * 0.26) + '" fill="' + p.c + '" opacity=".1"/>';
      s += '<polygon points="' + f(cx) + ',' + f(topY) + ' ' + f(w * 1.05) + ',' + f(topY - h * 0.08) + ' ' + f(w * 1.05) + ',' + f(topY + h * 0.1) + '" fill="' + p.c + '" opacity=".18"/>';
      s += '<polygon points="' + f(cx) + ',' + f(topY) + ' ' + f(-w * 0.05) + ',' + f(topY - h * 0.08) + ' ' + f(-w * 0.05) + ',' + f(topY + h * 0.1) + '" fill="' + p.c + '" opacity=".18"/>';
      s += '<polygon points="' + f(cx - tw * 0.5) + ',' + f(topY + h * 0.05) + ' ' + f(cx + tw * 0.5) + ',' + f(topY + h * 0.05) + ' ' + f(cx + tw) + ',' + f(baseY) + ' ' + f(cx - tw) + ',' + f(baseY) + '" fill="' + mix(p.b, '#000000', 0.35) + '"/>';
      s += '<rect x="' + f(cx - tw * 0.75) + '" y="' + f(topY) + '" width="' + f(tw * 1.5) + '" height="' + f(h * 0.05) + '" fill="' + p.c + '"/>';
      s += '<polygon points="' + f(cx - tw * 0.85) + ',' + f(topY) + ' ' + f(cx) + ',' + f(topY - h * 0.05) + ' ' + f(cx + tw * 0.85) + ',' + f(topY) + '" fill="' + mix(p.b, '#000000', 0.5) + '"/>';
      for (i = 0; i < 3; i++) {
        s += '<rect x="' + f(cx - 3) + '" y="' + f(topY + h * 0.1 + i * h * 0.1) + '" width="6" height="' + f(h * 0.04) + '" rx="3" fill="' + p.c + '" opacity=".5"/>';
      }
      for (i = 0; i < 5; i++) {
        s += '<path d="' + wavePath(w, h, baseY - h * 0.01 + i * h * 0.05, h * 0.012, 3 + i, i) + '" fill="' + mix(p.b, p.a, 0.3 + i * 0.15) + '" opacity=".92"/>';
      }
      return s;
    },
    rain: function (w, h, p, r) {
      var s = '', i, x, y, len;
      s += '<rect y="' + f(h * 0.7) + '" width="' + w + '" height="' + f(h * 0.3) + '" fill="' + p.b + '" opacity=".25"/>';
      for (i = 0; i < 110; i++) {
        x = r() * w * 1.2 - w * 0.1; y = r() * h * 0.9; len = h * (0.04 + r() * 0.07);
        s += '<line x1="' + f(x) + '" y1="' + f(y) + '" x2="' + f(x - len * 0.3) + '" y2="' + f(y + len) + '" stroke="' + (i % 17 === 0 ? p.c : p.b) + '" stroke-opacity="' + f(0.25 + r() * 0.5) + '" stroke-width="' + (i % 9 === 0 ? 1.6 : 1) + '"/>';
      }
      return s;
    },
    stars: function (w, h, p, r) {
      var s = '', i, x, y;
      for (i = 0; i < 70; i++) {
        x = r() * w; y = r() * h * 0.62;
        s += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(0.6 + r() * 1.6) + '" fill="' + p.c + '" opacity="' + f(0.35 + r() * 0.6) + '"/>';
      }
      s += '<polygon points="' + f(w * 0.74) + ',' + f(h * 0.7) + ' ' + f(w * 0.2) + ',' + f(h * 0.5) + ' ' + f(w * 0.2) + ',' + f(h * 0.62) + '" fill="' + p.c + '" opacity=".16"/>';
      s += '<path d="M0 ' + h + ' L0 ' + f(h * 0.78) + ' L' + f(w * 0.3) + ' ' + f(h * 0.74) + ' L' + f(w * 0.62) + ' ' + f(h * 0.72) + ' L' + f(w * 0.76) + ' ' + f(h * 0.7) + ' L' + f(w * 0.9) + ' ' + f(h * 0.78) + ' L' + w + ' ' + f(h * 0.82) + ' L' + w + ' ' + h + ' Z" fill="' + mix(p.a, '#000000', 0.55) + '"/>';
      s += '<rect x="' + f(w * 0.725) + '" y="' + f(h * 0.62) + '" width="' + f(w * 0.03) + '" height="' + f(h * 0.1) + '" fill="' + mix(p.a, '#000000', 0.55) + '"/>';
      s += '<circle cx="' + f(w * 0.74) + '" cy="' + f(h * 0.63) + '" r="' + f(w * 0.014) + '" fill="' + p.c + '"/>';
      return s;
    },
    river: function (w, h, p) {
      var s = '', d = 'M' + f(w * 0.3) + ' ' + f(h * 0.3) + ' C' + f(w * 0.9) + ' ' + f(h * 0.42) + ' ' + f(w * 0.05) + ' ' + f(h * 0.6) + ' ' + f(w * 0.55) + ' ' + f(h * 0.72) + ' S' + f(w * 0.7) + ' ' + f(h * 0.9) + ' ' + f(w * 0.6) + ' ' + f(h * 1.02);
      s += '<rect y="' + f(h * 0.3) + '" width="' + w + '" height="' + f(h * 0.7) + '" fill="' + mix(p.a, p.b, 0.25) + '" opacity=".6"/>';
      s += '<path d="' + d + '" fill="none" stroke="' + mix(p.b, p.a, 0.4) + '" stroke-width="' + f(w * 0.13) + '" stroke-linecap="round"/>';
      s += '<path d="' + d + '" fill="none" stroke="' + p.b + '" stroke-width="' + f(w * 0.09) + '" stroke-linecap="round" opacity=".7"/>';
      s += '<path d="' + d + '" fill="none" stroke="' + p.c + '" stroke-width="1.6" stroke-dasharray="3 7" opacity=".9"/>';
      return s;
    }
  };

  /* ---------- two motifs added for this site ---------- */
  motifs.terraces = function (w, h, p, r) {
    var s = '', i, n = 9, y, d, x, k;
    s += '<circle cx="' + f(w * 0.74) + '" cy="' + f(h * 0.3) + '" r="' + f(w * 0.06) + '" fill="' + p.c + '" opacity=".9"/>';
    for (i = 0; i < n; i++) {
      y = h * (0.4 + i * 0.07);
      d = 'M0 ' + h + ' L0 ' + f(y);
      for (k = 1; k <= 8; k++) {
        x = k / 8 * w;
        d += ' Q' + f(x - w / 16) + ' ' + f(y - h * (0.025 + r() * 0.03)) + ' ' + f(x) + ' ' + f(y + (k % 2 ? 2 : -2));
      }
      var open = d.replace(/^M0 [\d.]+ L0/, 'M0');
      d += ' L' + w + ' ' + h + ' Z';
      s += '<path d="' + d + '" fill="' + mix(p.a, p.b, 0.12 + i * 0.1) + '" opacity=".92"/>';
      s += '<path d="' + open + '" fill="none" stroke="' + p.c + '" stroke-opacity="' + f(0.15 + i * 0.05) + '" stroke-width="1"/>';
    }
    return s;
  };
  motifs.window = function (w, h, p) {
    var s = '', x0 = w * 0.3, y0 = h * 0.26, ww = w * 0.4, hh = h * 0.34, i;
    s += '<polygon points="' + f(x0) + ',' + f(y0 + hh) + ' ' + f(x0 + ww) + ',' + f(y0 + hh) + ' ' + f(w * 0.98) + ',' + f(h) + ' ' + f(w * 0.02) + ',' + f(h) + '" fill="' + p.c + '" opacity=".14"/>';
    s += '<rect x="' + f(x0 - 6) + '" y="' + f(y0 - 6) + '" width="' + f(ww + 12) + '" height="' + f(hh + 12) + '" fill="' + mix(p.a, '#000000', 0.35) + '"/>';
    s += '<rect x="' + f(x0) + '" y="' + f(y0) + '" width="' + f(ww) + '" height="' + f(hh) + '" fill="' + mix(p.b, '#ffffff', 0.35) + '"/>';
    for (i = 0; i < 3; i++) {
      s += '<path d="M' + f(x0) + ' ' + f(y0 + hh * (0.6 + i * 0.1)) + ' L' + f(x0 + ww * 0.3) + ' ' + f(y0 + hh * (0.42 + i * 0.1)) + ' L' + f(x0 + ww * 0.62) + ' ' + f(y0 + hh * (0.58 + i * 0.1)) + ' L' + f(x0 + ww) + ' ' + f(y0 + hh * (0.4 + i * 0.1)) + ' L' + f(x0 + ww) + ' ' + f(y0 + hh) + ' L' + f(x0) + ' ' + f(y0 + hh) + ' Z" fill="' + mix(p.a, p.b, 0.25 + i * 0.22) + '" opacity=".8"/>';
    }
    s += '<line x1="' + f(x0 + ww / 2) + '" y1="' + f(y0) + '" x2="' + f(x0 + ww / 2) + '" y2="' + f(y0 + hh) + '" stroke="' + mix(p.a, '#000000', 0.35) + '" stroke-width="4"/>';
    s += '<line x1="' + f(x0) + '" y1="' + f(y0 + hh * 0.5) + '" x2="' + f(x0 + ww) + '" y2="' + f(y0 + hh * 0.5) + '" stroke="' + mix(p.a, '#000000', 0.35) + '" stroke-width="4"/>';
    s += '<circle cx="' + f(x0 + ww * 0.78) + '" cy="' + f(y0 + hh * 0.22) + '" r="' + f(w * 0.025) + '" fill="' + p.c + '"/>';
    return s;
  };

  function drawMotif(name, w, h, p, seed) {
    var fn = motifs[name] || motifs.lines;
    return fn(w, h, p, seeded(seed + ':' + name));
  }

  /* split a title into lines of at most `max` characters */
  function wrap(text, max) {
    var words = String(text).split(/\s+/), lines = [], cur = '';
    words.forEach(function (wd) {
      if ((cur + ' ' + wd).trim().length > max && cur) { lines.push(cur); cur = wd; }
      else { cur = (cur + ' ' + wd).trim(); }
    });
    if (cur) { lines.push(cur); }
    return lines;
  }

  function langText(lang, lines, x, y0, lh, fs, cls, fill, anchor) {
    var out = '', i;
    for (i = 0; i < lines.length; i++) {
      out += '<text lang="' + lang + '" class="' + cls + '" x="' + x + '" y="' + f(y0 + i * lh) + '" text-anchor="' + (anchor || 'middle') + '" font-size="' + fs + '" fill="' + fill + '">' + esc(lines[i]) + '</text>';
    }
    return out;
  }

  /* ---------- cover: 400x600 (2:3). book = data book object, meta = data.meta ---------- */
  function cover(book, meta) {
    var W = 400, H = 600, id = 'cv' + (++uid);
    var pal = book.cover.palette, p = { a: pal[0], b: pal[1], c: pal[2] };
    var dark = lum(p.a) < 0.38;
    var ink = dark ? '#f8f1e1' : '#1c1a17';
    var kind = book.cover.titleFont || 'serif';
    var en = book.title.en, ne = book.title.ne;
    var fsEn = en.length <= 14 ? 52 : en.length <= 24 ? 44 : en.length <= 32 ? 38 : 33;
    var fsNe = ne.length <= 10 ? 50 : ne.length <= 16 ? 44 : 38;
    var wide = kind === 'display' ? 0.82 : 0.5;
    if (kind === 'display' && en.length > 12) { fsEn = Math.min(fsEn, 36); }
    var linesEn = wrap(en, Math.floor(330 / (fsEn * wide)));
    var linesNe = wrap(ne, Math.floor(330 / (fsNe * 0.62)));
    var y0 = 100;
    var lhEn = fsEn * 1.12, lhNe = fsNe * 1.42;
    var ruleEn = y0 + (linesEn.length - 1) * lhEn + 28, ruleNe = y0 + (linesNe.length - 1) * lhNe + 30;
    var lab = { en: 'Cover of ' + en + ' by ' + meta.authorName.en + '. Generated cover art, ' + book.cover.motif + ' motif.',
      ne: meta.authorName.ne + 'को ‘' + ne + '’ पुस्तकको आवरण। कलाकृति (' + book.cover.motif + ' आकृति)।' };
    var cls = 'ct ct-' + kind;
    return '<svg class="art-cover" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(lab.en) + '" data-label-en="' + esc(lab.en) + '" data-label-ne="' + esc(lab.ne) + '" preserveAspectRatio="xMidYMid slice" focusable="false">' +
      '<defs>' +
      '<linearGradient id="' + id + 'a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.a + '" stop-opacity=".96"/><stop offset=".42" stop-color="' + p.a + '" stop-opacity=".72"/><stop offset=".62" stop-color="' + p.a + '" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="' + id + 'b" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="' + p.a + '" stop-opacity=".92"/><stop offset=".14" stop-color="' + p.a + '" stop-opacity=".55"/><stop offset=".26" stop-color="' + p.a + '" stop-opacity="0"/></linearGradient>' +
      '</defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="' + p.a + '"/>' +
      drawMotif(book.cover.motif, W, H, p, book.slug) +
      '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + 'a)"/>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + 'b)"/>' +
      '<rect x="14" y="14" width="372" height="572" fill="none" stroke="' + p.c + '" stroke-opacity=".45" stroke-width="1"/>' +
      langText('en', linesEn, 200, y0, lhEn, fsEn, cls, ink) +
      langText('ne', linesNe, 200, y0, lhNe, fsNe, cls, ink) +
      '<line lang="en" x1="170" x2="230" y1="' + f(ruleEn) + '" y2="' + f(ruleEn) + '" stroke="' + p.c + '" stroke-width="1.5"/>' +
      '<line lang="ne" x1="150" x2="250" y1="' + f(ruleNe) + '" y2="' + f(ruleNe) + '" stroke="' + p.c + '" stroke-width="1.5"/>' +
      '<text lang="en" class="ca" x="200" y="556" text-anchor="middle" font-size="15" letter-spacing="4" fill="' + ink + '">' + esc(meta.authorName.en.toUpperCase()) + '</text>' +
      '<text lang="ne" class="ca" x="200" y="556" text-anchor="middle" font-size="19" fill="' + ink + '">' + esc(meta.authorName.ne) + '</text>' +
      '</svg>';
  }

  /* ---------- gallery photo placeholder: 400x300 ---------- */
  function photo(item) {
    var W = 400, H = 300, id = 'ph' + (++uid);
    var pal = item.placeholder.palette;
    var p = { a: pal[0], b: pal[1], c: pal[2] };
    return '<svg class="art-photo" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(item.alt.en) + '" data-label-en="' + esc(item.alt.en) + '" data-label-ne="' + esc(item.alt.ne) + '" preserveAspectRatio="xMidYMid slice" focusable="false">' +
      '<defs><radialGradient id="' + id + '" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient></defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="' + p.a + '"/>' +
      '<g transform="translate(0,-60)">' + drawMotif(item.placeholder.motif, W, H + 120, p, item.id) + '</g>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + ')"/>' +
      '</svg>';
  }

  /* ---------- portrait placeholder: 400x500, a seated silhouette beside a window of light ---------- */
  function portrait(pt) {
    var W = 400, H = 500, id = 'pt' + (++uid);
    var pal = pt.palette, p = { a: pal[0], b: pal[1], c: pal[2] };
    var dk = mix(p.a, '#000000', 0.55);
    var s = '<rect width="' + W + '" height="' + H + '" fill="' + mix(p.a, '#000000', 0.15) + '"/>' +
      '<g transform="translate(0,-40)">' + drawMotif(pt.motif || 'window', W, H + 80, p, 'portrait') + '</g>' +
      '<g fill="' + dk + '"><circle cx="190" cy="268" r="31"/><path d="M128 500 L134 352 Q190 316 248 352 L262 500 Z"/><rect x="178" y="292" width="24" height="26"/></g>' +
      '<rect x="0" y="440" width="' + W + '" height="60" fill="' + mix(p.a, '#000000', 0.45) + '"/>' +
      '<rect x="104" y="436" width="196" height="8" fill="' + mix(p.c, '#000000', 0.2) + '"/>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + ')"/>';
    return '<svg class="art-portrait" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(pt.alt.en) + '" data-label-en="' + esc(pt.alt.en) + '" data-label-ne="' + esc(pt.alt.ne) + '" preserveAspectRatio="xMidYMid slice" focusable="false">' +
      '<defs><radialGradient id="' + id + '" cx=".5" cy=".5" r=".8"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs>' + s + '</svg>';
  }

  /* wide decorative band for hero/footer (aria-hidden) */
  function band(name, a, b, c, seed) {
    var W = 1200, H = 220;
    return '<svg class="art-band" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">' +
      drawMotif(name, W, H * 1.5, { a: a, b: b, c: c }, seed || ('band-' + name)) + '</svg>';
  }

  return {
    motifs: Object.keys(motifs),
    drawMotif: drawMotif,
    cover: cover,
    photo: photo,
    portrait: portrait,
    band: band
  };
}));
