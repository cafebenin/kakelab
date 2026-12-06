import { saveFile } from "@/lib/saveFile";
import { loadNotebook, saveNotebookSection } from "@/lib/notebook";
import { readMigrated } from "@/lib/storageKeys";
import { DraftBackup } from "@/components/DraftBackup";
import { ClinicalShell } from "@/components/ClinicalShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertTriangle, ArrowLeft, ArrowRight, BarChart3, BookOpenCheck, CheckCircle2, ClipboardCheck,
  Download, FlaskConical, GitBranch, Lightbulb, Save, ShieldCheck, Sparkles, Target, UsersRound,
} from "lucide-react";
import { Children, cloneElement, isValidElement, useEffect, useId, useMemo, useRef, useState } from "react";
import { Link } from "wouter";

type StudyState = {
  title: string;
  question: string;
  population: string;
  intervention: string;
  comparator: string;
  outcome: string;
  time: string;
  objective: string;
  design: string;
  endpointType: string;
  estimandStrategy: string;
  randomisation: string;
  blinding: string;
  alpha: string;
  power: string;
  pControl: string;
  pTreatment: string;
  meanDifference: string;
  sd: string;
  events: string;
  hazardRatio: string;
  attrition: string;
  clusters: string;
  clusterSize: string;
  icc: string;
  periods: string;
  sequenceNote: string;
  recruitmentCenters: string;
  monthlyPerCenter: string;
  followUp: string;
  visits: string;
  safety: string;
  quality: string;
  risks: string;
  analysis: string;
  missingData: string;
  references: string;
};

const initial: StudyState = {
  title: "", question: "", population: "", intervention: "", comparator: "", outcome: "", time: "",
  objective: "", design: "Groupes parallèles randomisés", endpointType: "Binaire", estimandStrategy: "À définir",
  randomisation: "Stratifiée", blinding: "Ouvert", alpha: "0.05", power: "0.80", pControl: "0.30", pTreatment: "0.50",
  meanDifference: "5", sd: "10", events: "100", hazardRatio: "0.75", attrition: "0.10", clusters: "10", clusterSize: "20", icc: "0.05",
  periods: "5", sequenceNote: "", recruitmentCenters: "5", monthlyPerCenter: "5", followUp: "12 mois", visits: "",
  safety: "", quality: "", risks: "", analysis: "", missingData: "", references: "",
};

const steps = [
  ["question", "Question", "Question scientifique et PICO(T)"],
  ["objective", "Objectifs", "Objectif principal, secondaires et hypothèses"],
  ["population", "Population", "Population cible et éligibilité"],
  ["intervention", "Intervention", "Intervention et comparateur"],
  ["outcome", "Endpoints", "Endpoint, temporalité et estimand"],
  ["design", "Design", "Design, randomisation et aveugle"],
  ["sample", "Effectif", "Hypothèses, calcul et sensibilité"],
  ["schedule", "Calendrier", "Visites, fenêtres et évaluations"],
  ["operations", "Opérations", "Centres, recrutement et charge"],
  ["statistics", "Statistiques", "Analyse, données manquantes et sensibilité"],
  ["quality", "Qualité", "CTQ, risques, QTL et monitoring"],
  ["protocol", "Protocole", "SPIRIT 2025, SAP et registration"],
  ["audit", "Audit", "Challenge, cohérence et score de préparation"],
] as const;

type StepId = typeof steps[number][0];

const spiritItems = [
  "Titre et identifiant du protocole", "Version et dates", "Rôles et responsabilités", "Résumé structuré",
  "Contexte et justification", "Bénéfices/risques", "Objectifs spécifiques", "Design d’étude",
  "Cadre et centres", "Population et critères d’éligibilité", "Interventions", "Stratégie d’adhérence",
  "Outcomes et méthodes de mesure", "Calendrier des évaluations", "Allocation et séquence", "Génération de la séquence",
  "Dissimulation de l’allocation", "Aveugle", "Taille d’échantillon", "Analyses statistiques principales",
  "Analyses secondaires", "Jeux d’analyse", "Données manquantes", "Analyses de sensibilité",
  "Analyses intermédiaires", "Règles d’arrêt", "Surveillance sécurité", "Éthique et consentement",
  "Confidentialité et gestion des données", "Accès aux données", "Gouvernance et financement",
  "Enregistrement et diffusion", "Amendements", "Plan de publication",
];

const consortItems = [
  "Titre identifiant l’essai randomisé", "Abstract structuré", "Registration", "Accès au protocole/SAP et données", "Financement et conflits d’intérêts",
  "Rôle des patients/public", "Design", "Sites et intervenants", "Randomisation", "Aveugle", "Intervention prévue", "Intervention effectivement délivrée",
  "Outcomes", "Mesure des outcomes", "Harms", "Participants analysés", "Méthodes statistiques", "Effets estimés", "Incertitude", "Analyse de sensibilité",
  "Manquants", "Déviations", "Pertes de suivi", "Concomitants", "Flow diagram", "Interprétation", "Limites", "Généralisabilité/contextualisation",
  "Open science", "Conclusion",
];

function normalCdfInverse(p: number) {
  const a = [-39.6968302866538, 220.946098424521, -275.928510446969, 138.357751867269, -30.6647980661472, 2.50662827745924];
  const b = [-54.4760987982241, 161.585836858041, -155.698979859887, 66.8013118877197, -13.2806815528857];
  const c = [-0.00778489400243029, -0.322396458041136, -2.40075827716184, -2.54973253934373, 4.37466414146497, 2.93816398269878];
  const d = [0.00778469570904146, 0.32246712907004, 2.445134137143, 3.75440866190742];
  const pl = 0.02425;
  const ph = 1 - pl;
  if (p <= 0 || p >= 1) return NaN;
  if (p < pl) {
    const q = Math.sqrt(-2 * Math.log(p));
    const numerator = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q) + c[5];
    const denominator = ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q) + 1;
    return numerator / denominator;
  }
  if (p > ph) {
    const q = Math.sqrt(-2 * Math.log(1 - p));
    const numerator = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q) + c[5];
    const denominator = ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q) + 1;
    return -(numerator / denominator);
  }
  const q = p - 0.5;
  const r = q * q;
  const numerator = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q;
  const denominator = ((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1;
  return numerator / denominator;
}

function binarySampleSize(p1: number, p2: number, alpha: number, power: number) {
  if ([p1, p2, alpha, power].some(v => !Number.isFinite(v)) || p1 <= 0 || p1 >= 1 || p2 <= 0 || p2 >= 1 || p1 === p2) return null;
  const zA = normalCdfInverse(1 - alpha / 2); const zB = normalCdfInverse(power); const pbar = (p1 + p2) / 2;
  const n = Math.pow(zA * Math.sqrt(2 * pbar * (1 - pbar)) + zB * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2)), 2) / Math.pow(p2 - p1, 2);
  return Math.ceil(n);
}

function continuousSampleSize(delta: number, sd: number, alpha: number, power: number) {
  if (![delta, sd, alpha, power].every(Number.isFinite) || delta <= 0 || sd <= 0) return null;
  const zA = normalCdfInverse(1 - alpha / 2); const zB = normalCdfInverse(power);
  return Math.ceil(2 * Math.pow((zA + zB) * sd / delta, 2));
}

function survivalEvents(hr: number, alpha: number, power: number) {
  if (![hr, alpha, power].every(Number.isFinite) || hr <= 0 || hr === 1) return null;
  const zA = normalCdfInverse(1 - alpha / 2); const zB = normalCdfInverse(power);
  return Math.ceil(Math.pow(zA + zB, 2) / Math.pow(Math.log(hr), 2));
}

function designEffect(m: number, icc: number) { return 1 + Math.max(0, m - 1) * Math.max(0, icc); }

function formatPct(v: number) { return `${(v * 100).toFixed(1)}%`; }

const PHASES: { id: string; label: string; why: string; keys: StepId[] }[] = [
  { id: "cadrer", label: "Cadrer", why: "Poser la question, l’objectif et la population avant tout calcul. Une question claire évite de refaire le protocole plus tard.", keys: ["question", "objective", "population"] },
  { id: "construire", label: "Construire", why: "Décrire ce que l’on compare, ce que l’on mesure, comment les groupes sont formés et combien de participants il faut. Les hypothèses restent visibles.", keys: ["intervention", "outcome", "design", "sample"] },
  { id: "planifier", label: "Planifier", why: "Traduire le design en visites, en recrutement réaliste et en plan d’analyse.", keys: ["schedule", "operations", "statistics"] },
  { id: "verifier", label: "Vérifier", why: "Relire la qualité, préparer le protocole et faire l’audit de cohérence. Le résultat reste un brouillon à faire valider.", keys: ["quality", "protocol", "audit"] },
];
const GUIDE: Record<StepId, string> = { question: "Quelle question de recherche voulez-vous poser, en PICO(T) ?", objective: "Que voulez-vous démontrer ?", population: "Qui est visé, et qui peut entrer dans l’essai ?", intervention: "Qu’allez-vous comparer, et comment suit-on les participants ?", outcome: "Quelle mesure répond à votre question, et quand ?", design: "Quel design répond à la question, et comment répartir les groupes ?", sample: "Combien de participants, avec quelles hypothèses ?", schedule: "Quand ont lieu les visites et les mesures ?", operations: "Le recrutement est-il réaliste dans chaque centre ?", statistics: "Comment les données seront-elles analysées ?", quality: "Quels risques menacent la qualité et la sécurité ?", protocol: "Où en est la préparation du protocole ?", audit: "Les éléments du protocole sont-ils cohérents entre eux ?" };
const STEP_FIELDS: Partial<Record<StepId, (keyof StudyState)[]>> = { question: ["title", "question", "population", "intervention", "comparator", "time"], objective: ["objective"], population: ["population", "quality", "risks"], intervention: ["intervention", "comparator", "followUp", "safety"], outcome: ["outcome", "endpointType", "time", "estimandStrategy"], design: ["design", "randomisation", "blinding"], sample: ["alpha", "power", "attrition", "pControl", "pTreatment"], schedule: ["followUp", "visits"], operations: ["recruitmentCenters", "monthlyPerCenter", "risks"], statistics: ["analysis", "missingData", "references"], quality: ["quality", "risks", "safety"] };
const LABELS: Partial<Record<keyof StudyState, string>> = { title: "Titre provisoire", question: "Question scientifique", population: "Population", intervention: "Intervention", comparator: "Comparateur", time: "Horizon temporel", objective: "Objectif principal", outcome: "Endpoint principal", endpointType: "Type d’endpoint", estimandStrategy: "Stratégie d’estimand", design: "Design", randomisation: "Randomisation", blinding: "Aveugle", alpha: "Alpha", power: "Puissance", attrition: "Attrition", pControl: "Risque contrôle", pTreatment: "Risque intervention", followUp: "Suivi", visits: "Visites et fenêtres", safety: "Sécurité", quality: "Qualité / critères d’inclusion", risks: "Risques / critères d’exclusion", recruitmentCenters: "Centres", monthlyPerCenter: "Patients / centre / mois", analysis: "Analyse principale", missingData: "Données manquantes", references: "Références / sensibilité" };
const TEMPLATES: Partial<Record<StepId, [keyof StudyState, string]>> = {
  question: ["question", "Chez [population], [intervention] comparée à [comparateur] modifie-t-elle [outcome] à [horizon temporel] ?"],
  objective: ["objective", "Comparer [intervention] à [comparateur] sur [endpoint principal] chez [population] à [horizon temporel]."],
  outcome: ["outcome", "[Mesure] évaluée par [instrument ou méthode] à [temps de mesure], exprimée en [unité]."],
  schedule: ["visits", "Screening J-28 à J0 ; Baseline J0 ; M3 ±14j ; M6 ±14j ; M12 ±30j"],
  statistics: ["analysis", "Estimand → estimateur → modèle → covariables → population d’analyse."],
};
type Status = "vide" | "en cours" | "terminé" | "audit";
const STATE_ICON: Record<string, string> = { "vide": "○", "en cours": "◐", "terminé": "✓", "audit": "◆" };
const isSet = (study: StudyState, k: keyof StudyState) => { const v = String(study[k] ?? "").trim(); return v !== "" && v !== String(initial[k]) && v !== "À définir"; };
function stepStatus(study: StudyState, id: StepId): Status {
  const keys = STEP_FIELDS[id]; if (!keys) return "audit";
  const n = keys.filter(k => isSet(study, k)).length;
  return n === 0 ? "vide" : n === keys.length ? "terminé" : "en cours";
}
function toMarkdown(study: StudyState) {
  const out = ["# Brouillon de protocole (KAKÈLAB)", "", "> Aide à la planification. Validation requise par un méthodologiste, un biostatisticien et les instances compétentes.", ""];
  for (const [id, label] of steps) { const keys = STEP_FIELDS[id]; if (!keys) continue; out.push(`## ${label}`); for (const k of keys) out.push(`- **${LABELS[k]}** : ${isSet(study, k) ? String(study[k]) : "À compléter"}`); out.push(""); }
  return out.join("\n");
}
const encodeShare = (study: StudyState) => btoa(unescape(encodeURIComponent(JSON.stringify(study))));
const decodeShare = (s: string): Partial<StudyState> | null => { try { const o = JSON.parse(decodeURIComponent(escape(atob(s)))); if (!o || typeof o !== "object" || Array.isArray(o)) return null; const out: Record<string, string> = {}; for (const k of Object.keys(initial)) { const v = (o as Record<string, unknown>)[k]; if (typeof v === "string") out[k] = v.slice(0, 5000); } return Object.keys(out).length ? (out as Partial<StudyState>) : null; } catch { return null; } };

function Drawer({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null; ref.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", key); document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = ""; prev?.focus?.(); };
  }, [onClose]);
  return <div className="tf-overlay" onClick={onClose}><div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className="tf-drawer" onClick={e => e.stopPropagation()}><div className="tf-drawer-head"><h2>{title}</h2><button type="button" className="tf-btn tf-btn-ghost" onClick={onClose}>Fermer</button></div>{children}</div></div>;
}
function Ring({ value, label }: { value: number; label: string }) {
  const r = 22, c = 2 * Math.PI * r;
  return <div className="tf-ring" role="img" aria-label={label}><svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r={r} className="tf-ring-track" /><circle cx="28" cy="28" r={r} className="tf-ring-bar" strokeDasharray={c} strokeDashoffset={c * (1 - value)} transform="rotate(-90 28 28)" /></svg><span>{Math.round(value * 100)}%</span></div>;
}
function Preview({ study, active, onJump }: { study: StudyState; active: StepId; onJump: (id: StepId) => void }) {
  return <div className="tf-preview" aria-live="polite">{steps.map(([id, label], i) => { const keys = STEP_FIELDS[id]; if (!keys) return null; const st = stepStatus(study, id); const filled = keys.filter(k => isSet(study, k)); return <section key={id} className={`tf-pv ${id === active ? "is-active" : ""}`}><button type="button" onClick={() => onJump(id)} className="tf-pv-title"><span className="tf-pv-n">{String(i + 1).padStart(2, "0")}</span>{label}<span className={`tf-chip tf-${st.replace(" ", "-")}`}><span aria-hidden="true">{STATE_ICON[st]}</span> {st}</span></button>{filled.length ? <dl>{filled.map(k => <div key={k}><dt>{LABELS[k]}</dt><dd>{String(study[k])}</dd></div>)}</dl> : <p className="tf-pv-empty">À compléter</p>}</section>; })}</div>;
}

export default function TrialDesignStudio() {
  const [study, setStudy] = useState<StudyState>(() => {
    try { const raw = readMigrated("kakelab-design", "clinical-navigator-design"); if (raw) return { ...initial, ...JSON.parse(raw) }; } catch { /* brouillon illisible */ }
    const fromNotebook = loadNotebook().atelier; if (fromNotebook && Object.keys(fromNotebook).length) return { ...initial, ...(fromNotebook as unknown as Partial<StudyState>) };
    return initial;
  });
  const [step, setStep] = useState<StepId>(() => { const m = /[?&]etape=(\d+)/.exec(typeof location !== "undefined" ? location.search : ""); const i = m ? Math.min(Math.max(Number(m[1]) - 1, 0), steps.length - 1) : 0; return steps[i][0]; });
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [drawer, setDrawer] = useState<null | "etapes" | "apercu">(null);
  const [incoming, setIncoming] = useState<Partial<StudyState> | null>(null);
  const [copied, setCopied] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  useEffect(() => { const read = () => { const m = /[#&]?p=([^&]+)/.exec(typeof location !== "undefined" ? location.hash.slice(1) : ""); if (m) { const d = decodeShare(m[1]); if (d) setIncoming(d); history.replaceState(null, "", location.pathname + location.search); } }; read(); window.addEventListener("hashchange", read); return () => window.removeEventListener("hashchange", read); }, []);
  useEffect(() => { const t = window.setTimeout(() => { try { localStorage.setItem("kakelab-design", JSON.stringify(study)); saveNotebookSection("atelier", study as unknown as Record<string, unknown>); setSavedAt(new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })); } catch { /* stockage indisponible */ } }, 500); return () => window.clearTimeout(t); }, [study]);

  useEffect(() => { const set = () => { const h = document.querySelector("header") as HTMLElement | null; const pos = h ? getComputedStyle(h).position : ""; document.documentElement.style.setProperty("--tf-top", h && (pos === "sticky" || pos === "fixed") ? `${Math.round(h.getBoundingClientRect().height)}px` : "0px"); }; set(); window.addEventListener("resize", set); return () => window.removeEventListener("resize", set); }, []);
  const update = <K extends keyof StudyState>(key: K, value: StudyState[K]) => setStudy(prev => ({ ...prev, [key]: value }));
  const alpha = Math.max(0.0001, Math.min(0.5, Number(study.alpha) || 0.05));
  const power = Math.max(0.5, Math.min(0.999, Number(study.power) || 0.8));
  const binaryN = binarySampleSize(Number(study.pControl), Number(study.pTreatment), alpha, power);
  const continuousN = continuousSampleSize(Number(study.meanDifference), Number(study.sd), alpha, power);
  const survivalD = survivalEvents(Number(study.hazardRatio) || 0.75, alpha, power);
  const clusterDE = designEffect(Number(study.clusterSize), Number(study.icc));
  const clusterN = binaryN ? Math.ceil(binaryN * clusterDE * (1 + Number(study.attrition || 0))) : null;
  const completeness = useMemo(() => {
    const checks = [study.title, study.question, study.population, study.intervention, study.comparator, study.outcome, study.objective, study.design, study.endpointType, study.analysis, study.quality, study.risks, study.references];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [study]);
  const challenge = useMemo(() => {
    const issues: Array<{ level: "CRITIQUE" | "ATTENTION" | "INFO"; text: string }> = [];
    if (!study.question) issues.push({ level: "CRITIQUE", text: "Question scientifique non formulée." });
    if (!study.objective) issues.push({ level: "CRITIQUE", text: "Objectif principal absent." });
    if (!study.outcome) issues.push({ level: "CRITIQUE", text: "Endpoint principal absent." });
    if (!study.estimandStrategy || study.estimandStrategy === "À définir") issues.push({ level: "ATTENTION", text: "Estimand non finalisé." });
    if (study.design.includes("Stepped-wedge") && !study.periods) issues.push({ level: "ATTENTION", text: "Stepped-wedge choisi sans nombre de périodes." });
    if (study.design.includes("cluster") && Number(study.icc) <= 0) issues.push({ level: "ATTENTION", text: "ICC à documenter pour un design en cluster." });
    if (study.endpointType === "Temps jusqu’à événement" && !study.analysis) issues.push({ level: "ATTENTION", text: "Analyse de survie non documentée." });
    if (completeness < 70) issues.push({ level: "INFO", text: "Le design est encore incomplet ; commencez par les éléments critiques." });
    if (!study.references) issues.push({ level: "ATTENTION", text: "Aucune référence méthodologique saisie dans le projet." });
    return issues;
  }, [study, completeness]);

  const exportDesign = () => {
    const payload = { application: "KAKÈLAB", version: "4.0", exportedAt: new Date().toISOString(), study, completeness, challenge };
    saveFile(`${(study.title || "clinical-trial-design").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.json`, JSON.stringify(payload, null, 2));
  };
  const exportMd = () => saveFile("kakelab-protocole.md", toMarkdown(study), "text/markdown");
  const share = async () => { if (!window.confirm("Le lien de relecture contient une copie lisible par quiconque le reçoit. N’y mettez aucune donnée patient ou confidentielle. Copier le lien ?")) return; const url = `${location.origin}${location.pathname}#p=${encodeShare(study)}`; try { await navigator.clipboard.writeText(url); setCopied(true); window.setTimeout(() => setCopied(false), 3000); } catch { window.prompt("Copiez ce lien de relecture :", url); } };

  const activeIndex = steps.findIndex(([id]) => id === step);
  const currentStep = steps[activeIndex];
  const pi = PHASES.findIndex(p => p.keys.includes(step)); const phase = PHASES[pi];
  const states = steps.map(([id]) => stepStatus(study, id));
  const contentIds = steps.filter(([id]) => STEP_FIELDS[id]);
  const doneSteps = contentIds.filter(([id]) => stepStatus(study, id) === "terminé").length;
  const phaseDone = PHASES.map(p => p.keys.every(k => { const s = stepStatus(study, k); return s === "terminé" || s === "audit"; }));
  const phasesDone = phaseDone.filter(Boolean).length;
  const firstIssue = challenge.find(c => c.level === "CRITIQUE");
  const isLast = activeIndex === steps.length - 1;
  const go = (id: StepId) => { setStep(id); setDrawer(null); };
  const goI = (i: number) => go(steps[Math.min(Math.max(i, 0), steps.length - 1)][0]);
  useEffect(() => { if (first.current) { first.current = false; return; } titleRef.current?.focus({ preventScroll: true }); document.getElementById("tf-main")?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, [step]);
  const tpl = TEMPLATES[step];

  return <ClinicalShell>
    <DraftBackup lang="fr" study={study as unknown as Record<string, unknown>} onImport={next => setStudy(prev => ({ ...prev, ...next }))} onReset={() => setStudy(initial)} />
    <div className="tf-root tf-screen">
      <section className="tf-hero"><div className="container">
        <Link href="/" className="tf-back"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Accueil</Link>
        <div className="tf-eyebrow"><FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />Clinical Trial Design Studio · v4.0</div>
        <h1>Concevoir un essai de bout en bout</h1>
        <p>Un atelier guidé qui relie question, endpoints, estimand, design, effectif, calendrier, statistiques, qualité, protocole, registration et audit. Les calculs sont des outils de planification et exigent une validation méthodologique.</p>
        <div className="tf-notice"><ShieldCheck className="h-4 w-4" aria-hidden="true" /><p>Brouillon d’aide à la planification : validation par un méthodologiste requise. Local par défaut : le brouillon reste sur cet appareil, sans compte. Le lien de relecture, lui, contient une copie lisible par quiconque le reçoit. N’y mettez aucune donnée patient ou confidentielle.</p></div>
      </div></section>

      {incoming && <div className="tf-incoming container" role="alert"><p>Un brouillon reçu par lien de relecture est disponible. Le charger remplace le brouillon de cet appareil (confirmation demandée s’il en existe un). Ignorer ne modifie rien.</p><div className="tf-row"><button type="button" className="tf-btn tf-btn-main" onClick={() => { const hasLocal = JSON.stringify(study) !== JSON.stringify(initial); if (hasLocal && !window.confirm("Un brouillon existe déjà sur cet appareil. Le remplacer par le brouillon reçu ?")) return; setStudy({ ...initial, ...incoming }); setIncoming(null); }}>Charger</button><button type="button" className="tf-btn" onClick={() => setIncoming(null)}>Ignorer</button></div></div>}

      <div className="tf-bar"><div className="container">
        <div className="tf-bar-row">
          <Ring value={doneSteps / contentIds.length} label={`${doneSteps} étapes terminées sur ${contentIds.length}`} />
          <div className="tf-bar-text"><p className="tf-bar-title">Phase {pi + 1}/4 · {phase.label} · Étape {activeIndex + 1}/{steps.length}</p><p className="tf-bar-sub">Brouillon : {phasesDone} phase{phasesDone > 1 ? "s" : ""} sur 4 terminée{phasesDone > 1 ? "s" : ""}{firstIssue ? ` · il manque : ${firstIssue.text.replace(/ (non formulée|absent)e?\.?$/, "").replace(/\.$/, "").toLowerCase()}` : ""} · <span aria-live="polite">{savedAt ? `Sauvegardé sur cet appareil à ${savedAt}` : "Sauvegarde locale automatique"}</span></p></div>
          <div className="tf-bar-actions"><button type="button" className="tf-btn tf-only-mobile" onClick={() => setDrawer("apercu")}>Aperçu</button><button type="button" className="tf-btn" onClick={() => setDrawer("etapes")}>{steps.length} étapes</button></div>
        </div>
        <nav aria-label="Phases" className="tf-phases"><ol>{PHASES.map((p, i) => <li key={p.id}><button type="button" aria-current={i === pi ? "step" : undefined} className={`tf-phase ${i === pi ? "is-on" : ""}`} onClick={() => go(p.keys[0])}><span className="tf-phase-n">{phaseDone[i] ? "✓" : i + 1}</span>{p.label}</button></li>)}</ol></nav>
      </div></div>

      <div className="container tf-grid">
        <main className="tf-card" id="tf-main" key={step}>
          <p className="tf-kicker">{phase.label} · étape {activeIndex + 1} / {steps.length}</p>
          <h2 ref={titleRef} tabIndex={-1} className="tf-title">{currentStep[1]}</h2>
          <p className="tf-guide">{GUIDE[step]}</p>
          <p className="tf-sub">{currentStep[2]}</p>
          <details className="tf-why"><summary>Pourquoi cette étape ?</summary><p>{phase.why}</p></details>
          {tpl && <div className="tf-row"><button type="button" className="tf-btn" disabled={isSet(study, tpl[0])} onClick={() => update(tpl[0], tpl[1] as never)}><Lightbulb className="h-4 w-4" aria-hidden="true" /> Insérer un modèle de phrase</button></div>}
          <div className="tf-body">
            {step === "question" && <QuestionStep study={study} update={update} />}{step === "objective" && <ObjectiveStep study={study} update={update} />}{step === "population" && <PopulationStep study={study} update={update} />}{step === "intervention" && <InterventionStep study={study} update={update} />}{step === "outcome" && <OutcomeStep study={study} update={update} />}{step === "design" && <DesignStep study={study} update={update} />}{step === "sample" && <SampleStep study={study} update={update} binaryN={binaryN} continuousN={continuousN} survivalD={survivalD} clusterDE={clusterDE} clusterN={clusterN} />}{step === "schedule" && <ScheduleStep study={study} update={update} />}{step === "operations" && <OperationsStep study={study} update={update} />}{step === "statistics" && <StatisticsStep study={study} update={update} />}{step === "quality" && <QualityStep study={study} update={update} />}{step === "protocol" && <ProtocolStep study={study} spiritItems={spiritItems} consortItems={consortItems} />}{step === "audit" && <AuditStep completeness={completeness} challenge={challenge} open={challengeOpen} setOpen={setChallengeOpen} />}
          </div>
          {step === "sample" && <section className="tf-assump"><h3>Hypothèses utilisées</h3><ul><li>Alpha (bilatéral) : {alpha}</li><li>Puissance : {power}</li><li>Attrition : {study.attrition || "0"}</li><li>Risque contrôle / intervention : {study.pControl} / {study.pTreatment}</li><li>Différence moyenne / écart-type : {study.meanDifference} / {study.sd}</li><li>Hazard ratio : {study.hazardRatio}</li><li>ICC / taille de cluster : {study.icc} / {study.clusterSize}</li></ul><p>Aide à la planification, validation par un méthodologiste requise.</p></section>}
          {isLast && <section className="tf-summary"><h3>Synthèse et exports</h3><p>{doneSteps} étapes terminées sur {contentIds.length}. Brouillon d’aide à la planification. Local par défaut ; le lien de relecture contient une copie lisible par quiconque le reçoit.</p><div className="tf-row"><button type="button" className="tf-btn tf-btn-main" onClick={exportDesign}><Download className="h-4 w-4" aria-hidden="true" /> JSON</button><button type="button" className="tf-btn" onClick={exportMd}><Download className="h-4 w-4" aria-hidden="true" /> Markdown</button><button type="button" className="tf-btn" onClick={() => window.print()}>Imprimer</button><button type="button" className="tf-btn" onClick={share}>{copied ? "Lien copié" : "Copier un lien de relecture"}</button></div><p className="tf-small">Local par défaut ; le lien contient une copie lisible par quiconque le reçoit (le brouillon est dans l’adresse, après le #, aucun serveur). N’y mettez aucune donnée patient ou confidentielle. Le lien peut être long.</p></section>}
          <div className="tf-nav"><button type="button" className="tf-btn" disabled={activeIndex === 0} onClick={() => goI(activeIndex - 1)}><ArrowLeft className="h-4 w-4" aria-hidden="true" />Précédent</button><span className="tf-nav-mid">{activeIndex + 1} / {steps.length}</span><button type="button" className="tf-btn tf-btn-main" disabled={isLast} onClick={() => goI(activeIndex + 1)}>{isLast ? "Dernière étape" : "Suivant"}<ArrowRight className="h-4 w-4" aria-hidden="true" /></button></div>
        </main>

        <aside className="tf-side">
          <section className="tf-card tf-card-sm tf-hide-mobile"><div className="tf-side-head"><ClipboardCheck className="h-5 w-5" aria-hidden="true" /><h3>Aperçu du protocole</h3></div><Preview study={study} active={step} onJump={go} /><div className="tf-row"><button type="button" className="tf-btn" onClick={exportDesign}><Download className="h-4 w-4" aria-hidden="true" /> JSON</button><button type="button" className="tf-btn" onClick={exportMd}>Markdown</button><button type="button" className="tf-btn" onClick={share}>{copied ? "Lien copié" : "Lien de relecture"}</button></div></section>
          <section className="tf-card tf-card-sm"><div className="tf-side-head"><AlertTriangle className="h-5 w-5" aria-hidden="true" /><h3>À vérifier</h3></div><ul className="tf-todo">{challenge.slice(0, 5).map(item => <li key={item.text}><span aria-hidden="true">!</span> <strong>{item.level}</strong> · {item.text}</li>)}{challenge.length === 0 && <li className="ok"><span aria-hidden="true">✓</span> Aucune alerte structurelle détectée par les règles locales.</li>}</ul></section>
        </aside>
      </div>
    </div>

    <div className="tf-printdoc"><pre>{toMarkdown(study)}</pre></div>
    {drawer === "etapes" && <Drawer title="Les étapes" onClose={() => setDrawer(null)}>{PHASES.map((p, k) => <section key={p.id} className="tf-dgroup"><h3>{k + 1}. {p.label}</h3><ol>{p.keys.map(id => { const i = steps.findIndex(s => s[0] === id); const st = states[i]; return <li key={id}><button type="button" aria-current={id === step ? "step" : undefined} className={`tf-step ${id === step ? "is-on" : ""}`} onClick={() => go(id)}><span className="tf-pv-n">{i + 1}</span><span>{steps[i][1]}</span><span className={`tf-chip tf-${st.replace(" ", "-")}`}><span aria-hidden="true">{STATE_ICON[st]}</span> {st}</span></button></li>; })}</ol></section>)}</Drawer>}
    {drawer === "apercu" && <Drawer title="Aperçu du protocole" onClose={() => setDrawer(null)}><Preview study={study} active={step} onJump={go} /></Drawer>}
  </ClinicalShell>;
}

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) { const id = useId(); return <div className="grid gap-2"><Label htmlFor={id} className="font-semibold text-[#1a304e]">{label}</Label>{Children.map(children, c => isValidElement(c) ? cloneElement(c as any, { id }) : c)}{hint && <p className="text-xs leading-5 text-[#44565f]">{hint}</p>}</div>; }
function Text({ value, onChange, placeholder, id }: { value: string; onChange: (v: string) => void; placeholder?: string; id?: string }) { return <Input id={id} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />; }
function Area({ value, onChange, placeholder, id }: { value: string; onChange: (v: string) => void; placeholder?: string; id?: string }) { return <Textarea id={id} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="min-h-28" />; }

function QuestionStep({ study, update }: { study: StudyState; update: any }) { return <div className="grid gap-5"> <Field label="Titre provisoire"><Text value={study.title} onChange={v => update("title", v)} placeholder="Ex. Essai randomisé multicentrique…" /></Field><Field label="Question scientifique" hint="Une question claire doit relier population, intervention, comparateur, outcome et horizon temporel."><Area value={study.question} onChange={v => update("question", v)} /></Field><div className="grid gap-5 md:grid-cols-2"><Field label="Population"><Text value={study.population} onChange={v => update("population", v)} /></Field><Field label="Intervention / exposition"><Text value={study.intervention} onChange={v => update("intervention", v)} /></Field><Field label="Comparateur"><Text value={study.comparator} onChange={v => update("comparator", v)} /></Field><Field label="Horizon temporel"><Text value={study.time} onChange={v => update("time", v)} placeholder="Ex. 12 mois" /></Field></div></div>; }
function ObjectiveStep({ study, update }: { study: StudyState; update: any }) { return <div className="grid gap-5"><Field label="Objectif principal"><Area value={study.objective} onChange={v => update("objective", v)} /></Field><div className="rounded-xl border border-[#e3dccf] bg-[#f6f1e7] p-5"><p className="flex items-center gap-2 font-bold text-[#1a304e]"><Target className="h-4 w-4 text-[#17419c]" />Question de qualité</p><p className="mt-2 text-sm leading-6 text-[#44565f]">L’objectif principal doit pouvoir être relié à un endpoint primaire, un estimand, une analyse principale et un calcul d’effectif.</p></div></div>; }
function PopulationStep({ study, update }: { study: StudyState; update: any }) { return <div className="grid gap-5"><Field label="Population étudiée"><Area value={study.population} onChange={v => update("population", v)} placeholder="Population cible, contexte, maladie, stade, âge…" /></Field><div className="grid gap-5 md:grid-cols-2"><Field label="Critères d’inclusion"><Area value={study.quality} onChange={v => update("quality", v)} placeholder="Critères opérationnels…" /></Field><Field label="Critères d’exclusion"><Area value={study.risks} onChange={v => update("risks", v)} placeholder="Critères d'exclusion…" /></Field></div></div>; }
function InterventionStep({ study, update }: { study: StudyState; update: any }) { return <div className="grid gap-5"><Field label="Intervention"><Area value={study.intervention} onChange={v => update("intervention", v)} /></Field><Field label="Comparateur"><Area value={study.comparator} onChange={v => update("comparator", v)} /></Field><div className="grid gap-5 md:grid-cols-2"><Field label="Suivi / adhérence"><Text value={study.followUp} onChange={v => update("followUp", v)} /></Field><Field label="Sécurité"><Area value={study.safety} onChange={v => update("safety", v)} /></Field></div></div>; }
function OutcomeStep({ study, update }: { study: StudyState; update: any }) { return <div className="grid gap-5"><Field label="Endpoint principal"><Area value={study.outcome} onChange={v => update("outcome", v)} /></Field><div className="grid gap-5 md:grid-cols-2"><Field label="Type d’endpoint"><select className="h-10 w-full max-w-full rounded-md border border-[#cdc3b0] bg-white px-3 text-sm" value={study.endpointType} onChange={e => update("endpointType", e.target.value)}><option>Binaire</option><option>Continu</option><option>Temps jusqu’à événement</option><option>Composite</option><option>Ordinal</option><option>Répété / longitudinal</option></select></Field><Field label="Temps d’évaluation"><Text value={study.time} onChange={v => update("time", v)} /></Field><Field label="Stratégie d’estimand"><select className="h-10 w-full max-w-full rounded-md border border-[#cdc3b0] bg-white px-3 text-sm" value={study.estimandStrategy} onChange={e => update("estimandStrategy", e.target.value)}><option>À définir</option><option>Treatment policy</option><option>Hypothetical</option><option>Composite</option><option>While on treatment</option><option>Principal stratum</option></select></Field></div><div className="rounded-xl bg-[#fff9ed] p-4 text-sm text-[#6b3f1c]"><strong>ICH E9(R1) :</strong> documenter les événements intercurrents et leur stratégie d’analyse avant de figer l’estimand.</div></div>; }
function DesignStep({ study, update }: { study: StudyState; update: any }) { const designs = ["Groupes parallèles randomisés", "Supériorité", "Non-infériorité", "Équivalence", "Cross-over", "Cluster randomisé", "Stepped-wedge", "Factoriel", "Adaptatif", "Bras unique", "Master protocol / Basket / Umbrella / Platform", "Pragmatique / Décentralisé / Hybride"]; return <div className="grid gap-5"><Field label="Design"><select className="h-10 w-full max-w-full rounded-md border border-[#cdc3b0] bg-white px-3 text-sm" value={study.design} onChange={e => update("design", e.target.value)}>{designs.map(d => <option key={d}>{d}</option>)}</select></Field><div className="grid gap-5 md:grid-cols-2"><Field label="Randomisation"><select className="h-10 w-full max-w-full rounded-md border border-[#cdc3b0] bg-white px-3 text-sm" value={study.randomisation} onChange={e => update("randomisation", e.target.value)}><option>Simple</option><option>Blocs</option><option>Stratifiée</option><option>Stratifiée par centre</option><option>Minimisation</option><option>Cluster</option><option>Adaptative par covariables</option></select></Field><Field label="Aveugle"><select className="h-10 w-full max-w-full rounded-md border border-[#cdc3b0] bg-white px-3 text-sm" value={study.blinding} onChange={e => update("blinding", e.target.value)}><option>Ouvert</option><option>Simple aveugle</option><option>Double aveugle</option><option>Évaluation d’endpoint en aveugle</option><option>Statisticien en aveugle</option></select></Field></div><div className="grid gap-5 md:grid-cols-2"><Field label="Design : justification conceptuelle"><Area value={study.sequenceNote} onChange={v => update("sequenceNote", v)} placeholder="Pourquoi ce design est-il compatible avec la question, l’intervention, le comparateur et le contexte ?" /></Field><Field label="Note de séquence / strates"><Area value={study.sequenceNote} onChange={v => update("sequenceNote", v)} /></Field></div></div>; }
function SampleStep({ study, update, binaryN, continuousN, survivalD, clusterDE, clusterN }: { study: StudyState; update: any; binaryN: number | null; continuousN: number | null; survivalD: number | null; clusterDE: number; clusterN: number | null }) { return <div className="grid gap-6"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Binaire" value={binaryN ? `${binaryN}/groupe` : "—"} /><Metric label="Continu" value={continuousN ? `${continuousN} total` : "—"} /><Metric label="Événements" value={survivalD ? `${survivalD}` : "—"} /><Metric label="Design effect cluster" value={clusterDE.toFixed(2)} /></div><div className="grid gap-5 md:grid-cols-2"><Field label="Alpha"><Input value={study.alpha} onChange={e => update("alpha", e.target.value)} /></Field><Field label="Puissance"><Input value={study.power} onChange={e => update("power", e.target.value)} /></Field><Field label="Attrition"><Input value={study.attrition} onChange={e => update("attrition", e.target.value)} /></Field><Field label="Hazard ratio (time-to-event)"><Input value={study.hazardRatio} onChange={e => update("hazardRatio", e.target.value)} /></Field><Field label="Risque contrôle (binaire)"><Input value={study.pControl} onChange={e => update("pControl", e.target.value)} /></Field><Field label="Risque intervention (binaire)"><Input value={study.pTreatment} onChange={e => update("pTreatment", e.target.value)} /></Field><Field label="Différence moyenne"><Input value={study.meanDifference} onChange={e => update("meanDifference", e.target.value)} /></Field><Field label="Écart-type"><Input value={study.sd} onChange={e => update("sd", e.target.value)} /></Field><Field label="ICC"><Input value={study.icc} onChange={e => update("icc", e.target.value)} /></Field><Field label="Taille de cluster"><Input value={study.clusterSize} onChange={e => update("clusterSize", e.target.value)} /></Field><Field label="Événements visés"><Input value={study.events} onChange={e => update("events", e.target.value)} /></Field><Field label="Cluster total ajusté (indicatif)"><Input value={clusterN ? String(clusterN) : "—"} readOnly /></Field></div><section className="rounded-xl border border-[#edd8aa] bg-[#fffaf0] p-5"><p className="font-bold text-[#704c1b]">Avertissement statistique</p><p className="mt-2 text-sm leading-6 text-[#765d35]">Ces formules sont des outils de planification génériques. Le stepped-wedge, les designs adaptatifs, la non-infériorité, l’équivalence, les analyses longitudinales et les contextes complexes nécessitent une méthode spécifique et, souvent, une simulation ou un calcul spécialisé par un biostatisticien.</p></section></div>; }
function Metric({ label, value }: { label: string; value: string }) { return <div className="rounded-xl border border-[#e3dccf] bg-[#f6f1e7] p-4"><p className="text-xs font-bold uppercase tracking-wide text-[#44565f]">{label}</p><p className="mt-2 text-xl font-bold text-[#0d2b36]">{value}</p></div>; }
function ScheduleStep({ study, update }: { study: StudyState; update: any }) { return <div className="grid gap-5"><Field label="Durée de suivi"><Text value={study.followUp} onChange={v => update("followUp", v)} /></Field><Field label="Visites et fenêtres"><Area value={study.visits} onChange={v => update("visits", v)} placeholder="Ex. Screening J-28 à J0 ; Baseline J0 ; M3 ±14j ; M6 ±14j ; M12 ±30j" /></Field><div className="rounded-xl border border-[#e3dccf] p-5"><div className="flex items-center gap-2 font-bold text-[#1a304e]"><GitBranch className="h-4 w-4 text-[#17419c]" />Règle de cohérence</div><p className="mt-2 text-sm leading-6 text-[#44565f]">Chaque endpoint doit avoir un moment de mesure et chaque procédure critique doit être présente dans le Schedule of Assessments.</p></div></div>; }
function OperationsStep({ study, update }: { study: StudyState; update: any }) { const n = Math.max(0, Number(study.recruitmentCenters) || 0) * Math.max(0, Number(study.monthlyPerCenter) || 0); return <div className="grid gap-5"><div className="grid gap-5 md:grid-cols-2"><Field label="Nombre de centres"><Input type="number" value={study.recruitmentCenters} onChange={e => update("recruitmentCenters", e.target.value)} /></Field><Field label="Patients / centre / mois"><Input type="number" value={study.monthlyPerCenter} onChange={e => update("monthlyPerCenter", e.target.value)} /></Field></div><div className="rounded-xl bg-[#eaf5ec] p-5"><div className="flex items-center gap-2 font-bold text-[#166534]"><UsersRound className="h-4 w-4" />Capacité indicative : {n} inclusions / mois</div><p className="mt-2 text-sm text-[#44565f]">Cette estimation ne remplace pas une étude de faisabilité centre par centre.</p></div><Field label="Contraintes opérationnelles"><Area value={study.risks} onChange={v => update("risks", v)} /></Field></div>; }
function StatisticsStep({ study, update }: { study: StudyState; update: any }) { return <div className="grid gap-5"><Field label="Analyse principale"><Area value={study.analysis} onChange={v => update("analysis", v)} placeholder="Décrire estimand → estimateur → modèle → covariables → population d’analyse." /></Field><Field label="Données manquantes"><Area value={study.missingData} onChange={v => update("missingData", v)} /></Field><Field label="Analyses de sensibilité"><Area value={study.references} onChange={v => update("references", v)} /></Field></div>; }
function QualityStep({ study, update }: { study: StudyState; update: any }) { return <div className="grid gap-5"><Field label="Facteurs critiques pour la qualité"><Area value={study.quality} onChange={v => update("quality", v)} /></Field><Field label="Risques et mitigations"><Area value={study.risks} onChange={v => update("risks", v)} /></Field><Field label="Sécurité et arrêt"><Area value={study.safety} onChange={v => update("safety", v)} /></Field><div className="grid gap-3 rounded-xl bg-[#f6f1e7] p-5 sm:grid-cols-3"><MiniStat label="CTQ" value={study.quality ? "Documenté" : "À définir"} /><MiniStat label="Risques" value={study.risks ? "Documentés" : "À définir"} /><MiniStat label="Sécurité" value={study.safety ? "Documentée" : "À définir"} /></div></div>; }
function MiniStat({ label, value }: { label: string; value: string }) { return <div><p className="text-xs uppercase tracking-wide text-[#44565f]">{label}</p><p className="mt-1 font-bold text-[#1a304e]">{value}</p></div>; }
function ProtocolStep({ study, spiritItems, consortItems }: { study: StudyState; spiritItems: string[]; consortItems: string[] }) { const doneSpirit = [study.title, study.objective, study.population, study.intervention, study.outcome, study.design, study.analysis].filter(Boolean).length; const doneConsort = [study.title, study.objective, study.population, study.intervention, study.outcome, study.analysis].filter(Boolean).length; return <div className="grid gap-6"><div className="grid gap-4 md:grid-cols-2"><ChecklistCard title="SPIRIT 2025" total={34} done={doneSpirit} items={spiritItems.slice(0, 10)} href="/fr/veille" /><ChecklistCard title="CONSORT 2025" total={30} done={doneConsort} items={consortItems.slice(0, 10)} href="/fr/veille" /></div><div className="rounded-xl border border-[#e3dccf] bg-[#f6f1e7] p-5"><p className="font-bold text-[#1a304e]">Livrables à préparer</p><div className="mt-3 grid gap-2 sm:grid-cols-2"><Tag text="Synopsis protocole" /><Tag text="Schedule of Assessments" /><Tag text="SAP draft" /><Tag text="Registration dataset" /><Tag text="Risk register" /><Tag text="Reference report" /></div></div></div>; }
function ChecklistCard({ title, total, done, items, href }: { title: string; total: number; done: number; items: string[]; href: string }) { return <article className="rounded-2xl border border-[#e3dccf] p-5"><div className="flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wide text-[#44565f]">Checklist</p><h3 className="mt-1 font-serif text-xl font-bold text-[#1a304e]">{title}</h3></div><div className="text-right"><p className="text-2xl font-bold text-[#0d2b36]">{Math.min(done, total)}/{total}</p><p className="text-xs text-[#44565f]">indicatif</p></div></div><div className="mt-4 grid gap-2">{items.map((x, i) => <div className="flex items-start gap-2 text-sm text-[#44565f]" key={`${title}-${i}`}><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#17419c]" />{x}</div>)}</div><Link href={href} className="mt-4 inline-flex text-sm font-bold text-[#17419c]">Voir les références <ArrowRight className="ml-1 h-4 w-4" /></Link></article>; }
function Tag({ text }: { text: string }) { return <span className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-[#1a304e] shadow-sm ring-1 ring-[#e3dccf]">{text}</span>; }
function AuditStep({ completeness, challenge, open, setOpen }: { completeness: number; challenge: Array<{ level: string; text: string }>; open: boolean; setOpen: (v: boolean) => void }) { return <div className="grid gap-6"><div className="rounded-2xl bg-[#0d2b36] p-6 text-white"><div className="flex flex-wrap items-end justify-between gap-5"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#c9d6f2]">Design Health</p><p className="mt-2 text-5xl font-bold">{completeness}%</p><p className="mt-2 max-w-xl text-sm leading-6 text-[#d7def0]">Score indicatif de complétude du projet. Il ne constitue ni une validation scientifique, ni statistique, ni réglementaire.</p></div><Sparkles className="h-9 w-9 text-[#c9d6f2]" /></div></div><section className="rounded-2xl border border-[#e3dccf] bg-white p-6"><div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-serif text-2xl font-bold text-[#1a304e]">Challenge My Design</h3><Button variant="outline" onClick={() => setOpen(!open)}>{open ? "Masquer" : "Analyser"}</Button></div>{open && <div className="mt-5 grid gap-3">{challenge.length ? challenge.map((x, i) => <div key={i} className={`rounded-xl p-4 ${x.level === "CRITIQUE" ? "bg-rose-50 text-rose-900" : x.level === "ATTENTION" ? "bg-[#fff9ed] text-[#6b3f1c]" : "bg-[#f6f1e7] text-[#44565f]"}`}><strong>{x.level}</strong> — {x.text}</div>) : <div className="rounded-xl bg-[#eaf5ec] p-4 text-[#166534]">Aucune alerte structurelle parmi les règles actuelles. Cela ne remplace pas une revue experte.</div>}</div>}</section><div className="grid gap-4 sm:grid-cols-3"><Metric label="Références" value="ICH / WHO / EMA / FDA / SPIRIT / CONSORT" /><Metric label="Données patient" value="Non nécessaires" /><Metric label="Statut" value="À revoir humainement" /></div></div>; }
