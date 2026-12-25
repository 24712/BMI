/* Self-contained bar for this repo: theme cycle + language switch. No AFT dependency. */
(() => {
  const root = document.documentElement;
  const NEXT = {system:"light", light:"dark", dark:"system"};
  const readT = () => { try { const v = localStorage.getItem("aft-theme"); return (v === "light" || v === "dark") ? v : "system"; } catch { return "system"; } };
  const saveT = v => { try { if (v === "system") localStorage.removeItem("aft-theme"); else localStorage.setItem("aft-theme", v); } catch {} };
  const media = matchMedia("(prefers-color-scheme: dark)");
  const btn = document.getElementById("themeToggle");
  function applyT(pref) {
    const t = pref === "system" ? (media.matches ? "dark" : "light") : pref;
    root.dataset.theme = t; root.dataset.themePref = pref; root.style.colorScheme = t;
  }
  applyT(readT());
  document.addEventListener("click", e => {
    const t = e.target && e.target.closest ? e.target.closest("#themeToggle") : null;
    if (!t) return;
    const n = NEXT[readT()] || "system"; saveT(n); applyT(n);
  }, true);
  media.addEventListener && media.addEventListener("change", () => { if (readT() === "system") applyT("system"); });

  const S = ["ar","en","fr","es","it","ru","zh","ja"];
  const DICT = {
    ar: {back:"← رجوع إلى المشاريع", star:"لو عايز تدعمنا حط نجمة على GitHub ↗", theme:"تبديل المظهر", lang:"لغة الموقع"},
    en: {back:"← Back to projects", star:"Star us on GitHub ↗", theme:"Toggle theme", lang:"Site language"},
    fr: {back:"← Retour aux projets", star:"Ajoutez une étoile sur GitHub ↗", theme:"Changer de thème", lang:"Langue du site"},
    es: {back:"← Volver a los proyectos", star:"Danos una estrella en GitHub ↗", theme:"Cambiar tema", lang:"Idioma del sitio"},
    it: {back:"← Torna ai progetti", star:"Metti una stella su GitHub ↗", theme:"Cambia tema", lang:"Lingua del sito"},
    ru: {back:"← Назад к проектам", star:"Поставьте звезду на GitHub ↗", theme:"Сменить тему", lang:"Язык сайта"},
    zh: {back:"← 返回项目", star:"在 GitHub 上点星 ↗", theme:"切换主题", lang:"网站语言"},
    ja: {back:"← プロジェクトに戻る", star:"GitHub でスターを付ける ↗", theme:"テーマ切替", lang:"サイトの言語"}
  };
  const sel = document.getElementById("languageSelect");
  function applyL(lang) {
    if (!S.includes(lang)) lang = "ar";
    root.lang = lang; root.dir = (lang === "ar") ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const v = DICT[lang] && DICT[lang][el.dataset.i18n];
      if (v) el.textContent = v;
    });
    const th = DICT[lang] && DICT[lang].theme;
    if (btn && th) { btn.setAttribute("title", th); btn.setAttribute("aria-label", th); }
    const lg = DICT[lang] && DICT[lang].lang;
    if (sel && lg) sel.setAttribute("aria-label", lg);
    if (sel && sel.value !== lang) sel.value = lang;
    try { localStorage.setItem("aft-language", lang); } catch {}
  }
  document.addEventListener("change", e => {
    const t = e.target && e.target.closest ? e.target.closest("#languageSelect") : null;
    if (t) applyL(t.value);
  }, true);
  let saved = null; try { saved = localStorage.getItem("aft-language"); } catch {}
  if (!S.includes(saved)) {
    const nav = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || "ar"];
    saved = "ar";
    for (const raw of nav) { const c = String(raw).toLowerCase().split("-")[0]; if (S.includes(c)) { saved = c; break; } }
  }
  applyL(saved);
})();
