// Local progress passport: pages visited, stored on this device only (localStorage, no network, no account).
const KEY = "kl-passport-v1";
export function readPassport(): string[] {
  try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 300) : []; } catch { return []; }
}
export function recordVisit(path: string) {
  const p = path.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  if (!/^\/(fr|en)\/./.test(p)) return;
  try { const cur = readPassport(); if (!cur.includes(p)) { cur.push(p); localStorage.setItem(KEY, JSON.stringify(cur.slice(-300))); window.dispatchEvent(new Event("kl-passport")); } } catch { /* storage unavailable */ }
}
export function resetPassport() { try { localStorage.removeItem(KEY); window.dispatchEvent(new Event("kl-passport")); } catch { /* storage unavailable */ } }
