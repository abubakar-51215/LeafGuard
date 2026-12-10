"use client";

import { PLANTS, PlantId } from "@/lib/plants";
import { PlantIcon } from "./LeafMark";

/** Choose which plant's model to use. Native radio buttons, so arrow keys and screen readers work. */
export default function PlantPicker({ value, onChange, disabled }: {
  value: PlantId; onChange: (p: PlantId) => void; disabled?: boolean;
}) {
  return (
    <fieldset disabled={disabled} className="disabled:opacity-60">
      <legend className="mb-3 text-sm font-semibold text-ink/80">1. Which plant is the leaf from?</legend>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {PLANTS.map((p) => {
          const active = p.id === value;
          return (
            <label key={p.id}
              className={`group relative flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 p-3 text-center transition duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-accent sm:flex-row sm:justify-start sm:gap-3 sm:p-4 sm:text-left ${
                active ? "border-accent bg-accent/10 shadow-[0_10px_24px_-14px_rgb(255_122_26/.8)]" : "border-ink/10 bg-surface hover:border-ink/30"}`}>
              <input type="radio" name="plant" value={p.id} checked={active} onChange={() => onChange(p.id)} className="sr-only" />
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-colors ${active ? "bg-accent text-ink" : "bg-ink/5 text-ink/70 group-hover:bg-ink/10"}`}>
                <PlantIcon plant={p.id} className="h-7 w-7" />
              </span>
              <span className="min-w-0">
                <span className="block text-lg font-semibold leading-tight text-ink">{p.name} leaf</span>
                <span className="block text-xs text-ink/70">{p.tagline}</span>
              </span>
              {active && <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-accent" aria-hidden="true" />}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
