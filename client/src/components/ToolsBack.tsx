import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { useToolsOnly } from "@/components/ToolsOnly";
const titles: Record<string, [string, string]> = { "pilotage-qualite": ["Pilotage et qualité", "Outils"], "listes-de-controle": ["Listes de contrôle", "Outils"], "quality-oversight": ["Oversight and quality", "Tools"], checklists: ["Checklists", "Tools"] };
export function ToolsBack({ lang }: { lang: "fr" | "en" }) {
  const only = useToolsOnly();
  if (only === undefined) return null;
  const t = titles[only];
  return <div className="container pt-6"><Link href={lang === "fr" ? "/fr/outils" : "/en/tools"} className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#17419c] underline"><ArrowLeft size={16} aria-hidden="true" />{lang === "fr" ? "Tous les outils" : "All tools"}</Link>{t && <h1 className="mt-2 font-serif text-3xl font-bold text-[#0d2b36]">{t[0]}</h1>}</div>;
}
