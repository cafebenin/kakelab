import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, BookOpenCheck, Calculator, ClipboardCheck, Compass, FileText, GraduationCap, Layers, Library, RotateCcw, Scale, ShieldCheck, Sparkles, Wrench } from "lucide-react";
import { readPassport, resetPassport } from "@/lib/passport";

type Step = { href: string; label: string; hint: string };
const LEVELS: { id: string; name: string; sub: string; steps: Step[] }[] = [
  { id: "decouvrir", name: "Je découvre", sub: "Premiers repères, sans jargon", steps: [
    { href: "/fr/campus", label: "Entrer au campus", hint: "Parcours par niveau" },
    { href: "/fr/formation", label: "Lire le guide", hint: "Notions et vocabulaire" },
    { href: "/fr/entrainement", label: "Me tester", hint: "Questions de compréhension" },
    { href: "/fr/limites", label: "Connaître les limites", hint: "Ce que le site ne fait pas" } ] },
  { id: "pratiquer", name: "Je pratique", sub: "Travailler sur un cas concret", steps: [
    { href: "/fr/probleme", label: "Poser mon problème", hint: "Situation de terrain" },
    { href: "/fr/scenarios", label: "Parcourir les scénarios", hint: "Cas abstraits, sans données patient" },
    { href: "/fr/modules", label: "Ouvrir un module", hint: "Briques méthodologiques" },
    { href: "/fr/outils", label: "Utiliser un outil", hint: "Calculs et listes de contrôle" } ] },
  { id: "piloter", name: "Je pilote", sub: "Structurer, vérifier, documenter", steps: [
    { href: "/fr/concevoir-un-essai", label: "Concevoir l'essai", hint: "13 étapes, 4 phases" },
    { href: "/fr/auditer-un-essai", label: "Auditer la cohérence", hint: "Revue avant relecture" },
    { href: "/fr/referentiels-essais", label: "Consulter les référentiels", hint: "Sources et dates" },
    { href: "/fr/sources", label: "Vérifier les sources", hint: "Traçabilité" } ] },
];

export function LevelPath() {
  const [lv, setLv] = useState(() => { try { return localStorage.getItem("kl-level") || "decouvrir"; } catch { return "decouvrir"; } });
  const cur = LEVELS.find((l) => l.id === lv) ?? LEVELS[0];
  const pick = (id: string) => { setLv(id); try { localStorage.setItem("kl-level", id); } catch { /* storage unavailable */ } };
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault(); const n = (i + (e.key === "ArrowRight" ? 1 : LEVELS.length - 1)) % LEVELS.length; pick(LEVELS[n].id); refs.current[n]?.focus();
  };
  return <section className="container kl-levels" aria-labelledby="kl-levels-title">
    <div className="cn-section-heading"><div><p className="cn-eyebrow">Votre parcours</p><h2 id="kl-levels-title">Où en êtes-vous aujourd'hui ?</h2></div><p>Choisissez un niveau. Le site vous propose quatre étapes, dans l'ordre. Votre choix reste sur cet appareil.</p></div>
    <div className="kl-tabs" role="tablist" aria-label="Niveau">
      {LEVELS.map((l, i) => <button key={l.id} ref={(el) => { refs.current[i] = el; }} role="tab" id={`kl-tab-${l.id}`} aria-selected={lv === l.id} aria-controls="kl-panel" tabIndex={lv === l.id ? 0 : -1} onClick={() => pick(l.id)} onKeyDown={(e) => onKey(e, i)} className="kl-tab"><strong>{l.name}</strong><span>{l.sub}</span></button>)}
    </div>
    <div id="kl-panel" role="tabpanel" aria-labelledby={`kl-tab-${cur.id}`} className="kl-steps" key={cur.id}>
      {cur.steps.map((s, i) => <Link key={s.href} href={s.href} className="kl-step" style={{ ["--i" as string]: i }}><span className="kl-step-n">{i + 1}</span><span className="kl-step-t"><strong>{s.label}</strong><small>{s.hint}</small></span><ArrowRight size={18} aria-hidden="true" /></Link>)}
    </div>
  </section>;
}

const TILES = [
  { href: "/fr/concevoir-un-essai", t: "Concevoir un essai", x: "13 étapes, aperçu en direct, export et lien de relecture local.", Icon: Wrench, big: true },
  { href: "/fr/outils", t: "Outils pratiques", x: "Effectif, calendrier, listes de contrôle.", Icon: Calculator },
  { href: "/fr/auditer-un-essai", t: "Audit de cohérence", x: "Repérer les écarts avant la relecture.", Icon: ClipboardCheck },
  { href: "/fr/scenarios", t: "Scénarios", x: "Cas abstraits pour s'entraîner.", Icon: Layers },
  { href: "/fr/modules", t: "Modules", x: "Briques méthodologiques sourcées.", Icon: Library, big: true },
  { href: "/fr/sources", t: "Sources", x: "Chaque repère renvoie à sa source.", Icon: FileText },
  { href: "/fr/limites", t: "Limites", x: "Ce que le site ne remplace pas.", Icon: Scale },
  { href: "/fr/campus", t: "Campus", x: "Apprendre par niveau.", Icon: GraduationCap },
];
export function Bento() {
  const onMove = (e: React.PointerEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`); e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`); };
  return <section className="container kl-bento-wrap" aria-labelledby="kl-bento-title">
    <div className="cn-section-heading"><div><p className="cn-eyebrow">La boîte à outils</p><h2 id="kl-bento-title">Tout est à un clic.</h2></div><p>Huit entrées, gratuites, sans compte. Aucune donnée patient.</p></div>
    <div className="kl-bento">{TILES.map(({ href, t, x, Icon, big }, i) => <Link key={href} href={href} onPointerMove={onMove} data-no-ico="" className={`kl-tile${big ? " kl-tile-big" : ""}`} style={{ ["--i" as string]: i }}><Icon size={22} aria-hidden="true" /><h3>{t}</h3><p>{x}</p><span className="kl-tile-go">Ouvrir <ArrowRight size={15} aria-hidden="true" /></span></Link>)}</div>
  </section>;
}

const AREAS: [string, string][] = [["modules", "Modules"], ["scenarios", "Scénarios"], ["outils", "Outils"], ["sources", "Sources"], ["campus", "Campus"], ["concevoir-un-essai", "Atelier"]];
export function Passport() {
  const [seen, setSeen] = useState<string[]>([]);
  useEffect(() => { const f = () => setSeen(readPassport()); f(); window.addEventListener("kl-passport", f); return () => window.removeEventListener("kl-passport", f); }, []);
  const fr = seen.filter((p) => p.startsWith("/fr/"));
  const per = AREAS.map(([k, n]) => ({ n, c: fr.filter((p) => p.startsWith(`/fr/${k}`)).length }));
  const R = 34, C = 2 * Math.PI * R, pct = Math.min(1, per.filter((a) => a.c > 0).length / per.length);
  return <section className="container kl-passport" aria-labelledby="kl-pass-title">
    <div className="kl-pass-card">
      <svg width="92" height="92" viewBox="0 0 92 92" role="img" aria-label={`${Math.round(pct * 100)} % des rubriques visitées`}><circle cx="46" cy="46" r={R} fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="8" /><circle cx="46" cy="46" r={R} fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} transform="rotate(-90 46 46)" className="kl-ring" /><text x="46" y="52" textAnchor="middle" className="kl-ring-t">{Math.round(pct * 100)}%</text></svg>
      <div className="kl-pass-body"><p className="cn-eyebrow"><Sparkles size={13} aria-hidden="true" /> Passeport de progression</p><h2 id="kl-pass-title">{fr.length === 0 ? "Votre parcours commence ici." : `${fr.length} page${fr.length > 1 ? "s" : ""} parcourue${fr.length > 1 ? "s" : ""}.`}</h2>
        <ul className="kl-pass-list">{per.map((a) => <li key={a.n} className={a.c ? "is-on" : ""}><span aria-hidden="true">{a.c ? "●" : "○"}</span>{a.n}<small>{a.c}</small></li>)}</ul>
        <p className="kl-pass-note"><ShieldCheck size={14} aria-hidden="true" /> Enregistré uniquement sur cet appareil, jamais envoyé. <button type="button" onClick={resetPassport}><RotateCcw size={13} aria-hidden="true" /> Effacer</button></p></div>
    </div>
  </section>;
}
export const _icons = [BookOpenCheck, Compass];
