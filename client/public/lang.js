/* KAKÈLAB : langues supplémentaires (Fon, Yorùbá), traductions assistées par outils.
   Choix mémorisé dans localStorage (clé kk-lang), sans cookie, sans redirection forcée.
   Textes : i18n/<langue>/_common.json + i18n/<langue>/<page>.json (clé = texte français exact).
   Un texte sans traduction reste en français. Le français fait foi, surtout pour la santé. */
(() => {
  'use strict';
  const KEY = 'kk-lang';
  const NOTICE = {
    fon: { t: '', fr: 'Traduction en fon assistée par des outils : des erreurs sont possibles et ne relèvent pas de la responsabilité des éditeurs. La version française fait foi, surtout pour les contenus de santé et de recherche clinique.', todo: 'Seuls les menus et certains titres sont traduits ; le reste de la page s’affiche en français.' },
    yo: { t: 'Ìtumọ̀ èdè Yorùbá yìí jẹ́ èyí tí ẹ̀rọ ràn lọ́wọ́ láti ṣe. Àṣìṣe lè wà níbẹ̀, àwọn olóòtú kò sì ní ẹ̀bi àṣìṣe náà. Èdè Faransé ni ó borí, pàápàá jùlọ nínú àwọn àkọsílẹ̀ nípa ìlera àti ìwádìí ìṣègùn.', fr: 'Traduction en yoruba assistée par des outils : des erreurs sont possibles et ne relèvent pas de la responsabilité des éditeurs. La version française fait foi, surtout pour les contenus de santé et de recherche clinique.', todo: 'Seuls les menus et certains titres sont traduits ; le reste de la page s’affiche en français.' },
  };
  const SKIP = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'TEXTAREA', 'NOSCRIPT', 'SVG', 'SELECT', 'OPTION']);
  const ATTRS = ['aria-label', 'placeholder', 'title', 'alt'];
  const store = {
    get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* stockage indisponible */ } },
  };
  const norm = s => s.replace(/\s+/g, ' ').trim();
  const originals = new WeakMap();
  const cache = {};
  let current = 'fr';
  let dict = null;
  let observer = null;

  const isEn = () => /^\/en(\/|$)/.test(location.pathname);
  const pageKey = () => (location.pathname.replace(/\/+$/, '').replace(/^\//, '').replace(/\//g, '_') || 'home');
  async function getJson(u) {
    if (u in cache) return cache[u];
    try { const r = await fetch(u, { credentials: 'omit' }); cache[u] = r.ok ? await r.json() : null; } catch (e) { cache[u] = null; }
    return cache[u];
  }
  async function loadDict(lang) {
    const [c, p] = await Promise.all([getJson('/i18n/' + lang + '/_common.json'), getJson('/i18n/' + lang + '/' + pageKey() + '.json')]);
    return { map: Object.assign({}, c || {}, p || {}), hasPage: !!p };
  }
  function tNode(n, map) {
    const par = n.parentNode;
    if (!par || SKIP.has(String(par.nodeName).toUpperCase()) || (par.closest && par.closest('#kk-lang-notice'))) return;
    const raw = originals.has(n) ? originals.get(n) : n.nodeValue;
    const tr = map[norm(raw)];
    if (!tr) return;
    if (!originals.has(n)) originals.set(n, raw);
    n.nodeValue = raw.match(/^\s*/)[0] + tr + raw.match(/\s*$/)[0];
  }
  function tAttrs(el, map) {
    for (const a of ATTRS) {
      const v = el.getAttribute && el.getAttribute(a);
      if (!v) continue;
      const s = 'data-fr-' + a;
      const base = el.hasAttribute(s) ? el.getAttribute(s) : v;
      const tr = map[norm(base)];
      if (tr) { if (!el.hasAttribute(s)) el.setAttribute(s, base); el.setAttribute(a, tr); }
    }
  }
  function walk(map) {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const ns = [];
    while (w.nextNode()) ns.push(w.currentNode);
    ns.forEach(n => tNode(n, map));
    document.querySelectorAll('[aria-label],[placeholder],[title],[alt]').forEach(e => tAttrs(e, map));
  }
  function restore() {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const ns = [];
    while (w.nextNode()) ns.push(w.currentNode);
    ns.forEach(n => { if (originals.has(n)) n.nodeValue = originals.get(n); });
    document.querySelectorAll('[data-fr-aria-label],[data-fr-placeholder],[data-fr-title],[data-fr-alt]').forEach(e => ATTRS.forEach(a => { const s = 'data-fr-' + a; if (e.hasAttribute(s)) { e.setAttribute(a, e.getAttribute(s)); e.removeAttribute(s); } }));
  }
  function notice(lang, hasPage) {
    const old = document.getElementById('kk-lang-notice');
    if (old) old.remove();
    const main = document.getElementById('main-content') || document.querySelector('main');
    if (!main) return;
    const n = NOTICE[lang];
    const box = document.createElement('aside');
    box.id = 'kk-lang-notice';
    box.setAttribute('role', 'note');
    box.style.cssText = 'margin:12px auto;max-width:72rem;padding:10px 14px;border:1px solid #cfe0da;border-radius:10px;background:#f2f7f4;color:#18323a;font-size:14px;line-height:1.5';
    if (n.t) { const p1 = document.createElement('p'); p1.lang = lang; p1.style.margin = '0 0 6px'; p1.textContent = n.t; box.append(p1); }
    const p2 = document.createElement('p');
    p2.lang = 'fr'; p2.style.margin = '0';
    p2.textContent = n.fr + (hasPage ? '' : ' ' + n.todo) + ' ';
    const a = document.createElement('a');
    a.href = 'mailto:kevingiscard93@outlook.com?subject=' + encodeURIComponent('Correction de traduction KAKÈLAB');
    a.textContent = 'Proposer une correction par e-mail';
    p2.append(a);
    box.append(p2);
    main.insertBefore(box, main.firstChild);
  }
  function startObs() {
    if (observer) return;
    let t = null;
    observer = new MutationObserver(() => {
      clearTimeout(t);
      t = setTimeout(async () => {
        if (current === 'fr' || isEn()) return;
        observer.disconnect();
        if (!dict || dict.key !== pageKey()) { dict = await loadDict(current); dict.key = pageKey(); }
        walk(dict.map);
        if (!document.getElementById('kk-lang-notice')) notice(current, dict.hasPage);
        observer.observe(document.body, { childList: true, subtree: true, characterData: false });
      }, 200);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
  async function apply(lang) {
    current = lang;
    if (observer) { observer.disconnect(); observer = null; }
    restore();
    const old = document.getElementById('kk-lang-notice');
    if (old) old.remove();
    document.documentElement.removeAttribute('data-lang');
    if (lang === 'fr' || isEn()) { document.documentElement.lang = isEn() ? 'en' : 'fr'; dict = null; return; }
    dict = await loadDict(lang);
    dict.key = pageKey();
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    walk(dict.map);
    notice(lang, dict.hasPage);
    startObs();
  }
  function set(lang) {
    if (lang !== 'fr' && lang !== 'fon' && lang !== 'yo') return;
    store.set(lang);
    apply(lang);
    window.dispatchEvent(new CustomEvent('kk-lang', { detail: lang }));
  }
  window.kkLang = { set, get: () => (store.get() === 'fon' || store.get() === 'yo' ? store.get() : 'fr'), labels: { fr: 'Français', fon: 'Fon', yo: 'Yorùbá' } };
  function suggest() {
    if (store.get() || isEn()) return;
    const nav = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']).map(l => String(l).toLowerCase());
    const hit = nav.find(l => /^(fon|yo)/.test(l));
    if (!hit) return;
    const lang = hit.startsWith('fon') ? 'fon' : 'yo';
    const bar = document.createElement('div');
    bar.id = 'kk-lang-suggest';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Langue');
    bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:60;max-width:30rem;margin:auto;padding:10px 12px;border:1px solid #cfe0da;border-radius:12px;background:#fff;color:#18323a;font-size:14px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;box-shadow:0 4px 16px rgba(0,0,0,.15)';
    const msg = document.createElement('span');
    msg.textContent = lang === 'fon' ? 'Cette page existe en fon.' : 'Cette page existe en yoruba.';
    const yes = document.createElement('button');
    yes.type = 'button'; yes.textContent = lang === 'fon' ? 'Afficher en fon' : 'Afficher en yoruba';
    const no = document.createElement('button');
    no.type = 'button'; no.textContent = 'Non merci';
    [yes, no].forEach(b => { b.style.cssText = 'padding:6px 10px;border:1px solid #0d2b36;border-radius:8px;background:#fff;font-weight:700'; });
    yes.addEventListener('click', () => { bar.remove(); set(lang); });
    no.addEventListener('click', () => { bar.remove(); store.set('fr'); });
    bar.append(msg, yes, no);
    document.body.appendChild(bar);
  }
  function start() {
    const saved = store.get();
    // Attendre l'hydratation React avant de modifier le DOM.
    setTimeout(() => { if (saved === 'fon' || saved === 'yo') { current = saved; if (!isEn()) apply(saved); } else suggest(); }, 1200);
  }
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
