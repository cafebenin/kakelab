"use strict";
/* KAKÈLAB — Situation à voix haute (prototype)
   Transcription locale TinyASR (Apache 2.0) en WebAssembly.
   Moteur et modèle téléchargés à la demande depuis les sources officielles,
   mis en cache dans le navigateur. Aucun audio envoyé. */
const $ = (id) => document.getElementById(id);
const status = (s) => { $("status").textContent = s;
  const el = $("mic-state-text"); if (!el) return;
  if (document.body.classList.contains("listening")) el.textContent = "Micro en écoute";
  else if (/Erreur|impossible|refusé/i.test(s)) { document.body.classList.add("mic-error"); el.textContent = "Micro en erreur — clavier disponible"; }
  else if (/Arrêté/i.test(s)) el.textContent = "Micro arrêté";
  else if (/prêt/i.test(s)) el.textContent = "Moteur prêt, micro inactif";
  else if (/Téléchargement/i.test(s)) el.textContent = "Téléchargement du modèle…";
  else el.textContent = "Micro inactif";
};
const WASM_BASE = "https://dkaraush.github.io/tinyasr/web/";
const HF = "https://huggingface.co/TelegramMessenger/TinyASR/resolve/main/models/";
const CACHE = "kakelab-voix-tinyasr-v1";

async function cachedFetch(url, label) {
  let cache = null;
  try { cache = await caches.open(CACHE); const hit = await cache.match(url); if (hit) return hit.arrayBuffer(); } catch (e) { /* cache indisponible */ }
  const r = await fetch(url);
  if (!r.ok) throw new Error(label + " : téléchargement impossible (" + r.status + ")");
  const total = +r.headers.get("content-length") || 0;
  const rd = r.body.getReader(); const parts = []; let got = 0;
  $("dl").hidden = false;
  for (;;) {
    const { done, value } = await rd.read(); if (done) break;
    parts.push(value); got += value.length;
    if (total) { $("dlbar").value = Math.round(100 * got / total); $("dltext").textContent = label + " : " + (got / 1e6).toFixed(1) + " / " + (total / 1e6).toFixed(1) + " Mo"; }
  }
  const buf = await new Blob(parts).arrayBuffer();
  if (cache) { try { await cache.put(url, new Response(buf.slice(0))); } catch (e) { /* quota */ } }
  return buf;
}
async function gunzip(buf) {
  const b = new Uint8Array(buf, 0, Math.min(2, buf.byteLength));
  if (b[0] !== 0x1f || b[1] !== 0x8b) return buf;
  return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}
async function pickWasm() {
  try {
    const b = await cachedFetch(WASM_BASE + "tinyasr-relaxed.wasm", "Moteur TinyASR");
    if (WebAssembly.validate(b)) return b;
  } catch (e) { /* repli ci-dessous */ }
  return cachedFetch(WASM_BASE + "tinyasr.wasm", "Moteur TinyASR");
}

const workerSrc = `
let x=null, MEM=null, M=0, S=0;
const mem=()=>new Uint8Array(MEM.buffer);
function str(p){if(!p)return null;const m=mem();let e=p;while(m[e])e++;return new TextDecoder().decode(m.slice(p,e));}
function put(b){const p=x.tinyasr_alloc(b.length);mem().set(b,p);return[p,b.length];}
function withPcm(a,f){const p=x.tinyasr_alloc(a.length*4);new Float32Array(MEM.buffer,p,a.length).set(a);try{return f(p);}finally{x.tinyasr_dealloc(p,a.length*4);}}
onmessage=async(ev)=>{
  const m=ev.data;
  try{
    if(m.type==="init"){
      const ex=new WebAssembly.Instance(new WebAssembly.Module(m.wasm),{env:{now:()=>performance.now()/1000}}).exports;
      x=ex; MEM=ex.memory;
      const a=put(new Uint8Array(m.model)), v=put(new Uint8Array(m.vad)), err=x.tinyasr_alloc(256);
      M=x.tinyasr_load(a[0],a[1],v[0],v[1],err,256);
      const e=str(err); x.tinyasr_dealloc(err,256);
      if(!M) throw new Error(e||"modèle illisible");
      if(m.para){const pb=put(new Uint8Array(m.para)),pe=x.tinyasr_alloc(256);x.tinyasr_set_para(M,pb[0],pb[1],pe,256);x.tinyasr_dealloc(pe,256);}
      postMessage({type:"ready"});
    }else if(m.type==="start"){
      const l=put(new TextEncoder().encode("fr\\0")), err=x.tinyasr_alloc(512); mem()[err]=0;
      S=x.tinyasr_session_new(M,l[0],x.tinyasr_clock(),1,0,err,512);
      const e=str(err); x.tinyasr_dealloc(err,512);
      if(!S) throw new Error(e||"session impossible");
    }else if(m.type==="audio"){
      if(S) postMessage({type:"events",ev:JSON.parse(str(withPcm(m.x,p=>x.tinyasr_session_push(S,p,m.x.length))))});
    }else if(m.type==="stop"){
      if(S){postMessage({type:"events",ev:JSON.parse(str(x.tinyasr_session_finish(S)))});x.tinyasr_session_free(S);S=0;}
      postMessage({type:"stopped"});
    }
  }catch(err){postMessage({type:"error",text:String(err&&err.message||err)});}
};`;

let worker = null, ready = false, recording = null;
let committed = "", partial = "";
function renderText() {
  const t = (committed + (partial ? " " + partial : "")).trim();
  if (t) $("texte").value = t;
  lexique();
}
function onWorker(ev) {
  const m = ev.data;
  if (m.type === "ready") { ready = true; $("dl").hidden = true; status("Moteur prêt. Cliquez à nouveau sur le micro pour parler."); $("mic").disabled = false; }
  else if (m.type === "error") { status("Erreur de transcription : " + m.text + " Vous pouvez taper au clavier."); stopMic(false); }
  else if (m.type === "events") {
    for (const e of m.ev) {
      if (e.type === "commit" || e.type === "replace") {
        const words = e.words.filter(w => w.text !== "\n" && w.text !== "\n\n").map(w => w.text).join(" ");
        if (e.type === "replace") committed = words; else committed = (committed + " " + words).trim();
        partial = "";
      } else if (e.type === "partial") {
        partial = [...(e.open || []), ...(e.tail || [])].map(w => w.text).join(" ");
      }
    }
    renderText();
  }
}
async function boot() {
  status("Téléchargement du moteur et du modèle français (environ 31 Mo, une seule fois)…");
  const [wasm, model, vad, para] = await Promise.all([
    pickWasm(),
    cachedFetch(HF + "fr-de.tzf.gz", "Modèle français").then(gunzip),
    cachedFetch(HF + "silero_vad.onnx.gz", "Détection de voix").then(gunzip),
    cachedFetch(HF + "tinypar.tpar.gz", "Paragraphes").then(gunzip).catch(() => null),
  ]);
  worker = new Worker(URL.createObjectURL(new Blob([workerSrc], { type: "text/javascript" })));
  worker.onmessage = onWorker;
  const transfer = [wasm, model, vad].concat(para ? [para] : []);
  worker.postMessage({ type: "init", wasm, model, vad, para }, transfer);
}
async function openMic(onChunk) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  const ctx = new AudioContext();
  const proc = "class P extends AudioWorkletProcessor{constructor(){super();this.r=sampleRate/16000;this.t=0;this.o=[]}" +
    "process(i){const c=i[0][0];if(!c)return true;let t=this.t;while(t<c.length-1){const k=Math.floor(t),f=t-k;this.o.push(c[k]+(c[k+1]-c[k])*f);t+=this.r}this.t=t-c.length;" +
    "if(this.o.length>=640){const o=Float32Array.from(this.o);this.o=[];this.port.postMessage(o,[o.buffer])}return true}}registerProcessor('p',P)";
  await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([proc], { type: "text/javascript" })));
  const src = ctx.createMediaStreamSource(stream), node = new AudioWorkletNode(ctx, "p");
  node.port.onmessage = (ev) => onChunk(ev.data);
  src.connect(node);
  if (ctx.state === "suspended") await ctx.resume();
  return { stream, ctx };
}
async function startMic() {
  if (!ready) { $("mic").disabled = true; try { await boot(); } catch (e) { status("Chargement impossible : " + e.message + " Vérifiez la connexion, ou tapez au clavier."); $("mic").disabled = false; } return; }
  try {
    committed = $("texte").value.trim(); partial = "";
    worker.postMessage({ type: "start" });
    recording = await openMic((x) => worker.postMessage({ type: "audio", x }, [x.buffer]));
    document.body.classList.remove("mic-error"); document.body.classList.add("listening");
    $("mic").disabled = true; $("mic").classList.add("rec"); $("stop").disabled = false;
    status("Écoute… parlez, puis cliquez Arrêter. Aucun audio n’est envoyé.");
  } catch (e) { status("Micro refusé ou indisponible : " + e.message + " Vous pouvez taper au clavier."); }
}
function stopMic(announce = true) {
  if (recording) { recording.stream.getTracks().forEach(t => t.stop()); recording.ctx.close(); recording = null; }
  if (worker && ready) worker.postMessage({ type: "stop" });
  document.body.classList.remove("listening");
  $("mic").disabled = false; $("mic").classList.remove("rec"); $("stop").disabled = true;
  if (announce) status("Arrêté. Relisez et corrigez le texte, puis cliquez M’orienter.");
  lexique();
}
$("mic").addEventListener("click", startMic);
$("stop").addEventListener("click", () => stopMic(true));
$("effacer").addEventListener("click", () => { committed = ""; partial = ""; $("texte").value = ""; $("orientation").innerHTML = ""; lexique(); });

const LEX = [
  [/\bs[ée] a\b/gi, "SAE"], [/\bsusar\b/gi, "SUSAR"], [/\ba r c\b/gi, "ARC"], [/\bc r a\b/gi, "CRA"],
  [/\bcapa\b/gi, "CAPA"], [/\brbqm\b/gi, "RBQM"], [/\becrf\b/gi, "eCRF"], [/\betmf\b/gi, "eTMF"],
];
function lexique() {
  const box = $("lexique"); box.innerHTML = "";
  const t = $("texte").value;
  for (const [re, mot] of LEX) {
    if (re.test(t) && !t.includes(mot)) {
      const b = document.createElement("button"); b.type = "button";
      b.textContent = "Corriger en " + mot;
      b.addEventListener("click", () => { $("texte").value = $("texte").value.replace(re, mot); lexique(); });
      box.appendChild(b);
    }
    re.lastIndex = 0;
  }
}
$("texte").addEventListener("input", lexique);

const ROUTES = [
  { mots: ["sae", "susar", "événement grave", "evenement grave", "sécurité", "securite", "pharmacovigilance"], titre: "Sécurité : SAE / SUSAR", texte: "Ouvrez la boîte à outils de la passerelle situation, outil 2 « Échéance SAE / SUSAR » : saisissez le délai exact de votre protocole, aucun délai universel n’est appliqué.", lien: "/situation/", lienTexte: "Passerelle situation et outils" },
  { mots: ["fenêtre", "fenetre", "visite", "tolérance", "tolerance", "hors fenêtre"], titre: "Fenêtre de visite", texte: "Outil 1 « Fenêtre de visite » de la passerelle situation : date de référence, jour cible, tolérance. Vérifiez J0 ou J1 dans le protocole.", lien: "/situation/", lienTexte: "Passerelle situation et outils" },
  { mots: ["monitoring", "arc", "cra", "monitorée", "monitoree"], titre: "Monitoring ARC / CRA", texte: "Checklists par rôle et moment (outil 10) et parcours métiers de la passerelle situation.", lien: "/situation/", lienTexte: "Passerelle situation" },
  { mots: ["capa", "déviation", "deviation", "qualité", "qualite", "audit"], titre: "Qualité, déviations, CAPA", texte: "Outil 3 « Suivi d’actions et CAPA » et matrice de risques RBQM (outil 4).", lien: "/situation/", lienTexte: "Passerelle situation et outils" },
  { mots: ["recrutement", "inclusion", "screening"], titre: "Recrutement", texte: "Projection de recrutement (outil 7) et taille d’échantillon pédagogique (outil 8).", lien: "/situation/", lienTexte: "Passerelle situation et outils" },
  { mots: ["éthique", "ethique", "autorisation", "soumission", "réglementation", "reglementation"], titre: "Éthique et autorisations", texte: "Suivi des soumissions éthique / autorité (outil 14) et repères pays d’Afrique de l’Ouest à revérifier à la source.", lien: "/situation/", lienTexte: "Passerelle situation" },
  { mots: ["consentement"], titre: "Consentement", texte: "Cas de consentement et modèles KAKÈLAB existants.", lien: "/fr/consentement-cas", lienTexte: "Cas de consentement" },
  { mots: ["formation", "gcp", "quiz", "entraînement", "entrainement"], titre: "Formation", texte: "Entraînement, quiz et formations gratuites repérées.", lien: "/fr/entrainement", lienTexte: "Entraînement" },
];
$("orienter").addEventListener("click", () => {
  const t = $("texte").value.toLowerCase();
  const out = $("orientation");
  if (!t.trim()) { out.innerHTML = "<p>Décrivez d’abord votre situation, à la voix ou au clavier.</p>"; return; }
  const hits = ROUTES.filter(r => r.mots.some(m => t.includes(m)));
  if (!hits.length) {
    out.innerHTML = "<div class='card'><h3>Orientation générale</h3><p>Je n’ai pas reconnu de mot-clé précis. Partez de la passerelle situation : seize portes d’entrée, annuaires vérifiés et boîte à outils complète.</p><p><a href='/situation/'>Ouvrir la passerelle situation</a> · <a href='/fr/outils'>Les 13 outils pratiques</a></p></div>";
    return;
  }
  out.innerHTML = hits.map(r =>
    "<div class='card'><h3>" + r.titre + "</h3><p>" + r.texte + "</p><p><a href='" + r.lien + "'>" + r.lienTexte + "</a></p></div>"
  ).join("");
});
lexique();
