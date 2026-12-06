import { useEffect } from "react";
import { useLocation } from "wouter";

// Pages longues sur téléphone : les sections au-delà des deux premières sont repliées derrière un bouton.
// Rien n'est retiré : le contenu reste dans la page, le bouton (ou un lien du sommaire) le rouvre.
// Sans JavaScript, tout reste visible. À l'impression, tout est déplié (voir kl-home.css).
const KEEP = 2;
const MIN_SECTIONS = 4;
const SKIP = /\/(confidentialite|privacy|mentions-legales|conditions|terms|mes-donnees|probleme|problem|concevoir-un-essai|trial-design)(\/|$)/;

function setOpen(h: HTMLElement, open: boolean) {
  const id = h.dataset.klSec!;
  document.querySelectorAll<HTMLElement>(`[data-kl-body="${id}"]`).forEach(n => { n.hidden = !open; });
  const b = document.querySelector<HTMLButtonElement>(`button[data-kl-btn="${id}"]`);
  if (b) { b.setAttribute("aria-expanded", String(open)); const en = /^\/en(\/|$)/.test(window.location.pathname); b.textContent = open ? (en ? "Hide this section" : "Masquer cette section") : (en ? "Show this section" : "Afficher cette section"); }
}

function fold() {
  if (!window.matchMedia("(max-width:767px)").matches) return;
  const main = document.getElementById("main-content");
  if (!main || SKIP.test(window.location.pathname)) return;
  const hs = Array.from(main.querySelectorAll<HTMLElement>("h2")).filter(h => !h.closest("header,footer,nav,aside,details,[role=dialog],.sr-only") && !h.classList.contains("sr-only") && (h.textContent ?? "").trim().length > 2 && !h.dataset.klSec);
  if (hs.length + main.querySelectorAll("[data-kl-sec]").length < MIN_SECTIONS) return;
  let n = main.querySelectorAll("[data-kl-sec]").length;
  hs.forEach((h, i) => {
    const sec = h.closest("section");
    if (!sec || !main.contains(sec)) return;
    let node: HTMLElement = h;
    while (node.parentElement && node.parentElement !== sec && !node.parentElement.classList.contains("container")) node = node.parentElement;
    const parent = node.parentElement; if (!parent) return;
    const body: HTMLElement[] = []; for (let s = node.nextElementSibling; s; s = s.nextElementSibling) { if (s.tagName === "H2" || s.querySelector("h2")) break; if (s instanceof HTMLElement && !s.hasAttribute("data-kl-btn-wrap")) body.push(s); }
    if (body.length === 0) return;
    n += 1; const idx = n;
    if (idx <= KEEP) { h.dataset.klSec = `keep${idx}`; return; }
    const id = `s${idx}`; h.dataset.klSec = id;
    body.forEach(b => { b.dataset.klBody = id; });
    const wrap = document.createElement("p"); wrap.setAttribute("data-kl-btn-wrap", "1"); wrap.className = "kl-sec-wrap";
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "kl-sec-btn"; btn.dataset.klBtn = id; btn.setAttribute("aria-controls", "");
    btn.addEventListener("click", () => setOpen(h, btn.getAttribute("aria-expanded") !== "true"));
    wrap.appendChild(btn); node.insertAdjacentElement("afterend", wrap);
    setOpen(h, false);
  });
}

function openFor(target: Element | null) {
  const el = target?.closest?.("[data-kl-body]") as HTMLElement | null; if (!el) return;
  const h = document.querySelector<HTMLElement>(`[data-kl-sec="${el.dataset.klBody}"]`); if (h) { setOpen(h, true); return; }
  const b = document.querySelector<HTMLButtonElement>(`button[data-kl-btn="${el.dataset.klBody}"]`); if (b && b.getAttribute("aria-expanded") !== "true") b.click();
}

// Listes très longues (ressources, métiers) : on garde les premiers éléments visibles, les suivants se déplient. Rien n'est retiré.
const KEEP_ITEMS = 4;
let tallN = 0;
function foldTall() {
  if (!window.matchMedia("(max-width:767px)").matches) return;
  const main = document.getElementById("main-content");
  if (!main || SKIP.test(window.location.pathname)) return;
  const en = /^\/en(\/|$)/.test(window.location.pathname);
  const cands = Array.from(main.querySelectorAll<HTMLElement>("div,ul,ol,section,dl")).filter(e => !e.closest("[data-kl-body],[hidden],details,nav,header,footer,aside,[role=dialog]") && !e.dataset.klTall && Array.from(e.children).filter(k => k.getBoundingClientRect().height > 0).length >= KEEP_ITEMS + 2 && e.getBoundingClientRect().height > 1500);
  const deepest = cands.filter(e => !cands.some(o => o !== e && e.contains(o)));
  deepest.forEach(e => {
    e.dataset.klTall = "1";
    const kids = Array.from(e.children).filter((k): k is HTMLElement => k instanceof HTMLElement && !k.hasAttribute("data-kl-btn-wrap") && k.getBoundingClientRect().height > 0);
    const rest = kids.slice(KEEP_ITEMS); if (rest.length < 2) return;
    tallN += 1; const id = `t${tallN}`;
    rest.forEach(k => { k.dataset.klBody = id; k.hidden = true; });
    const wrap = document.createElement("div"); wrap.setAttribute("data-kl-btn-wrap", "1"); wrap.className = "kl-sec-wrap";
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "kl-sec-btn"; btn.dataset.klBtn = id; btn.setAttribute("aria-expanded", "false");
    const label = (o: boolean) => en ? (o ? "Show fewer" : `Show ${rest.length} more`) : (o ? "Afficher moins" : `Afficher les ${rest.length} suivants`);
    btn.textContent = label(false);
    btn.addEventListener("click", () => { const o = btn.getAttribute("aria-expanded") !== "true"; rest.forEach(k => { k.hidden = !o; }); btn.setAttribute("aria-expanded", String(o)); btn.textContent = label(o); });
    wrap.appendChild(btn); e.insertAdjacentElement("afterend", wrap);
  });
}

export function SectionFold() {
  const [loc] = useLocation();
  useEffect(() => {
    let timer = 0;
    const onInput = () => document.querySelectorAll<HTMLButtonElement>("button[data-kl-btn^=t][aria-expanded=false]").forEach(b => b.click());
    const run = () => { window.clearTimeout(timer); timer = window.setTimeout(() => { fold(); foldTall(); }, 450); };
    const obs = new MutationObserver(run); obs.observe(document.body, { childList: true, subtree: true });
    run();
    const stop = window.setTimeout(() => obs.disconnect(), 9000);
    const onClick = (e: MouseEvent) => { const tb = (e.target as HTMLElement).closest?.("#main-content button:not(.kl-sec-btn)"); if (tb) window.setTimeout(onInput, 0); const a = (e.target as HTMLElement).closest?.("a[href*='#']") as HTMLAnchorElement | null; if (!a) return; const hash = a.hash; if (hash.length > 1) { try { openFor(document.getElementById(decodeURIComponent(hash.slice(1)))); } catch { /* ignore */ } } };
    const onHash = () => { const hash = window.location.hash; if (hash.length > 1) openFor(document.getElementById(decodeURIComponent(hash.slice(1)))); };
    document.addEventListener("input", onInput, true); document.addEventListener("click", onClick, true); window.addEventListener("hashchange", onHash);
    const beforePrint = () => document.querySelectorAll<HTMLElement>("[data-kl-body]").forEach(n => { n.hidden = false; });
    window.addEventListener("beforeprint", beforePrint);
    return () => { obs.disconnect(); window.clearTimeout(timer); window.clearTimeout(stop); document.removeEventListener("input", onInput, true); document.removeEventListener("click", onClick, true); window.removeEventListener("hashchange", onHash); window.removeEventListener("beforeprint", beforePrint); };
  }, [loc]);
  return null;
}
