import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { ArrowUp, Clock, ListTree, X } from "lucide-react";
import { readPassport } from "@/lib/passport";

type Item = { id: string; text: string };
const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);

// Page kit: "on this page" panel with scroll-spy, reading time, "already visited" marks (from the local passport), back to top.
// Everything runs in the browser, nothing is sent anywhere.
export function PageKit() {
  const [location] = useLocation();
  const fr = !location.startsWith("/en");
  const [items, setItems] = useState<Item[]>([]);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const seg = location.replace(/^\/(fr|en)\//, "").split("/")[0];
    const group = ["sources", "limites", "limits", "campus"].includes(seg) ? "doc" : "";
    if (group) document.body.setAttribute("data-kl-doc", seg); else document.body.removeAttribute("data-kl-doc");
    return () => document.body.removeAttribute("data-kl-doc");
  }, [location]);

  useEffect(() => {
    setOpen(false); setItems([]); setActive("");
    const t = window.setTimeout(() => {
      const main = document.getElementById("main-content"); if (!main) return;
      const used = new Set<string>();
      const hs = Array.from(main.querySelectorAll<HTMLElement>("h2")).filter((h) => (h.textContent ?? "").trim().length > 2 && !h.closest("[role=dialog],nav,details,aside,footer"));
      const list: Item[] = hs.map((h) => { let id = h.id || slug(h.textContent ?? "") || "section"; while (used.has(id)) id += "-b"; used.add(id); if (!h.id) h.id = id; h.style.scrollMarginTop = "96px"; return { id, text: (h.textContent ?? "").trim() }; });
      setItems(list.length >= 3 && list.length <= 18 ? list : []);
      // reading time chip under the first h1
      const h1 = main.querySelector("h1");
      if (h1 && !main.querySelector(".kl-read") && Math.round(((main.innerText || "").split(/\s+/).length) / 220) >= 2 && !location.startsWith("/fr/concevoir") && !location.startsWith("/en/trial")) {
        const words = (main.innerText || "").split(/\s+/).length; const min = Math.round(words / 220);
        const chip = document.createElement("p"); chip.className = "kl-read"; chip.textContent = `${fr ? "Lecture d'environ" : "About"} ${min} min${fr ? "" : " read"}`; h1.insertAdjacentElement("afterend", chip);
      }
      // visited marks
      const seen = new Set(readPassport()); const here = location.replace(/\/+$/, "");
      main.querySelectorAll<HTMLAnchorElement>("a[href^='/fr/'],a[href^='/en/']").forEach((a) => {
        const p = (a.getAttribute("href") || "").split(/[?#]/)[0].replace(/\/+$/, "");
        if (!p || p === here || !seen.has(p) || a.querySelector(".kl-seen") || a.closest("nav,footer,header")) return;
        const s = document.createElement("span"); s.className = "kl-seen"; s.textContent = fr ? "Déjà consulté" : "Visited"; a.appendChild(s);
      });
    }, 900);
    return () => window.clearTimeout(t);
  }, [location, fr]);

  useEffect(() => {
    if (!items.length) return;
    const io = new IntersectionObserver((es) => { const v = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]; if (v) setActive(v.target.id); }, { rootMargin: "-90px 0px -65% 0px" });
    items.forEach((i) => { const el = document.getElementById(i.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [items]);

  useEffect(() => { const f = () => setShowTop(window.scrollY > 900); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [open]);

  const go = (id: string) => { const el = document.getElementById(id); if (!el) return; const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); el.setAttribute("tabindex", "-1"); (el as HTMLElement).focus({ preventScroll: true }); setOpen(false); };
  return <>
    {items.length > 0 && <div className="kl-toc">
      <button ref={btn} type="button" className="kl-toc-btn" aria-expanded={open} aria-controls="kl-toc-panel" onClick={() => setOpen((o) => !o)}><ListTree size={16} aria-hidden="true" />{fr ? "Sur cette page" : "On this page"}</button>
      {open && <nav id="kl-toc-panel" className="kl-toc-panel" aria-label={fr ? "Sur cette page" : "On this page"}>
        <div className="kl-toc-head"><strong>{fr ? "Sur cette page" : "On this page"}</strong><button type="button" onClick={() => { setOpen(false); btn.current?.focus(); }} aria-label={fr ? "Fermer" : "Close"}><X size={16} aria-hidden="true" /></button></div>
        <ol>{items.map((i) => <li key={i.id}><a href={`#${i.id}`} aria-current={active === i.id ? "true" : undefined} onClick={(e) => { e.preventDefault(); go(i.id); }}>{i.text}</a></li>)}</ol></nav>}
    </div>}
    {showTop && <button type="button" className="kl-top" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })} aria-label={fr ? "Retour en haut" : "Back to top"}><ArrowUp size={18} aria-hidden="true" /></button>}
    <span hidden><Clock /></span>
  </>;
}
