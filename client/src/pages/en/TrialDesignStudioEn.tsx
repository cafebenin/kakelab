import { saveFile } from "@/lib/saveFile";
import { readMigrated } from "@/lib/storageKeys";
import { DraftBackup } from "@/components/DraftBackup";
import { EnShell, useEnglishMeta } from "@/pages/EnglishPages";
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
  objective: "", design: "Randomised parallel groups", endpointType: "Binary", estimandStrategy: "To be defined",
  randomisation: "Stratified", blinding: "Open label", alpha: "0.05", power: "0.80", pControl: "0.30", pTreatment: "0.50",
  meanDifference: "5", sd: "10", events: "100", hazardRatio: "0.75", attrition: "0.10", clusters: "10", clusterSize: "20", icc: "0.05",
  periods: "5", sequenceNote: "", recruitmentCenters: "5", monthlyPerCenter: "5", followUp: "12 months", visits: "",
  safety: "", quality: "", risks: "", analysis: "", missingData: "", references: "",
};

const steps = [
  ["question", "Question", "Scientific question and PICO(T)"],
  ["objective", "Objectives", "Primary and secondary objectives and hypotheses"],
  ["population", "Population", "Target population and eligibility"],
  ["intervention", "Intervention", "Intervention and comparator"],
  ["outcome", "Endpoints", "Endpoint, timing and estimand"],
  ["design", "Design", "Design, randomisation and blinding"],
  ["sample", "Sample size", "Assumptions, calculation and sensitivity"],
  ["schedule", "Schedule", "Visits, windows and assessments"],
  ["operations", "Operations", "Sites, recruitment and workload"],
  ["statistics", "Statistics", "Analysis, missing data and sensitivity"],
  ["quality", "Quality", "CTQ, risks, QTL and monitoring"],
  ["protocol", "Protocol", "SPIRIT 2025, SAP and registration"],
  ["audit", "Audit", "Challenge, consistency and readiness score"],
] as const;

type StepId = typeof steps[number][0];

const spiritItems = [
  "Protocol title and identifier", "Version and dates", "Roles and responsibilities", "Structured summary",
  "Background and rationale", "Benefits/risks", "Specific objectives", "Study design",
  "Setting and sites", "Population and eligibility criteria", "Interventions", "Adherence strategy",
  "Outcomes and measurement methods", "Schedule of assessments", "Allocation and sequence", "Sequence generation",
  "Allocation concealment", "Blinding", "Sample size", "Main statistical analyses",
  "Secondary analyses", "Analysis sets", "Missing data", "Sensitivity analyses",
  "Interim analyses", "Stopping rules", "Safety monitoring", "Ethics and consent",
  "Confidentiality and data management", "Data access", "Governance and funding",
  "Registration and dissemination", "Amendments", "Publication plan",
];

const consortItems = [
  "Title identifying the randomised trial", "Structured abstract", "Registration", "Access to protocol/SAP and data", "Funding and conflicts of interest",
  "Role of patients/public", "Design", "Sites and investigators", "Randomisation", "Blinding", "Planned intervention", "Intervention actually delivered",
  "Outcomes", "Outcome measurement", "Harms", "Participants analysed", "Statistical methods", "Estimated effects", "Uncertainty", "Sensitivity analysis",
  "Missing data", "Deviations", "Loss to follow-up", "Concomitant treatments", "Flow diagram", "Interpretation", "Limitations", "Generalisability/contextualisation",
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
  { id: "cadrer", label: "Frame", why: "Set the question, the objective and the population before any calculation. A clear question avoids rewriting the protocol later.", keys: ["question", "objective", "population"] },
  { id: "construire", label: "Build", why: "Describe what is compared, what is measured, how groups are formed and how many participants are needed. Assumptions stay visible.", keys: ["intervention", "outcome", "design", "sample"] },
  { id: "planifier", label: "Plan", why: "Turn the design into visits, realistic recruitment and an analysis plan.", keys: ["schedule", "operations", "statistics"] },
  { id: "verifier", label: "Verify", why: "Review quality, prepare the protocol and run the consistency audit. The result remains a draft to be validated.", keys: ["quality", "protocol", "audit"] },
];
const GUIDE: Record<StepId, string> = { question: "Which research question do you want to ask, in PICO(T) form?", objective: "What do you want to show?", population: "Who is targeted, and who can enter the trial?", intervention: "What will you compare, and how are participants followed?", outcome: "Which measure answers your question, and when?", design: "Which design answers the question, and how are groups allocated?", sample: "How many participants, under which assumptions?", schedule: "When do visits and measurements take place?", operations: "Is recruitment realistic at each site?", statistics: "How will the data be analysed?", quality: "Which risks threaten quality and safety?", protocol: "Where does protocol preparation stand?", audit: "Are the protocol elements consistent with each other?" };
const STEP_FIELDS: Partial<Record<StepId, (keyof StudyState)[]>> = { question: ["title", "question", "population", "intervention", "comparator", "time"], objective: ["objective"], population: ["population", "quality", "risks"], intervention: ["intervention", "comparator", "followUp", "safety"], outcome: ["outcome", "endpointType", "time", "estimandStrategy"], design: ["design", "randomisation", "blinding"], sample: ["alpha", "power", "attrition", "pControl", "pTreatment"], schedule: ["followUp", "visits"], operations: ["recruitmentCenters", "monthlyPerCenter", "risks"], statistics: ["analysis", "missingData", "references"], quality: ["quality", "risks", "safety"] };
const LABELS: Partial<Record<keyof StudyState, string>> = { title: "Working title", question: "Scientific question", population: "Population", intervention: "Intervention", comparator: "Comparator", time: "Time horizon", objective: "Primary objective", outcome: "Primary endpoint", endpointType: "Endpoint type", estimandStrategy: "Estimand strategy", design: "Design", randomisation: "Randomisation", blinding: "Blinding", alpha: "Alpha", power: "Power", attrition: "Attrition", pControl: "Control risk", pTreatment: "Intervention risk", followUp: "Follow-up", visits: "Visits and windows", safety: "Safety", quality: "Quality / inclusion criteria", risks: "Risks / exclusion criteria", recruitmentCenters: "Sites", monthlyPerCenter: "Patients / site / month", analysis: "Primary analysis", missingData: "Missing data", references: "References / sensitivity" };
const TEMPLATES: Partial<Record<StepId, [keyof StudyState, string]>> = {
  question: ["question", "In [population], does [intervention] compared with [comparator] change [outcome] at [time horizon]?"],
  objective: ["objective", "Compare [intervention] with [comparator] on [primary endpoint] in [population] at [time horizon]."],
  outcome: ["outcome", "[Measure] assessed by [instrument or method] at [time point], expressed in [unit]."],
  schedule: ["visits", "Screening D-28 to D0; Baseline D0; M3 ±14d; M6 ±14d; M12 ±30d"],
  statistics: ["analysis", "Estimand → estimator → model → covariates → analysis population."],
};
type Status = "vide" | "en cours" | "terminé" | "audit";
const STATE_LABEL: Record<string, string> = { "vide": "empty", "en cours": "in progress", "terminé": "done", "audit": "audit" };
const STATE_ICON: Record<string, string> = { "vide": "○", "en cours": "◐", "terminé": "✓", "audit": "◆" };
const isSet = (study: StudyState, k: keyof StudyState) => { const v = String(study[k] ?? "").trim(); return v !== "" && v !== String(initial[k]) && v !== "To be defined"; };
function stepStatus(study: StudyState, id: StepId): Status {
  const keys = STEP_FIELDS[id]; if (!keys) return "audit";
  const n = keys.filter(k => isSet(study, k)).length;
  return n === 0 ? "vide" : n === keys.length ? "terminé" : "en cours";
}
function toMarkdown(study: StudyState) {
  const out = ["# Protocol draft (KAKÈLAB)", "", "> Planning aid. Validation required by a methodologist, a biostatistician and the competent bodies.", ""];
  for (const [id, label] of steps) { const keys = STEP_FIELDS[id]; if (!keys) continue; out.push(`## ${label}`); for (const k of keys) out.push(`- **${LABELS[k]}** : ${isSet(study, k) ? String(study[k]) : "To complete"}`); out.push(""); }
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
  return <div className="tf-overlay" onClick={onClose}><div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className="tf-drawer" onClick={e => e.stopPropagation()}><div className="tf-drawer-head"><h2>{title}</h2><button type="button" className="tf-btn tf-btn-ghost" onClick={onClose}>Close</button></div>{children}</div></div>;
}
function Ring({ value, label }: { value: number; label: string }) {
  const r = 22, c = 2 * Math.PI * r;
  return <div className="tf-ring" role="img" aria-label={label}><svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r={r} className="tf-ring-track" /><circle cx="28" cy="28" r={r} className="tf-ring-bar" strokeDasharray={c} strokeDashoffset={c * (1 - value)} transform="rotate(-90 28 28)" /></svg><span>{Math.round(value * 100)}%</span></div>;
}
function Preview({ study, active, onJump }: { study: StudyState; active: StepId; onJump: (id: StepId) => void }) {
  return <div className="tf-preview" aria-live="polite">{steps.map(([id, label], i) => { const keys = STEP_FIELDS[id]; if (!keys) return null; const st = stepStatus(study, id); const filled = keys.filter(k => isSet(study, k)); return <section key={id} className={`tf-pv ${id === active ? "is-active" : ""}`}><button type="button" onClick={() => onJump(id)} className="tf-pv-title"><span className="tf-pv-n">{String(i + 1).padStart(2, "0")}</span>{label}<span className={`tf-chip tf-${st.replace(" ", "-")}`}><span aria-hidden="true">{STATE_ICON[st]}</span> {STATE_LABEL[st]}</span></button>{filled.length ? <dl>{filled.map(k => <div key={k}><dt>{LABELS[k]}</dt><dd>{String(study[k])}</dd></div>)}</dl> : <p className="tf-pv-empty">To complete</p>}</section>; })}</div>;
}

export default function TrialDesignStudioEn() {
  useEnglishMeta("design", "Design a trial end to end", "A guided, in-browser workshop to structure a clinical trial design: question, endpoints, estimand, design, sample size, schedule, statistics, quality, protocol and audit. Nothing is sent to a server.");
  const [study, setStudy] = useState<StudyState>(() => {
    try { const raw = readMigrated("kakelab-design-en", "clinical-navigator-design-en"); if (raw) return { ...initial, ...JSON.parse(raw) }; } catch { /* brouillon illisible */ }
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
  useEffect(() => { const t = window.setTimeout(() => { try { localStorage.setItem("kakelab-design-en", JSON.stringify(study)); setSavedAt(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })); } catch { /* stockage indisponible */ } }, 500); return () => window.clearTimeout(t); }, [study]);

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
    const issues: Array<{ level: "CRITICAL" | "WARNING" | "INFO"; text: string }> = [];
    if (!study.question) issues.push({ level: "CRITICAL", text: "Scientific question not formulated." });
    if (!study.objective) issues.push({ level: "CRITICAL", text: "Primary objective missing." });
    if (!study.outcome) issues.push({ level: "CRITICAL", text: "Primary endpoint missing." });
    if (!study.estimandStrategy || study.estimandStrategy === "To be defined") issues.push({ level: "WARNING", text: "Estimand not finalised." });
    if (study.design.includes("Stepped-wedge") && !study.periods) issues.push({ level: "WARNING", text: "Stepped-wedge selected without a number of periods." });
    if (study.design.includes("cluster") && Number(study.icc) <= 0) issues.push({ level: "WARNING", text: "ICC to document for a cluster design." });
    if (study.endpointType === "Time to event" && !study.analysis) issues.push({ level: "WARNING", text: "Survival analysis not documented." });
    if (completeness < 70) issues.push({ level: "INFO", text: "The design is still incomplete; start with the critical elements." });
    if (!study.references) issues.push({ level: "WARNING", text: "No methodological reference entered in the project." });
    return issues;
  }, [study, completeness]);

  const exportDesign = () => {
    const payload = { application: "KAKÈLAB", version: "4.0", exportedAt: new Date().toISOString(), study, completeness, challenge };
    saveFile(`${(study.title || "clinical-trial-design").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.json`, JSON.stringify(payload, null, 2));
  };
  const exportMd = () => saveFile("kakelab-protocol.md", toMarkdown(study), "text/markdown");
  const share = async () => { if (!window.confirm("The review link contains a copy readable by anyone who receives it. Do not put any patient or confidential data in it. Copy the link?")) return; const url = `${location.origin}${location.pathname}#p=${encodeShare(study)}`; try { await navigator.clipboard.writeText(url); setCopied(true); window.setTimeout(() => setCopied(false), 3000); } catch { window.prompt("Copy this review link:", url); } };

  const activeIndex = steps.findIndex(([id]) => id === step);
  const currentStep = steps[activeIndex];
  const pi = PHASES.findIndex(p => p.keys.includes(step)); const phase = PHASES[pi];
  const states = steps.map(([id]) => stepStatus(study, id));
  const contentIds = steps.filter(([id]) => STEP_FIELDS[id]);
  const doneSteps = contentIds.filter(([id]) => stepStatus(study, id) === "terminé").length;
  const phaseDone = PHASES.map(p => p.keys.every(k => { const s = stepStatus(study, k); return s === "terminé" || s === "audit"; }));
  const phasesDone = phaseDone.filter(Boolean).length;
  const firstIssue = challenge.find(c => c.level === "CRITICAL");
  const isLast = activeIndex === steps.length - 1;
  const go = (id: StepId) => { setStep(id); setDrawer(null); };
  const goI = (i: number) => go(steps[Math.min(Math.max(i, 0), steps.length - 1)][0]);
  useEffect(() => { if (first.current) { first.current = false; return; } titleRef.current?.focus({ preventScroll: true }); document.getElementById("tf-main")?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, [step]);
  const tpl = TEMPLATES[step];

  return <EnShell current="design">
    <DraftBackup lang="en" study={study as unknown as Record<string, unknown>} onImport={next => setStudy(prev => ({ ...prev, ...next }))} onReset={() => setStudy(initial)} />
    <div className="tf-root tf-screen">
      <section className="tf-hero"><div className="container">
        <Link href="/en" className="tf-back"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Home</Link>
        <div className="tf-eyebrow"><FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />Clinical Trial Design Studio · v4.0</div>
        <h1>Design a trial end to end</h1>
        <p>A guided workshop linking question, endpoints, estimand, design, sample size, schedule, statistics, quality, protocol, registration and audit. Calculations are planning tools and require methodological validation.</p>
        <div className="tf-notice"><ShieldCheck className="h-4 w-4" aria-hidden="true" /><p>Planning-aid draft: validation by a methodologist is required. Local by default: the draft stays on this device, no account. The review link, however, contains a copy readable by anyone who receives it. Do not put any patient or confidential data in it.</p></div>
      </div></section>

      {incoming && <div className="tf-incoming container" role="alert"><p>A draft received through a review link is available. Loading it replaces the draft on this device (confirmation asked if one exists). Ignoring changes nothing.</p><div className="tf-row"><button type="button" className="tf-btn tf-btn-main" onClick={() => { const hasLocal = JSON.stringify(study) !== JSON.stringify(initial); if (hasLocal && !window.confirm("A draft already exists on this device. Replace it with the received draft?")) return; setStudy({ ...initial, ...incoming }); setIncoming(null); }}>Load</button><button type="button" className="tf-btn" onClick={() => setIncoming(null)}>Ignore</button></div></div>}

      <div className="tf-bar"><div className="container">
        <div className="tf-bar-row">
          <Ring value={doneSteps / contentIds.length} label={`${doneSteps} steps completed out of ${contentIds.length}`} />
          <div className="tf-bar-text"><p className="tf-bar-title">Phase {pi + 1}/4 · {phase.label} · Step {activeIndex + 1}/{steps.length}</p><p className="tf-bar-sub">Draft: {phasesDone} of 4 phase{phasesDone > 1 ? "s" : ""} completed{firstIssue ? ` · missing: ${firstIssue.text.replace(/ (non formulée|absent)e?\.?$/, "").replace(/\.$/, "").toLowerCase()}` : ""} · <span aria-live="polite">{savedAt ? `Saved on this device at ${savedAt}` : "Automatic local save"}</span></p></div>
          <div className="tf-bar-actions"><button type="button" className="tf-btn tf-only-mobile" onClick={() => setDrawer("apercu")}>Preview</button><button type="button" className="tf-btn" onClick={() => setDrawer("etapes")}>{steps.length} steps</button></div>
        </div>
        <nav aria-label="Phases" className="tf-phases"><ol>{PHASES.map((p, i) => <li key={p.id}><button type="button" aria-current={i === pi ? "step" : undefined} className={`tf-phase ${i === pi ? "is-on" : ""}`} onClick={() => go(p.keys[0])}><span className="tf-phase-n">{phaseDone[i] ? "✓" : i + 1}</span>{p.label}</button></li>)}</ol></nav>
      </div></div>

      <div className="container tf-grid">
        <main className="tf-card" id="tf-main" key={step}>
          <p className="tf-kicker">{phase.label} · step {activeIndex + 1} / {steps.length}</p>
          <h2 ref={titleRef} tabIndex={-1} className="tf-title">{currentStep[1]}</h2>
          <p className="tf-guide">{GUIDE[step]}</p>
          <p className="tf-sub">{currentStep[2]}</p>
          <details className="tf-why"><summary>Why this step?</summary><p>{phase.why}</p></details>
          {tpl && <div className="tf-row"><button type="button" className="tf-btn" disabled={isSet(study, tpl[0])} onClick={() => update(tpl[0], tpl[1] as never)}><Lightbulb className="h-4 w-4" aria-hidden="true" /> Insert a sentence template</button></div>}
          <div className="tf-body">
            {step === "question" && <QuestionStep study={study} update={update} />}{step === "objective" && <ObjectiveStep study={study} update={update} />}{step === "population" && <PopulationStep study={study} update={update} />}{step === "intervention" && <InterventionStep study={study} update={update} />}{step === "outcome" && <OutcomeStep study={study} update={update} />}{step === "design" && <DesignStep study={study} update={update} />}{step === "sample" && <SampleStep study={study} update={update} binaryN={binaryN} continuousN={continuousN} survivalD={survivalD} clusterDE={clusterDE} clusterN={clusterN} />}{step === "schedule" && <ScheduleStep study={study} update={update} />}{step === "operations" && <OperationsStep study={study} update={update} />}{step === "statistics" && <StatisticsStep study={study} update={update} />}{step === "quality" && <QualityStep study={study} update={update} />}{step === "protocol" && <ProtocolStep study={study} spiritItems={spiritItems} consortItems={consortItems} />}{step === "audit" && <AuditStep completeness={completeness} challenge={challenge} open={challengeOpen} setOpen={setChallengeOpen} />}
          </div>
          {step === "sample" && <section className="tf-assump"><h3>Assumptions used</h3><ul><li>Alpha (two-sided): {alpha}</li><li>Power: {power}</li><li>Attrition: {study.attrition || "0"}</li><li>Control / intervention risk: {study.pControl} / {study.pTreatment}</li><li>Mean difference / SD: {study.meanDifference} / {study.sd}</li><li>Hazard ratio: {study.hazardRatio}</li><li>ICC / cluster size: {study.icc} / {study.clusterSize}</li></ul><p>Planning aid, validation by a methodologist required.</p></section>}
          {isLast && <section className="tf-summary"><h3>Summary and exports</h3><p>{doneSteps} steps completed out of {contentIds.length}. Planning-aid draft. Local by default; the review link contains a copy readable by anyone who receives it.</p><div className="tf-row"><button type="button" className="tf-btn tf-btn-main" onClick={exportDesign}><Download className="h-4 w-4" aria-hidden="true" /> JSON</button><button type="button" className="tf-btn" onClick={exportMd}><Download className="h-4 w-4" aria-hidden="true" /> Markdown</button><button type="button" className="tf-btn" onClick={() => window.print()}>Print</button><button type="button" className="tf-btn" onClick={share}>{copied ? "Link copied" : "Copy a review link"}</button></div><p className="tf-small">Local by default; the link contains a copy readable by anyone who receives it (the draft is in the address, after the #, no server). Do not put any patient or confidential data in it. The link can be long.</p></section>}
          <div className="tf-nav"><button type="button" className="tf-btn" disabled={activeIndex === 0} onClick={() => goI(activeIndex - 1)}><ArrowLeft className="h-4 w-4" aria-hidden="true" />Previous</button><span className="tf-nav-mid">{activeIndex + 1} / {steps.length}</span><button type="button" className="tf-btn tf-btn-main" disabled={isLast} onClick={() => goI(activeIndex + 1)}>{isLast ? "Last step" : "Next"}<ArrowRight className="h-4 w-4" aria-hidden="true" /></button></div>
        </main>

        <aside className="tf-side">
          <section className="tf-card tf-card-sm tf-hide-mobile"><div className="tf-side-head"><ClipboardCheck className="h-5 w-5" aria-hidden="true" /><h3>Protocol preview</h3></div><Preview study={study} active={step} onJump={go} /><div className="tf-row"><button type="button" className="tf-btn" onClick={exportDesign}><Download className="h-4 w-4" aria-hidden="true" /> JSON</button><button type="button" className="tf-btn" onClick={exportMd}>Markdown</button><button type="button" className="tf-btn" onClick={share}>{copied ? "Link copied" : "Review link"}</button></div></section>
          <section className="tf-card tf-card-sm"><div className="tf-side-head"><AlertTriangle className="h-5 w-5" aria-hidden="true" /><h3>To check</h3></div><ul className="tf-todo">{challenge.slice(0, 5).map(item => <li key={item.text}><span aria-hidden="true">!</span> <strong>{item.level}</strong> · {item.text}</li>)}{challenge.length === 0 && <li className="ok"><span aria-hidden="true">✓</span> No structural alert detected by the local rules.</li>}</ul></section>
        </aside>
      </div>
    </div>

    <div className="tf-printdoc"><pre>{toMarkdown(study)}</pre></div>
    {drawer === "etapes" && <Drawer title="The steps" onClose={() => setDrawer(null)}>{PHASES.map((p, k) => <section key={p.id} className="tf-dgroup"><h3>{k + 1}. {p.label}</h3><ol>{p.keys.map(id => { const i = steps.findIndex(s => s[0] === id); const st = states[i]; return <li key={id}><button type="button" aria-current={id === step ? "step" : undefined} className={`tf-step ${id === step ? "is-on" : ""}`} onClick={() => go(id)}><span className="tf-pv-n">{i + 1}</span><span>{steps[i][1]}</span><span className={`tf-chip tf-${st.replace(" ", "-")}`}><span aria-hidden="true">{STATE_ICON[st]}</span> {STATE_LABEL[st]}</span></button></li>; })}</ol></section>)}</Drawer>}
    {drawer === "apercu" && <Drawer title="Protocol preview" onClose={() => setDrawer(null)}><Preview study={study} active={step} onJump={go} /></Drawer>}
  </EnShell>;
}

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) { const id = useId(); return <div className="grid gap-2"><Label htmlFor={id} className="font-semibold text-[#29484a]">{label}</Label>{Children.map(children, c => isValidElement(c) ? cloneElement(c as any, { id }) : c)}{hint && <p className="text-xs leading-5 text-[#5b6f69]">{hint}</p>}</div>; }
function Text({ value, onChange, placeholder, id }: { value: string; onChange: (v: string) => void; placeholder?: string; id?: string }) { return <Input id={id} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />; }
function Area({ value, onChange, placeholder, id }: { value: string; onChange: (v: string) => void; placeholder?: string; id?: string }) { return <Textarea id={id} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="min-h-28" />; }

function QuestionStep({ study, update }: { study: StudyState; update: any }) { return <div className="grid gap-5"> <Field label="Working title"><Text value={study.title} onChange={v => update("title", v)} placeholder="E.g. Multicentre randomised trial…" /></Field><Field label="Scientific question" hint="A clear question must link population, intervention, comparator, outcome and time horizon."><Area value={study.question} onChange={v => update("question", v)} /></Field><div className="grid gap-5 md:grid-cols-2"><Field label="Population"><Text value={study.population} onChange={v => update("population", v)} /></Field><Field label="Intervention / exposure"><Text value={study.intervention} onChange={v => update("intervention", v)} /></Field><Field label="Comparator"><Text value={study.comparator} onChange={v => update("comparator", v)} /></Field><Field label="Time horizon"><Text value={study.time} onChange={v => update("time", v)} placeholder="E.g. 12 months" /></Field></div></div>; }
function ObjectiveStep({ study, update }: { study: StudyState; update: any }) { return <div className="grid gap-5"><Field label="Primary objective"><Area value={study.objective} onChange={v => update("objective", v)} /></Field><div className="rounded-xl border border-[#dbe8e3] bg-[#f7fbf9] p-5"><p className="flex items-center gap-2 font-bold text-[#173f43]"><Target className="h-4 w-4 text-[#2a8171]" />Quality question</p><p className="mt-2 text-sm leading-6 text-[#365f56]">The primary objective must be traceable to a primary endpoint, an estimand, a primary analysis and a sample size calculation.</p></div></div>; }
function PopulationStep({ study, update }: { study: StudyState; update: any }) { return <div className="grid gap-5"><Field label="Study population"><Area value={study.population} onChange={v => update("population", v)} placeholder="Target population, setting, disease, stage, age…" /></Field><div className="grid gap-5 md:grid-cols-2"><Field label="Inclusion criteria"><Area value={study.quality} onChange={v => update("quality", v)} placeholder="Operational criteria…" /></Field><Field label="Exclusion criteria"><Area value={study.risks} onChange={v => update("risks", v)} placeholder="Exclusion criteria…" /></Field></div></div>; }
function InterventionStep({ study, update }: { study: StudyState; update: any }) { return <div className="grid gap-5"><Field label="Intervention"><Area value={study.intervention} onChange={v => update("intervention", v)} /></Field><Field label="Comparator"><Area value={study.comparator} onChange={v => update("comparator", v)} /></Field><div className="grid gap-5 md:grid-cols-2"><Field label="Follow-up / adherence"><Text value={study.followUp} onChange={v => update("followUp", v)} /></Field><Field label="Safety"><Area value={study.safety} onChange={v => update("safety", v)} /></Field></div></div>; }
function OutcomeStep({ study, update }: { study: StudyState; update: any }) { return <div className="grid gap-5"><Field label="Primary endpoint"><Area value={study.outcome} onChange={v => update("outcome", v)} /></Field><div className="grid gap-5 md:grid-cols-2"><Field label="Endpoint type"><select className="h-10 w-full max-w-full rounded-md border border-[#cbded7] bg-white px-3 text-sm" value={study.endpointType} onChange={e => update("endpointType", e.target.value)}><option>Binary</option><option>Continuous</option><option>Time to event</option><option>Composite</option><option>Ordinal</option><option>Repeated / longitudinal</option></select></Field><Field label="Assessment time"><Text value={study.time} onChange={v => update("time", v)} /></Field><Field label="Estimand strategy"><select className="h-10 w-full max-w-full rounded-md border border-[#cbded7] bg-white px-3 text-sm" value={study.estimandStrategy} onChange={e => update("estimandStrategy", e.target.value)}><option>To be defined</option><option>Treatment policy</option><option>Hypothetical</option><option>Composite</option><option>While on treatment</option><option>Principal stratum</option></select></Field></div><div className="rounded-xl bg-[#fff9ed] p-4 text-sm text-[#725725]"><strong>ICH E9(R1):</strong> document intercurrent events and their analysis strategy before freezing the estimand.</div></div>; }
function DesignStep({ study, update }: { study: StudyState; update: any }) { const designs = ["Randomised parallel groups", "Superiority", "Non-inferiority", "Equivalence", "Cross-over", "Cluster randomised", "Stepped-wedge", "Factorial", "Adaptive", "Single arm", "Master protocol / Basket / Umbrella / Platform", "Pragmatic / Decentralised / Hybrid"]; return <div className="grid gap-5"><Field label="Design"><select className="h-10 w-full max-w-full rounded-md border border-[#cbded7] bg-white px-3 text-sm" value={study.design} onChange={e => update("design", e.target.value)}>{designs.map(d => <option key={d}>{d}</option>)}</select></Field><div className="grid gap-5 md:grid-cols-2"><Field label="Randomisation"><select className="h-10 w-full max-w-full rounded-md border border-[#cbded7] bg-white px-3 text-sm" value={study.randomisation} onChange={e => update("randomisation", e.target.value)}><option>Simple</option><option>Blocks</option><option>Stratified</option><option>Stratified by site</option><option>Minimisation</option><option>Cluster</option><option>Covariate-adaptive</option></select></Field><Field label="Blinding"><select className="h-10 w-full max-w-full rounded-md border border-[#cbded7] bg-white px-3 text-sm" value={study.blinding} onChange={e => update("blinding", e.target.value)}><option>Open label</option><option>Single blind</option><option>Double blind</option><option>Blinded endpoint assessment</option><option>Blinded statistician</option></select></Field></div><div className="grid gap-5 md:grid-cols-2"><Field label="Design: conceptual rationale"><Area value={study.sequenceNote} onChange={v => update("sequenceNote", v)} placeholder="Why is this design compatible with the question, the intervention, the comparator and the setting?" /></Field><Field label="Sequence / strata note"><Area value={study.sequenceNote} onChange={v => update("sequenceNote", v)} /></Field></div></div>; }
function SampleStep({ study, update, binaryN, continuousN, survivalD, clusterDE, clusterN }: { study: StudyState; update: any; binaryN: number | null; continuousN: number | null; survivalD: number | null; clusterDE: number; clusterN: number | null }) { return <div className="grid gap-6"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Binary" value={binaryN ? `${binaryN}/groupe` : "—"} /><Metric label="Continuous" value={continuousN ? `${continuousN} total` : "—"} /><Metric label="Events" value={survivalD ? `${survivalD}` : "—"} /><Metric label="Cluster design effect" value={clusterDE.toFixed(2)} /></div><div className="grid gap-5 md:grid-cols-2"><Field label="Alpha"><Input value={study.alpha} onChange={e => update("alpha", e.target.value)} /></Field><Field label="Power"><Input value={study.power} onChange={e => update("power", e.target.value)} /></Field><Field label="Attrition"><Input value={study.attrition} onChange={e => update("attrition", e.target.value)} /></Field><Field label="Hazard ratio (time-to-event)"><Input value={study.hazardRatio} onChange={e => update("hazardRatio", e.target.value)} /></Field><Field label="Control risk (binary)"><Input value={study.pControl} onChange={e => update("pControl", e.target.value)} /></Field><Field label="Intervention risk (binary)"><Input value={study.pTreatment} onChange={e => update("pTreatment", e.target.value)} /></Field><Field label="Mean difference"><Input value={study.meanDifference} onChange={e => update("meanDifference", e.target.value)} /></Field><Field label="Standard deviation"><Input value={study.sd} onChange={e => update("sd", e.target.value)} /></Field><Field label="ICC"><Input value={study.icc} onChange={e => update("icc", e.target.value)} /></Field><Field label="Cluster size"><Input value={study.clusterSize} onChange={e => update("clusterSize", e.target.value)} /></Field><Field label="Target events"><Input value={study.events} onChange={e => update("events", e.target.value)} /></Field><Field label="Adjusted total for clusters (indicative)"><Input value={clusterN ? String(clusterN) : "—"} readOnly /></Field></div><section className="rounded-xl border border-[#edd8aa] bg-[#fffaf0] p-5"><p className="font-bold text-[#704c1b]">Statistical warning</p><p className="mt-2 text-sm leading-6 text-[#765d35]">These formulas are generic planning tools. Stepped-wedge, adaptive designs, non-inferiority, equivalence, longitudinal analyses and complex settings require a specific method and, often, a simulation or a specialised calculation by a biostatistician.</p></section></div>; }
function Metric({ label, value }: { label: string; value: string }) { return <div className="rounded-xl border border-[#dbe8e3] bg-[#f7fbf9] p-4"><p className="text-xs font-bold uppercase tracking-wide text-[#6e8580]">{label}</p><p className="mt-2 text-xl font-bold text-[#0d2b36]">{value}</p></div>; }
function ScheduleStep({ study, update }: { study: StudyState; update: any }) { return <div className="grid gap-5"><Field label="Follow-up duration"><Text value={study.followUp} onChange={v => update("followUp", v)} /></Field><Field label="Visits and windows"><Area value={study.visits} onChange={v => update("visits", v)} placeholder="E.g. Screening D-28 to D0; Baseline D0; M3 ±14d; M6 ±14d; M12 ±30d" /></Field><div className="rounded-xl border border-[#dbe8e3] p-5"><div className="flex items-center gap-2 font-bold text-[#173f43]"><GitBranch className="h-4 w-4 text-[#2a8171]" />Consistency rule</div><p className="mt-2 text-sm leading-6 text-[#365f56]">Each endpoint must have a measurement time point and each critical procedure must appear in the Schedule of Assessments.</p></div></div>; }
function OperationsStep({ study, update }: { study: StudyState; update: any }) { const n = Math.max(0, Number(study.recruitmentCenters) || 0) * Math.max(0, Number(study.monthlyPerCenter) || 0); return <div className="grid gap-5"><div className="grid gap-5 md:grid-cols-2"><Field label="Number of sites"><Input type="number" value={study.recruitmentCenters} onChange={e => update("recruitmentCenters", e.target.value)} /></Field><Field label="Patients / site / month"><Input type="number" value={study.monthlyPerCenter} onChange={e => update("monthlyPerCenter", e.target.value)} /></Field></div><div className="rounded-xl bg-[#edf7f2] p-5"><div className="flex items-center gap-2 font-bold text-[#174b46]"><UsersRound className="h-4 w-4" />Indicative capacity: {n} enrolments / month</div><p className="mt-2 text-sm text-[#5c746e]">This estimate does not replace a site-by-site feasibility study.</p></div><Field label="Operational constraints"><Area value={study.risks} onChange={v => update("risks", v)} /></Field></div>; }
function StatisticsStep({ study, update }: { study: StudyState; update: any }) { return <div className="grid gap-5"><Field label="Primary analysis"><Area value={study.analysis} onChange={v => update("analysis", v)} placeholder="Describe estimand → estimator → model → covariates → analysis population." /></Field><Field label="Missing data"><Area value={study.missingData} onChange={v => update("missingData", v)} /></Field><Field label="Sensitivity analyses"><Area value={study.references} onChange={v => update("references", v)} /></Field></div>; }
function QualityStep({ study, update }: { study: StudyState; update: any }) { return <div className="grid gap-5"><Field label="Critical-to-quality factors"><Area value={study.quality} onChange={v => update("quality", v)} /></Field><Field label="Risks and mitigations"><Area value={study.risks} onChange={v => update("risks", v)} /></Field><Field label="Safety and stopping"><Area value={study.safety} onChange={v => update("safety", v)} /></Field><div className="grid gap-3 rounded-xl bg-[#f7fbf9] p-5 sm:grid-cols-3"><MiniStat label="CTQ" value={study.quality ? "Documented" : "To be defined"} /><MiniStat label="Risks" value={study.risks ? "Documented" : "To be defined"} /><MiniStat label="Safety" value={study.safety ? "Documented" : "To be defined"} /></div></div>; }
function MiniStat({ label, value }: { label: string; value: string }) { return <div><p className="text-xs uppercase tracking-wide text-[#566a64]">{label}</p><p className="mt-1 font-bold text-[#1a4143]">{value}</p></div>; }
function ProtocolStep({ study, spiritItems, consortItems }: { study: StudyState; spiritItems: string[]; consortItems: string[] }) { const doneSpirit = [study.title, study.objective, study.population, study.intervention, study.outcome, study.design, study.analysis].filter(Boolean).length; const doneConsort = [study.title, study.objective, study.population, study.intervention, study.outcome, study.analysis].filter(Boolean).length; return <div className="grid gap-6"><div className="grid gap-4 md:grid-cols-2"><ChecklistCard title="SPIRIT 2025" total={34} done={doneSpirit} items={spiritItems.slice(0, 10)} href="/fr/veille" /><ChecklistCard title="CONSORT 2025" total={30} done={doneConsort} items={consortItems.slice(0, 10)} href="/fr/veille" /></div><div className="rounded-xl border border-[#dbe8e3] bg-[#f8fbfa] p-5"><p className="font-bold text-[#173f43]">Deliverables to prepare</p><div className="mt-3 grid gap-2 sm:grid-cols-2"><Tag text="Protocol synopsis" /><Tag text="Schedule of Assessments" /><Tag text="SAP draft" /><Tag text="Registration dataset" /><Tag text="Risk register" /><Tag text="Reference report" /></div></div></div>; }
function ChecklistCard({ title, total, done, items, href }: { title: string; total: number; done: number; items: string[]; href: string }) { return <article className="rounded-2xl border border-[#dbe8e3] p-5"><div className="flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wide text-[#365f56]">Checklist</p><h3 className="mt-1 font-serif text-xl font-bold text-[#173e43]">{title}</h3></div><div className="text-right"><p className="text-2xl font-bold text-[#0d2b36]">{Math.min(done, total)}/{total}</p><p className="text-xs text-[#6b827c]">indicative</p></div></div><div className="mt-4 grid gap-2">{items.map((x, i) => <div className="flex items-start gap-2 text-sm text-[#536e68]" key={`${title}-${i}`}><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2b8372]" />{x}</div>)}</div><Link href={href} className="mt-4 inline-flex text-sm font-bold text-[#1c7566]">See the references (in French) <ArrowRight className="ml-1 h-4 w-4" /></Link></article>; }
function Tag({ text }: { text: string }) { return <span className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-[#315652] shadow-sm ring-1 ring-[#dbe8e3]">{text}</span>; }
function AuditStep({ completeness, challenge, open, setOpen }: { completeness: number; challenge: Array<{ level: string; text: string }>; open: boolean; setOpen: (v: boolean) => void }) { return <div className="grid gap-6"><div className="rounded-2xl bg-[#0d2b36] p-6 text-white"><div className="flex flex-wrap items-end justify-between gap-5"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#a6d6c6]">Design Health</p><p className="mt-2 text-5xl font-bold">{completeness}%</p><p className="mt-2 max-w-xl text-sm leading-6 text-[#c6ddd6]">Indicative project completeness score. It is not a scientific, statistical or regulatory validation.</p></div><Sparkles className="h-9 w-9 text-[#9fd7c4]" /></div></div><section className="rounded-2xl border border-[#dbe8e3] bg-white p-6"><div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-serif text-2xl font-bold text-[#153e43]">Challenge My Design</h3><Button variant="outline" onClick={() => setOpen(!open)}>{open ? "Hide" : "Analyse"}</Button></div>{open && <div className="mt-5 grid gap-3">{challenge.length ? challenge.map((x, i) => <div key={i} className={`rounded-xl p-4 ${x.level === "CRITICAL" ? "bg-rose-50 text-rose-900" : x.level === "WARNING" ? "bg-[#fff9ed] text-[#735522]" : "bg-[#f2f7f5] text-[#4f6b66]"}`}><strong>{x.level}</strong> — {x.text}</div>) : <div className="rounded-xl bg-[#edf7f2] p-4 text-[#195f53]">No structural alert under the current rules. This does not replace an expert review.</div>}</div>}</section><div className="grid gap-4 sm:grid-cols-3"><Metric label="References" value="ICH / WHO / EMA / FDA / SPIRIT / CONSORT" /><Metric label="Patient data" value="Not required" /><Metric label="Status" value="For human review" /></div></div>; }
