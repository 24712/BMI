/*  AFT shared bar — one line per page:  <script src="aft-bar.js"></script>
    Puts the site bar at the top of the page: the language switcher with the
    eight languages the AFT site runs, and the one three-state appearance
    control (system / light / dark) with the same icons and the same storage
    keys the site uses, so a choice made on one page carries to the others.

    Markup: the bar goes into #aft-bar-slot when the page has one, otherwise at
    the top of <body>. Pages can listen for the "aft:languagechange" event and
    read document.documentElement.lang, and style against
    html[data-theme] / html[data-theme-pref]. */
(function () {
  'use strict';

  var LANGS = [['ar','العربية'],['en','English'],['fr','Français'],['es','Español'],
               ['it','Italiano'],['ru','Русский'],['zh','简体中文'],['ja','日本語']];
  var NEXT = { system: 'light', light: 'dark', dark: 'system' };
  var TITLE = { system: 'themeToAuto', light: 'themeToDark', dark: 'themeToLight' };
  var root = document.documentElement;

  /* inside another page's frame the host already shows the bar */
  if (/[?&]embed=1(&|$)/.test(location.search)) return;
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : { matches: false };

  /* ---------- appearance ---------- */
  function readTheme() {
    try { var v = localStorage.getItem('aft-theme'); return (v === 'light' || v === 'dark') ? v : 'system'; }
    catch (e) { return 'system'; }
  }
  function saveTheme(v) {
    try { if (v === 'system') localStorage.removeItem('aft-theme'); else localStorage.setItem('aft-theme', v); } catch (e) {}
  }
  function applyTheme(pref) {
    var t = (pref === 'system') ? (media.matches ? 'dark' : 'light') : pref;
    root.setAttribute('data-theme', t);
    root.setAttribute('data-theme-pref', pref);
    root.style.colorScheme = t;
    var b = document.getElementById('themeToggle');
    if (b) { b.setAttribute('title', pref); b.setAttribute('data-pref', pref); }
  }

  /* ---------- language ---------- */
  function known(c) { for (var i = 0; i < LANGS.length; i++) if (LANGS[i][0] === c) return true; return false; }
  function readLang() {
    try { var l = localStorage.getItem('aft-language'); if (l && known(l)) return l; } catch (e) {}
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || 'en'];
    for (var i = 0; i < list.length; i++) {
      var c = String(list[i]).toLowerCase().split('-')[0];
      if (known(c)) return c;
    }
    return 'ar';
  }
  function applyLang(l, fire) {
    root.lang = l;
    root.dir = (l === 'ar') ? 'rtl' : 'ltr';
    try { localStorage.setItem('aft-language', l); } catch (e) {}
    var sel = document.getElementById('languageSelect');
    if (sel && sel.value !== l) sel.value = l;
    if (fire) document.dispatchEvent(new CustomEvent('aft:languagechange', { detail: { language: l } }));
  }

  /* applied while the head is still parsing, so there is no flash */
  applyTheme(readTheme());
  applyLang(readLang(), false);

  /* ---------- styles ---------- */
  var CSS = ''
    + ':root{color-scheme:dark;--bg:#08111f;--surface:#101f33;--surface-2:#14263d;--text:#edf4ff;--muted:#9aabc2;'
    + '--line:rgba(164,190,224,.16);--accent:#3b82f6;--accent-2:#60a5fa;--header:rgba(8,17,31,.82);--font-en:"Inter",Arial,sans-serif}'
    + 'html[data-theme="light"]{color-scheme:light;--bg:#f4f7fb;--surface:#fff;--surface-2:#f7faff;--text:#101d30;'
    + '--muted:#586b83;--line:rgba(25,55,90,.14);--accent:#2563eb;--accent-2:#1d4ed8;--header:rgba(244,247,251,.86)}'
    + '.aft-bar{display:flex;align-items:center;gap:16px;flex-wrap:wrap;min-height:78px;padding:10px 18px;'
    + 'border-bottom:1px solid var(--line);background:var(--header);color:var(--text);'
    + 'backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);font-family:"Cairo",Tahoma,sans-serif;line-height:1.7}'
    + '.aft-bar *{box-sizing:border-box}'
    + '.aft-brand{display:flex;align-items:center;gap:9px;text-decoration:none;color:var(--text)}'
    + '.aft-brand img{width:34px;height:34px;border-radius:9px;display:block}'
    + '.aft-brand span{display:flex;flex-direction:column;line-height:1.15}'
    + '.aft-brand strong{font-size:1.02rem;letter-spacing:.02em}'
    + '.aft-brand small{font:600 .4rem var(--font-en);letter-spacing:.12em;color:var(--muted)}'
    + '.aft-links{display:flex;align-items:center;gap:18px;flex-wrap:wrap;font-size:.8rem;font-weight:700}'
    + '.aft-links a{color:var(--accent-2);text-decoration:none}'
    + '.aft-links a:hover,.aft-links a:focus-visible{text-decoration:underline}'
    + '.aft-actions{margin-inline-start:auto;display:flex;align-items:center;gap:8px}'
    + '.aft-lang{position:relative;display:inline-flex;align-items:center;flex:none}'
    + '.aft-lang svg{position:absolute;inset-inline-start:9px;width:15px;height:15px;color:var(--muted);pointer-events:none}'
    + '.aft-lang select{max-width:128px;height:39px;padding:0 9px;padding-inline-start:29px;border:1px solid var(--line);'
    + 'border-radius:10px;background:var(--surface);color:var(--text);font:600 .76rem inherit;cursor:pointer}'
    + '.aft-theme{width:39px;height:39px;display:grid;place-items:center;border:1px solid var(--line);border-radius:11px;'
    + 'background:var(--surface);color:var(--text);cursor:pointer;transition:border-color .2s}'
    + '.aft-theme:hover{border-color:var(--accent)}'
    + '.aft-theme svg{width:18px;height:18px;display:none}'
    + '.aft-theme .i-auto{display:block}'
    + 'html[data-theme-pref="dark"] .aft-theme .i-auto{display:none}'
    + 'html[data-theme-pref="light"] .aft-theme .i-sun{display:block}'
    + 'html[data-theme-pref="dark"] .aft-theme .i-moon{display:block}'
    + '@media print{.aft-bar{display:none}}'
+ '@media(max-width:680px){.aft-bar{min-height:66px;padding:8px 12px;gap:10px}.aft-brand small{display:none}'
    + '.aft-links{gap:12px;font-size:.72rem;order:3;flex:1 1 100%}.aft-lang select{max-width:104px}}';

  var ICON_GLOBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 2.4 4 5.6 4 9s-1.4 6.6-4 9c-2.6-2.4-4-5.6-4-9s1.4-6.6 4-9Z"/></svg>';
  var ICON_AUTO = '<svg class="i-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="2.6" y="4" width="18.8" height="13" rx="2"/><path d="M8.6 21h6.8"/><path d="M12 17v4"/></svg>';
  var ICON_SUN = '<svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.4v2.2M12 19.4v2.2M2.4 12h2.2M19.4 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/></svg>';
  var ICON_MOON = '<svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.6 6.6 0 0 0 9.9 9.8Z"/></svg>';

  function build() {
    var slot = document.getElementById('aft-bar-slot');
    if (!slot) {
      slot = document.createElement('div');
      slot.id = 'aft-bar-slot';
      if (document.body.firstChild) document.body.insertBefore(slot, document.body.firstChild);
      else document.body.appendChild(slot);
    }
    if (slot.querySelector('.aft-bar')) return;

    var cfg = window.AFT_BAR || {};
    var options = LANGS.map(function (l) {
      return '<option value="' + l[0] + '">' + l[1] + '</option>';
    }).join('');

    var bar = document.createElement('header');
    bar.className = 'aft-bar';
    bar.innerHTML =
      '<a class="aft-brand" href="' + (cfg.home || 'https://24712.github.io/AFT/') + '" target="_blank" rel="noopener">'
      + '<img src="' + (cfg.logo || 'https://24712.github.io/AFT/Logo/AFT.png') + '" alt="AFT" width="34" height="34">'
      + '<span><strong>AFT</strong><small>ADVANCED FUTURE TECHNOLOGY</small></span></a>'
      + '<nav class="aft-links">'
      + '<a href="' + (cfg.projects || 'https://24712.github.io/AFT/#projects') + '" data-i18n="back">← رجوع إلى المشاريع</a>'
      + (cfg.repo ? '<a href="' + cfg.repo + '" target="_blank" rel="noopener" data-i18n="star">لو عايز تدعمنا حط نجمة على GitHub ↗</a>' : '')
      + '</nav>'
      + '<div class="aft-actions">'
      + '<span class="aft-lang">' + ICON_GLOBE + '<select id="languageSelect" class="aft-select" aria-label="Website language">' + options + '</select></span>'
      + '<button id="themeToggle" class="aft-theme" type="button" aria-label="تبديل المظهر" title="تبديل المظهر">'
      + ICON_AUTO + ICON_SUN + ICON_MOON + '</button>'
      + '</div>';
    slot.appendChild(bar);

    var sel = bar.querySelector('#languageSelect');
    sel.value = root.lang;
    sel.addEventListener('change', function () { applyLang(sel.value, true); });

    bar.querySelector('#themeToggle').addEventListener('click', function () {
      var next = NEXT[readTheme()] || 'system';
      saveTheme(next);
      applyTheme(next);
    });

    media.addEventListener && media.addEventListener('change', function () {
      if (readTheme() === 'system') applyTheme('system');
    });
  }

  var style = document.createElement('style');
  style.textContent = CSS;
  (document.head || root).appendChild(style);

  if (document.body) build();
  else document.addEventListener('DOMContentLoaded', build);
})();
