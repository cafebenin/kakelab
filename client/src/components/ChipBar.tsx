import { X } from "lucide-react";

export type Chip = { key: string; label: string; count?: number };
// Quick filter pills (single choice) with counts. Buttons, aria-pressed, keyboard friendly.
export function ChipGroup({ label, chips, value, onChange, allLabel = "Tout" }: { label: string; chips: Chip[]; value: string; onChange: (v: string) => void; allLabel?: string }) {
  return <div className="kl-chips" role="group" aria-label={label}>
    <button type="button" className="kl-chip" aria-pressed={value === "__all__"} onClick={() => onChange("__all__")}>{allLabel}</button>
    {chips.map((c) => <button key={c.key} type="button" className="kl-chip" aria-pressed={value === c.key} onClick={() => onChange(value === c.key ? "__all__" : c.key)}>{c.label}{c.count !== undefined && <small>{c.count}</small>}</button>)}
  </div>;
}
// Active filters, each removable, plus a compact/comfortable view switch kept on this device.
export function ActiveFilters({ active, onClear, compact, setCompact }: { active: { label: string; remove: () => void }[]; onClear: () => void; compact: boolean; setCompact: (b: boolean) => void }) {
  return <div className="kl-active">
    <div className="kl-active-list" aria-live="polite">{active.length === 0 ? <span className="kl-muted">Aucun filtre actif</span> : <>{active.map((a) => <button key={a.label} type="button" className="kl-chip kl-chip-on" onClick={a.remove} aria-label={`Retirer le filtre ${a.label}`}>{a.label}<X size={13} aria-hidden="true" /></button>)}<button type="button" className="kl-link" onClick={onClear}>Tout effacer</button></>}</div>
    <button type="button" className="kl-chip" aria-pressed={compact} onClick={() => setCompact(!compact)}>Vue compacte</button>
  </div>;
}
