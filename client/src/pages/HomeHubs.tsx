import { ClinicalShell } from "@/components/ClinicalShell";
import { Link } from "wouter";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { Collapsible, StudioJourney, useScrollReveal } from "@/components/HomeMotion";
import { LevelPath, Bento, Passport } from "@/components/HomeLevels";
import { IllustratedPrimer } from "@/components/IllustratedPrimer";
import { LibrarySection, PlatformSection, TrustSection, StartSection, OrientationSection, SiteOverviewSection } from "@/pages/Home";
import "@/styles/editorial.css";
import "@/styles/kl-home.css";

export const hubs = [
  { slug: "apprendre", title: "Je veux apprendre", text: "Parcours par niveau, carnet méthodologique, progression sur cet appareil.", h1: "Apprendre, niveau par niveau." },
  { slug: "orienter", title: "J'ai une situation ou une question", text: "Dites ce qui vous amène : le site vous montre les bonnes portes d'entrée.", h1: "Trouver la bonne porte d'entrée." },
  { slug: "concevoir", title: "Je prépare ou je vérifie un essai", text: "L'atelier en 13 étapes, ce qui marche aujourd'hui, ce qui arrive.", h1: "Concevoir un essai, étape par étape." },
  { slug: "explorer", title: "Je cherche un module, un outil, un document", text: "Les briques méthodologiques et le plan des quatre rubriques.", h1: "Explorer les modules et les rubriques." },
  { slug: "confiance", title: "Je veux savoir si je peux m'y fier", text: "Les sources d'abord, les limites aussi. Puis commencer par une vraie question.", h1: "Sources d'abord, limites aussi." },
];

export function HubCards() {
  return <section className="container cn-paths" id="intentions" aria-labelledby="cn-intent-title">
    <div className="cn-section-heading"><div><p className="cn-eyebrow">Que voulez-vous faire ?</p><h2 id="cn-intent-title">Choisissez ce qui vous correspond.</h2></div><p>Un clic, et vous entrez directement dans ce que vous cherchez.</p></div>
    <div className="cn-path-grid">{hubs.map((h, i) => <Link key={h.slug} href={`/fr/parcours/${h.slug}`} className="cn-path-card"><div className="cn-path-top"><span>0{i + 1}</span></div><h3>{h.title}</h3><p>{h.text}</p><span className="cn-card-action">Ouvrir<ArrowRight size={17} aria-hidden="true" /></span></Link>)}</div>
  </section>;
}

function Hub({ slug, children }: { slug: string; children: React.ReactNode }) {
  useScrollReveal();
  const h = hubs.find(x => x.slug === slug)!;
  return <ClinicalShell>
    <div className="cn-editorial">
      <section className="container cn-start-section" style={{ paddingBottom: 8 }}>
        <p className="cn-eyebrow"><Link href="/" className="cn-action-text"><ArrowLeft size={15} aria-hidden="true" /> Accueil</Link></p>
        <h1 style={{ marginTop: 8 }}>{h.title}</h1><p>{h.h1}</p>
      </section>
      {children}
      <section className="container cn-paths" aria-label="Autres entrées"><div className="cn-path-grid">{hubs.filter(x => x.slug !== slug).map(x => <Link key={x.slug} href={`/fr/parcours/${x.slug}`} className="cn-path-card"><h3>{x.title}</h3><span className="cn-card-action">Ouvrir<ArrowRight size={17} aria-hidden="true" /></span></Link>)}</div><p style={{ marginTop: 16 }}><Link className="cn-action-text" href="/">← Retour à l'accueil</Link></p></section>
    </div>
  </ClinicalShell>;
}

export function HubApprendre() { return <Hub slug="apprendre"><LevelPath /><Passport /><Collapsible id="cn-primer-block" targetId="cn-primer-title" eyebrow="Le carnet méthodologique" title="Leçons, glossaire et auto-test" hint="Quatre leçons illustrées, termes clés et une question de compréhension. Cliquez pour déplier."><IllustratedPrimer /></Collapsible></Hub>; }
export function HubOrienter() { return <Hub slug="orienter"><OrientationSection /><Bento /></Hub>; }
export function HubConcevoir() { return <Hub slug="concevoir"><StudioJourney lang="fr" /><PlatformSection /></Hub>; }
export function HubExplorer() { return <Hub slug="explorer"><LibrarySection /><SiteOverviewSection /></Hub>; }
export function HubConfiance() { return <Hub slug="confiance"><TrustSection /><StartSection /></Hub>; }
