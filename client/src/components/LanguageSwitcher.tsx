import { Languages } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { frToEnPath } from "@/lib/enRoutes";

type KkLang = { set: (l: string) => void; get: () => string };
function PickOtherLanguage() {
  const [value, setValue] = useState("fr");
  useEffect(() => {
    const read = () => { const k = (window as unknown as { kkLang?: KkLang }).kkLang; setValue(k ? k.get() : "fr"); };
    read();
    const t = window.setTimeout(read, 1500);
    window.addEventListener("kk-lang", read);
    return () => { window.clearTimeout(t); window.removeEventListener("kk-lang", read); };
  }, []);
  return <select value={value} aria-label="Langue : français, fon, yoruba" onChange={(e) => { const k = (window as unknown as { kkLang?: KkLang }).kkLang; setValue(e.target.value); if (k) k.set(e.target.value); }} className="min-h-10 rounded-lg border border-[#cfe0da] bg-transparent px-2 text-xs font-bold text-[#294d4b]">
    <option value="fr">Français</option>
    <option value="fon">Fon</option>
    <option value="yo">Yorùbá</option>
  </select>;
}

export function LanguageSwitcher() {
  const [location] = useLocation();
  const target = frToEnPath(location) ?? "/en";
  const isEn = location === "/en" || location.startsWith("/en/");
  return <>{isEn ? null : <PickOtherLanguage />}<Link href={target} hrefLang="en" lang="en" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#cfe0da] px-3 py-2 text-xs font-bold text-[#294d4b] no-underline hover:bg-[#e7f3ed]" aria-label="Read this site in English"><Languages className="h-4 w-4" aria-hidden="true" /><span className="hidden min-[380px]:inline">English</span></Link></>;
}
