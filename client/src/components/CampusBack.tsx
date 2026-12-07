import { Link } from "wouter";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useToolsOnly } from "@/components/ToolsOnly";
export const campusItems = [
  { fr: "parcours", en: "path", frTitle: "Construire un projet, de A à Z", enTitle: "Build a project, from A to Z", frText: "Le parcours étape par étape, avec votre progression sur cet appareil.", enText: "The step-by-step path, with your progress on this device." },
  { fr: "cas-awa", en: "case-awa", frTitle: "Le cas Awa", enTitle: "The case of Awa", frText: "De l’idée au dossier à faire relire, sur un cas fictif.", enText: "From the idea to the file to be reviewed, on a fictional case." },
  { fr: "regles", en: "rules", frTitle: "Règles du campus et aide", enTitle: "Campus rules and help", frText: "Ce que le campus est et n’est pas, et où aller si vous êtes perdu.", enText: "What the campus is and is not, and where to go if you are lost." },
];
export function CampusCards({ lang }: { lang: "fr" | "en" }) {
  return <section className="container pb-10" aria-label={lang === "fr" ? "Entrer dans le campus" : "Enter the campus"}><div className="grid gap-3 md:grid-cols-3">{campusItems.map(c => <Link key={c.fr} href={lang === "fr" ? `/fr/campus/${c.fr}` : `/en/campus/${c.en}`} className="block rounded-2xl border border-[#dbe8e3] bg-white p-5 shadow-sm"><h2 className="font-serif text-xl font-bold text-[#143c41]">{lang === "fr" ? c.frTitle : c.enTitle}</h2><p className="mt-2 text-sm leading-6 text-[#4d6661]">{lang === "fr" ? c.frText : c.enText}</p><span className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#17419c]">{lang === "fr" ? "Ouvrir" : "Open"}<ArrowRight className="h-4 w-4" aria-hidden="true" /></span></Link>)}</div></section>;
}
export function CampusBack({ lang }: { lang: "fr" | "en" }) {
  const only = useToolsOnly();
  const it = campusItems.find(c => c.fr === only || c.en === only);
  if (!it) return null;
  return <div className="container pt-6"><Link href={lang === "fr" ? "/fr/campus" : "/en/campus"} className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#17419c] underline"><ArrowLeft size={16} aria-hidden="true" />{lang === "fr" ? "Retour au campus" : "Back to the campus"}</Link><h1 className="mt-2 font-serif text-3xl font-bold text-[#0d2b36]">{lang === "fr" ? it.frTitle : it.enTitle}</h1></div>;
}
