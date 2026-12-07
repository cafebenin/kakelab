// Mapping between French and English pages. Kept small: it is used by the language switcher on every page.
export const enRoutes: Record<string, { en: string; fr: string }> = {
  status: { en: "/en/status", fr: "/fr/statut-et-versions" },
  method: { en: "/en/method", fr: "/fr/methode-editoriale" },
  cite: { en: "/en/how-to-cite", fr: "/fr/comment-citer" },
  sources: { en: "/en/sources", fr: "/fr/sources" },
  limits: { en: "/en/limits", fr: "/fr/limites" },
  privacy: { en: "/en/privacy", fr: "/fr/confidentialite" },
  terms: { en: "/en/terms", fr: "/fr/conditions" },
  how: { en: "/en/how-it-works", fr: "/fr/comment-ca-marche" },
  about: { en: "/en/about", fr: "/fr/a-propos" },
  tool_visit_window: { en: "/en/tools/visit-window", fr: "/fr/outils/fenetre-de-visite" },
  tool_landmark_calendar: { en: "/en/tools/landmark-calendar", fr: "/fr/outils/calendrier-reperes" },
  tool_monitoring: { en: "/en/tools/monitoring", fr: "/fr/outils/monitoring" },
  tool_activation_closeout: { en: "/en/tools/activation-closeout", fr: "/fr/outils/activation-cloture" },
  tool_checklists: { en: "/en/tools/checklists", fr: "/fr/outils/listes-de-controle" },
  tool_capa: { en: "/en/tools/capa", fr: "/fr/outils/capa" },
  tool_action_tracker: { en: "/en/tools/action-tracker", fr: "/fr/outils/suivi-actions" },
  tool_quality_oversight: { en: "/en/tools/quality-oversight", fr: "/fr/outils/pilotage-qualite" },
  campus_path: { en: "/en/campus/path", fr: "/fr/campus/parcours" },
  campus_case_awa: { en: "/en/campus/case-awa", fr: "/fr/campus/cas-awa" },
  campus_rules: { en: "/en/campus/rules", fr: "/fr/campus/regles" },
  west_structures: { en: "/en/west-africa/structures", fr: "/fr/afrique-ouest/structures" },
  west_languages: { en: "/en/west-africa/languages", fr: "/fr/afrique-ouest/langues" },
  west_dossier: { en: "/en/west-africa/dossier", fr: "/fr/afrique-ouest/dossier" },
  west_checks: { en: "/en/west-africa/checks", fr: "/fr/afrique-ouest/verifications" },
  contact: { en: "/en/contact", fr: "/fr/contact" },
  author: { en: "/en/author", fr: "/fr/auteur" },
  tools: { en: "/en/tools", fr: "/fr/outils" },
  learning: { en: "/en/training", fr: "/fr/formation" },
  campus: { en: "/en/campus", fr: "/fr/campus" },
  glossary: { en: "/en/glossary", fr: "/fr/ressources" },
  standards: { en: "/en/trial-standards", fr: "/fr/referentiels-essais" },
  scenarios: { en: "/en/scenarios", fr: "/fr/scenarios" },
  modules: { en: "/en/modules", fr: "/fr/modules" },
  roles: { en: "/en/roles", fr: "/fr/campus/roles" },
  quiz: { en: "/en/practice-quiz", fr: "/fr/entrainement" },
  workshops: { en: "/en/campus-workshops", fr: "/fr/campus/ateliers" },
  design: { en: "/en/trial-design", fr: "/fr/concevoir-un-essai" },
  westafrica: { en: "/en/west-africa", fr: "/fr/afrique-ouest" },
  trialtools: { en: "/en/trial-design-tools", fr: "/fr/concevoir-un-essai/outils" },
  extended: { en: "/en/extended-tools", fr: "/fr/outils-etendus" },
  templates: { en: "/en/templates", fr: "/fr/modeles" },
  watch: { en: "/en/watch", fr: "/fr/veille" },
  problem: { en: "/en/problem", fr: "/fr/probleme" },
  dataregister: { en: "/en/data-register", fr: "/fr/registre-donnees" },
  datareuse: { en: "/en/data-reuse", fr: "/fr/collecte-reutilisation" },
  ip: { en: "/en/intellectual-property", fr: "/fr/propriete-intellectuelle" },
  retention: { en: "/en/retention-security", fr: "/fr/conservation-securite" },
  home: { en: "/en", fr: "/" },
  install: { en: "/en/install", fr: "/fr/installer" },
  updatekit: { en: "/en/update-kit", fr: "/fr/mise-a-jour" },
};

export function frToEnPath(path: string): string | null {
  const clean = path.replace(/\/$/, "") || "/";
  const hit = Object.values(enRoutes).find(r => r.fr === clean);
  if (!hit && clean === "/fr/explorer") return "/en/scenarios";
  if (!hit && clean.startsWith("/fr/modules/")) return `/en${clean.slice(3)}`;
  if (!hit && clean.startsWith("/fr/modeles/")) return `/en/templates/${clean.slice(12)}`;
  return hit ? hit.en : null;
}
export function enToFrPath(path: string): string | null {
  const clean = path.replace(/\/$/, "") || "/";
  const hit = Object.values(enRoutes).find(r => r.en === clean);
  if (!hit && clean.startsWith("/en/modules/")) return `/fr${clean.slice(3)}`;
  if (!hit && clean.startsWith("/en/templates/")) return `/fr/modeles/${clean.slice(14)}`;
  return hit ? hit.fr : null;
}

