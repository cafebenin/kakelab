import { Link } from "wouter";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useToolsOnly } from "@/components/ToolsOnly";
export type SubItem = { fr: string; en: string; frTitle: string; enTitle: string; frText: string; enText: string };
export type SubSet = { id: string; frHub: string; enHub: string; frBase: string; enBase: string; frBack: string; enBack: string; frLabel: string; enLabel: string; items: SubItem[] };
export const resourcesSet: SubSet = { id: "resources", frHub: "/fr/ressources", enHub: "/fr/ressources", frBase: "/fr/ressources", enBase: "/fr/ressources", frBack: "Retour aux ressources", enBack: "Back to resources", frLabel: "Choisir une ressource", enLabel: "Choose a resource", items: [
  { fr: "catalogue", en: "catalogue", frTitle: "Trouver une ressource de travail", enTitle: "Find a working resource", frText: "Le catalogue transversal de guides et d’outils, avec recherche.", enText: "The cross-cutting catalogue of guides and tools, with search." },
  { fr: "sources-glossaire", en: "sources-glossaire", frTitle: "Sources et glossaire", enTitle: "Sources and glossary", frText: "Les sources initiales et le glossaire filtrable par rôle.", enText: "Initial sources and the glossary, filterable by role." },
  { fr: "fiches", en: "fiches", frTitle: "Fiches pratiques", enTitle: "Practical sheets", frText: "Les fiches de référence à consulter ou imprimer.", enText: "Reference sheets to read or print." },
] };
export const westSet: SubSet = { id: "west", frHub: "/fr/afrique-ouest", enHub: "/en/west-africa", frBase: "/fr/afrique-ouest", enBase: "/en/west-africa", frBack: "Retour Bénin et Afrique de l’Ouest", enBack: "Back to Benin and West Africa", frLabel: "Choisir un sujet", enLabel: "Choose a topic", items: [
  { fr: "structures", en: "structures", frTitle: "Qui sont les autorités et partenaires ?", enTitle: "Who are the authorities and partners?", frText: "Autorités et formation au Bénin, Afrique de l’Ouest et partenariats, avec ce qu’il faut vérifier avant de citer.", enText: "Authorities and training in Benin, West Africa and partnerships, with what to check before citing." },
  { fr: "langues", en: "languages", frTitle: "Expliquer dans les langues du Bénin", enTitle: "Explaining in the languages of Benin", frText: "Ressources de voix et de traduction, et leurs limites.", enText: "Voice and translation resources, and their limits." },
  { fr: "dossier", en: "dossier", frTitle: "Déposer un dossier éthique et données", enTitle: "Submitting an ethics and data file", frText: "Ce que disent les pages officielles sur le dépôt d’un dossier.", enText: "What the official pages say about submitting a file." },
  { fr: "verifications", en: "checks", frTitle: "Cinq vérifications avant de démarrer", enTitle: "Five checks before starting", frText: "Une liste concrète pour démarrer un projet.", enText: "A concrete list for starting a project." },
] };
export function SubCards({ set, lang }: { set: SubSet; lang: "fr" | "en" }) {
  return <section className="container pb-10" aria-label={lang === "fr" ? set.frLabel : set.enLabel}><div className="grid gap-3 md:grid-cols-2">{set.items.map(c => <Link key={c.fr} href={lang === "fr" ? `${set.frBase}/${c.fr}` : `${set.enBase}/${c.en}`} className="block rounded-2xl border border-[#dbe8e3] bg-white p-5 shadow-sm"><h2 className="font-serif text-xl font-bold text-[#143c41]">{lang === "fr" ? c.frTitle : c.enTitle}</h2><p className="mt-2 text-sm leading-6 text-[#4d6661]">{lang === "fr" ? c.frText : c.enText}</p><span className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#17419c]">{lang === "fr" ? "Ouvrir" : "Open"}<ArrowRight className="h-4 w-4" aria-hidden="true" /></span></Link>)}</div></section>;
}
export function SubBack({ set, lang }: { set: SubSet; lang: "fr" | "en" }) {
  const only = useToolsOnly();
  const it = set.items.find(c => c.fr === only || c.en === only);
  if (!it) return null;
  return <div className="container pt-6"><Link href={lang === "fr" ? set.frHub : set.enHub} className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#17419c] underline"><ArrowLeft size={16} aria-hidden="true" />{lang === "fr" ? set.frBack : set.enBack}</Link><h1 className="mt-2 font-serif text-3xl font-bold text-[#0d2b36]">{lang === "fr" ? it.frTitle : it.enTitle}</h1></div>;
}
export const useSubOnly = (set: SubSet) => { const o = useToolsOnly(); return set.items.some(c => c.fr === o || c.en === o) ? o : undefined; };
