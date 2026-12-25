/* AFT tool page layer.
   Keeps the tool frame in step with the page (theme and phone width) and renders
   the versions strip from manifest.json. The tool files themselves are never
   edited: everything here is added to the frame's own document at runtime. */
(function () {
  'use strict';
  var root = document.documentElement;
  var frame = document.getElementById('toolFrame');
  var wrap = document.getElementById('toolDownloads');

  var LABELS = {
    ar: { latest: 'تحميل آخر نسخة', item: 'الإصدار {n}', summary: 'الإصدارات السابقة ({n})', note: 'كل إصدار ملف HTML واحد يعمل بنفسه. الأحدث أولًا.' },
    en: { latest: 'Download the latest', item: 'Version {n}', summary: 'Earlier versions ({n})', note: 'Each version is one self-contained HTML file. Newest first.' }
  };
  function pack() { return LABELS[root.lang] || LABELS.ar; }
  function t(k, n) { return pack()[k].replace('{n}', n); }

  var ICON_DL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M4 20h16"/></svg>';

  /* ---------- the versions strip ---------- */
  var versions = [];
  function renderStrip() {
    if (!wrap || !versions.length) return;
    wrap.textContent = '';
    var latest = versions[0];
    var a = document.createElement('a');
    a.className = 'tool-dl-latest';
    a.href = latest.file;
    a.setAttribute('download', latest.file);
    a.innerHTML = ICON_DL + '<span>' + t('latest') + '</span> <small>' + t('item', latest.version) + '</small>';
    if (latest.tag) { var tg = document.createElement('small'); tg.className = 'tool-dl-tag'; tg.textContent = ' · ' + latest.tag; a.appendChild(tg); }
    wrap.appendChild(a);
    var earlier = versions.slice(1);
    if (!earlier.length) return;
    var details = document.createElement('details');
    details.className = 'tool-dl-more';
    var summary = document.createElement('summary');
    summary.textContent = t('summary', earlier.length);
    details.appendChild(summary);
    var panel = document.createElement('div');
    panel.className = 'tool-dl-panel';
    var note = document.createElement('p');
    note.className = 'tool-dl-note';
    note.textContent = t('note');
    panel.appendChild(note);
    var ol = document.createElement('ol');
    ol.className = 'tool-dl-list';
    earlier.forEach(function (v) {
      var li = document.createElement('li');
      var link = document.createElement('a');
      link.href = v.file;
      link.setAttribute('download', v.file);
      var name = document.createElement('span');
      name.textContent = t('item', v.version);
      link.appendChild(name);
      if (v.tag) { var s = document.createElement('span'); s.className = 'tool-dl-tag'; s.textContent = v.tag; link.appendChild(s); }
      li.appendChild(link);
      ol.appendChild(li);
    });
    panel.appendChild(ol);
    details.appendChild(panel);
    wrap.appendChild(details);
  }

  fetch('manifest.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (list) {
      versions = (Array.isArray(list) ? list : [])
        .filter(function (v) { return v && v.file; })
        .sort(function (a, b) { return (b.version || 0) - (a.version || 0); });
      renderStrip();
    })
    .catch(function () { if (wrap) wrap.textContent = ''; });

  /* ---------- theme and width inside the tool frame ---------- */
  var DARK = "html{color-scheme:dark}\nbody{background-color:#08111f!important;color:#e6eefb!important}\n.bmi-container{background:#0f172a!important;border-color:#2ecc71!important;box-shadow:0 10px 30px #0009!important}\nh2{color:#e6eefb!important}\n.author-name{color:#94a3b8!important}\nlabel{color:#cbd5e1!important}\ninput,select{background:#16243c!important;border-color:#2b3b55!important;color:#e6eefb!important}\nselect option{background:#16243c;color:#e6eefb}\nbutton.calc-btn{background-color:#22a35a!important}\nbutton.calc-btn:hover{background-color:#2ecc71!important}\n.result-box{background:#16243c!important;color:#e6eefb!important}\n.bmi-value{color:#e6eefb!important}\n.bmi-status{color:#cbd5e1!important}\n.labels{color:#94a3b8!important}\n.pointer{background:#e6eefb!important}\n.pointer::after{color:#e6eefb!important}\n.lang-btn{background:#1f2f4a!important}";
  var FIT = "@media(max-width:560px){\n  body{height:auto!important;min-height:100vh;align-items:flex-start;padding:14px 10px}\n  .bmi-container{width:100%!important;max-width:380px;padding:20px 16px}\n  .input-wrapper{gap:8px}\n  input{min-width:0}\n  select{max-width:118px;font-size:13px}\n}";

  function inject(doc) {
    var de = doc.documentElement;
    if (!doc.getElementById('aft-fit')) {
      var f = doc.createElement('style');
      f.id = 'aft-fit';
      f.textContent = FIT;
      (doc.head || de).appendChild(f);
    }
    var dark = root.getAttribute('data-theme') === 'dark';
    var st = doc.getElementById('aft-dark');
    if (dark && !st) {
      st = doc.createElement('style');
      st.id = 'aft-dark';
      st.textContent = DARK;
      (doc.head || de).appendChild(st);
    } else if (!dark && st) {
      st.parentNode.removeChild(st);
    }
    de.style.colorScheme = dark ? 'dark' : 'light';
  }

  function sync() {
    var doc = frame && frame.contentDocument;
    if (doc && doc.body) inject(doc);
  }

  if (frame) frame.addEventListener('load', sync);
  sync();
  if (window.MutationObserver) new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  window.addEventListener('storage', function (e) { if (e.key === 'aft-theme') sync(); });
})();
