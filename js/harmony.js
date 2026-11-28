/* Color Harmony & Mixer - vanilla JS, no dependencies */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  var SCHEMES = [
    { key: 'complementary', name: 'Complementary', note: '180 deg apart', shifts: [0, 180] },
    { key: 'analogous', name: 'Analogous', note: '-30 ... +30 deg', shifts: [-30, -15, 0, 15, 30] },
    { key: 'triadic', name: 'Triadic', note: '120 deg apart', shifts: [0, 120, 240] },
    { key: 'split', name: 'Split complementary', note: '150 / 210 deg', shifts: [0, 150, 210] },
    { key: 'tetradic', name: 'Tetradic (square)', note: '90 deg apart', shifts: [0, 90, 180, 270] },
    { key: 'mono', name: 'Monochromatic', note: 'same hue, lightness ramp', mono: true }
  ];

  var state = { hex: '#3366ff' };

  /* ---------------------------------------------------------- conversions */
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  function normalizeHex(input) {
    var v = String(input || '').trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$/.test(v)) v = v[0] + v[0] + v[1] + v[1] + v[2] + v[2];
    if (!/^[0-9a-fA-F]{6}$/.test(v)) return null;
    return '#' + v.toLowerCase();
  }

  function hexToRgb(hex) {
    var m = hex.replace('#', '');
    return { r: parseInt(m.slice(0, 2), 16), g: parseInt(m.slice(2, 4), 16), b: parseInt(m.slice(4, 6), 16) };
  }

  function rgbToHex(rgb) {
    function to(v) { return ('0' + clamp(Math.round(v), 0, 255).toString(16)).slice(-2); }
    return '#' + to(rgb.r) + to(rgb.g) + to(rgb.b);
  }

  function rgbToHsl(rgb) {
    var r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
  }

  function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;
    s = clamp(s, 0, 100) / 100;
    l = clamp(l, 0, 100) / 100;
    var r, g, b;
    if (s === 0) {
      r = g = b = l;
    } else {
      var hue2rgb = function (p, q, t) {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
      };
      var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      var p = 2 * l - q;
      r = hue2rgb(p, q, h + 1 / 3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1 / 3);
    }
    return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
  }

  function rgbToCmyk(rgb) {
    var k = 1 - Math.max(rgb.r, rgb.g, rgb.b) / 255;
    if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
    return {
      c: Math.round(((1 - rgb.r / 255 - k) / (1 - k)) * 100),
      m: Math.round(((1 - rgb.g / 255 - k) / (1 - k)) * 100),
      y: Math.round(((1 - rgb.b / 255 - k) / (1 - k)) * 100),
      k: Math.round(k * 100)
    };
  }

  /* ------------------------------------------------------------ harmonies */
  function schemeColors(scheme) {
    var hsl = rgbToHsl(hexToRgb(state.hex));
    if (scheme.mono) {
      var steps = [-26, -13, 0, 13, 26];
      return steps.map(function (offset) {
        var l = clamp(hsl.l + offset, 6, 96);
        var s = clamp(hsl.s + (offset > 0 ? -4 : 4), 0, 100);
        return rgbToHex(hslToRgb(hsl.h, s, l));
      });
    }
    return scheme.shifts.map(function (shift) {
      return rgbToHex(hslToRgb(hsl.h + shift, hsl.s, hsl.l));
    });
  }

  function renderSchemes() {
    var wrap = $('schemes');
    wrap.innerHTML = '';

    SCHEMES.forEach(function (scheme) {
      var card = document.createElement('div');
      card.className = 'scheme';

      var head = document.createElement('div');
      head.className = 'scheme-head';
      var name = document.createElement('span');
      name.className = 'scheme-name';
      name.textContent = scheme.name;
      var note = document.createElement('span');
      note.className = 'scheme-note';
      note.textContent = scheme.note;
      head.appendChild(name);
      head.appendChild(note);

      var rows = document.createElement('div');
      rows.className = 'scheme-rows';

      schemeColors(scheme).forEach(function (hex) {
        var row = document.createElement('div');
        row.className = 'scheme-row';

        var swatch = document.createElement('button');
        swatch.type = 'button';
        swatch.className = 'swatch';
        swatch.style.background = hex;
        swatch.setAttribute('data-hex', hex);
        swatch.title = 'Copy ' + hex.toUpperCase();

        var label = document.createElement('span');
        label.className = 'swatch-hex';
        label.textContent = hex.toUpperCase();
        label.setAttribute('data-hex', hex);

        row.appendChild(swatch);
        row.appendChild(label);
        rows.appendChild(row);
      });

      card.appendChild(head);
      card.appendChild(rows);
      wrap.appendChild(card);
    });
  }

  /* --------------------------------------------------------------- render */
  function renderBase(hex, options) {
    var normalized = normalizeHex(hex);
    if (!normalized) return;
    state.hex = normalized;

    var rgb = hexToRgb(normalized);
    $('basePreview').style.background = normalized;
    if (!options || !options.skipInputs) {
      $('hexInput').value = normalized.toUpperCase();
      $('picker').value = normalized;
    }
    if (!options || !options.skipUrl) {
      var next = '#' + normalized.replace('#', '');
      if (location.hash.toLowerCase() !== next.toLowerCase()) history.replaceState(null, '', next);
    }
    renderSchemes();
  }

  function renderMix() {
    var a = hexToRgb($('mixA').value);
    var b = hexToRgb($('mixB').value);
    var ratio = parseInt($('mixRatio').value, 10) / 100;

    $('ratioOut').textContent = Math.round(ratio * 100) + '%';

    var mixed = {
      r: Math.round(a.r * ratio + b.r * (1 - ratio)),
      g: Math.round(a.g * ratio + b.g * (1 - ratio)),
      b: Math.round(a.b * ratio + b.b * (1 - ratio))
    };
    var hex = rgbToHex(mixed);
    var cmyk = rgbToCmyk(mixed);

    $('mixSwatch').style.background = hex;
    $('mixHex').textContent = hex.toUpperCase();
    $('mixRgb').textContent = 'rgb(' + mixed.r + ', ' + mixed.g + ', ' + mixed.b + ')';
    $('mixCmyk').textContent = 'cmyk(' + cmyk.c + '%, ' + cmyk.m + '%, ' + cmyk.y + '%, ' + cmyk.k + '%)';
  }

  /* --------------------------------------------------------------- events */
  function toast(message) {
    var el = $('toast');
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove('is-visible'); }, 1600);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try { document.execCommand('copy'); resolve(); } catch (e) { reject(e); }
      document.body.removeChild(area);
    });
  }

  function initTheme() {
    var stored = null;
    try { stored = localStorage.getItem('chm-theme'); } catch (e) { /* ignore */ }
    var light = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    document.documentElement.setAttribute('data-theme', stored || (light ? 'light' : 'dark'));
    $('themeToggle').addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('chm-theme', next); } catch (e) { /* ignore */ }
    });
  }

  function randomBase() {
    renderBase(rgbToHex(hslToRgb(Math.random() * 360, 55 + Math.random() * 40, 38 + Math.random() * 30)));
  }

  function initEvents() {
    $('picker').addEventListener('input', function () { renderBase($('picker').value); });
    $('hexInput').addEventListener('input', function (e) {
      var value = e.target.value.replace(/[^#0-9a-fA-F]/g, '').slice(0, 7);
      if (value !== e.target.value) e.target.value = value;
      var hex = normalizeHex(value);
      if (hex) renderBase(hex, { skipInputs: true });
    });
    $('hexInput').addEventListener('blur', function () {
      renderBase($('hexInput').value);
    });
    $('randomBtn').addEventListener('click', randomBase);

    ['mixA', 'mixB', 'mixRatio'].forEach(function (id) {
      $(id).addEventListener('input', renderMix);
    });
    $('swapBtn').addEventListener('click', function () {
      var a = $('mixA').value;
      $('mixA').value = $('mixB').value;
      $('mixB').value = a;
      renderMix();
    });
    $('copyMixBtn').addEventListener('click', function () {
      copyText($('mixHex').textContent).then(function () { toast('Copied ' + $('mixHex').textContent); });
    });

    document.addEventListener('click', function (e) {
      var target = e.target.closest('[data-hex]');
      if (!target) return;
      var hex = target.getAttribute('data-hex');
      copyText(hex.toUpperCase()).then(function () { toast('Copied ' + hex.toUpperCase()); });
    });

    window.addEventListener('hashchange', function () {
      var hex = normalizeHex(location.hash);
      if (hex && hex !== state.hex) renderBase(hex);
    });
  }

  function init() {
    initTheme();
    initEvents();
    renderBase(normalizeHex(location.hash) || '#3366ff');
    renderMix();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();