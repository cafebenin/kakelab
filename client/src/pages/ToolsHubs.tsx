import type React from "react";
import { lazy } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { ClinicalShell } from "@/components/ClinicalShell";
import { EnShell, useEnglishMeta } from "@/pages/EnglishPages";
import { ToolsOnlyCtx } from "@/components/ToolsOnly";
import { toolItems } from "@/lib/toolItems";
import "@/styles/editorial.css";
import "@/styles/kl-home.css";

const ToolsPage = lazy(() => import("@/pages/ToolsPage"));
const ToolsPageEn = lazy(() => import("@/pages/en/ToolsPageEn"));

function Cards({ lang }: { lang: "fr" | "en" }) {
  return <div className="cn-path-grid kl-stack">{toolItems.map((t, i) => <Link key={t.fr} href={lang === "fr" ? `/fr/outils/${t.fr}` : `/en/tools/${t.en}`} className="cn-path-card"><div className="cn-path-top"><span>{lang === "fr" ? t.frGroup : t.enGroup}</span></div><h3>{lang === "fr" ? t.frTitle : t.enTitle}</h3><p>{lang === "fr" ? t.frText : t.enText}</p><span className="cn-card-action">{lang === "fr" ? "Ouvrir" : "Open"}<ArrowRight size={17} aria-hidden="true" /></span></Link>)}</div>;
}

export function ToolsHubFr() {
  return <ClinicalShell><div className="cn-editorial"><section className="container cn-start-section" style={{ paddingBottom: 8 }}>
    <p className="cn-eyebrow">Outils pratiques</p><h1 style={{ marginTop: 8 }}>Des calculs transparents, jamais des décisions cachées.</h1>
    <p>Les outils calculent ou structurent uniquement les données saisies. Les paramètres et décisions restent à vérifier dans le protocole et les procédures applicables. Choisissez ce que vous voulez faire.</p></section>
    <section className="container cn-paths" aria-label="Outils par besoin"><Cards lang="fr" /></section>
    <section className="container cn-start-section"><p><strong>Limite importante.</strong> Un résultat calculé, une liste d’actions ou un calendrier de repères ne crée pas une autorisation, ne confirme pas une conformité et ne remplace jamais la fenêtre, la procédure ou le calendrier définis pour l’étude.</p></section></div></ClinicalShell>;
}
export function ToolsHubEn() {
  useEnglishMeta("tools", "Practical tools", "Transparent calculators and checklists for clinical research, running in your browser with no data sent. Pick the one you need.");
  return <EnShell current="tools"><div className="cn-editorial"><section className="container cn-start-section" style={{ paddingBottom: 8 }}>
    <p className="cn-eyebrow">Practical tools</p><h1 style={{ marginTop: 8 }}>Transparent calculations, never hidden decisions.</h1>
    <p>The tools only calculate or structure the data you enter. Parameters and decisions stay to be checked in the protocol and the applicable procedures. Pick what you want to do.</p></section>
    <section className="container cn-paths" aria-label="Tools by need"><Cards lang="en" /></section>
    <section className="container cn-start-section"><p><strong>Important limit.</strong> A calculated result, an action list or a landmark calendar creates no authorisation, confirms no compliance and never replaces the window, procedure or calendar defined for the study.</p></section></div></EnShell>;
}
const SubFr = (k: string) => () => <ToolsOnlyCtx.Provider value={k}><ToolsPage /></ToolsOnlyCtx.Provider>;
const SubEn = (k: string) => () => <ToolsOnlyCtx.Provider value={k}><ToolsPageEn /></ToolsOnlyCtx.Provider>;
export { toolItems };
export const toolSubFr: Record<string, () => React.JSX.Element> = Object.fromEntries(toolItems.map(t => [t.fr, SubFr(t.fr)]));
export const toolSubEn: Record<string, () => React.JSX.Element> = Object.fromEntries(toolItems.map(t => [t.en, SubEn(t.en)]));
