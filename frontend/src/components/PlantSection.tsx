"use client";

import { useEffect, useState } from "react";
import { DEFAULT_PLANT, PLANT_IDS, PlantId, getPlant } from "@/lib/plants";
import Analyzer from "./Analyzer";
import Reveal from "./Reveal";

const STORAGE_KEY = "leafguard.plant";

/** The "Check a leaf" and "What it detects" sections. Both follow the chosen plant. */
export default function PlantSection() {
  const [plant, setPlant] = useState<PlantId>(DEFAULT_PLANT);

  // Remember the last chosen plant (read after mount, so server and browser HTML match).
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as PlantId | null;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved && PLANT_IDS.includes(saved)) setPlant(saved);
  }, []);

  function choose(p: PlantId) {
    setPlant(p);
    localStorage.setItem(STORAGE_KEY, p);
  }

  const info = getPlant(plant);
  const diseases = info.classes.filter((c) => c.id !== "healthy").length;

  return (
    <>
      {/* ANALYZER */}
      <section id="analyze" className="scroll-mt-20 border-t border-ink/10 bg-ink/[.03] py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <p className="font-mono text-xs uppercase tracking-[.25em] text-accent-deep">Try it</p>
            <h2 className="mt-2 mb-8 text-3xl font-semibold tracking-tight sm:text-4xl">Check a leaf</h2>
          </Reveal>
          <Analyzer plant={plant} onPlantChange={choose} />
        </div>
      </section>

      {/* WHAT IT DETECTS (for the chosen plant) */}
      <section className="bg-ink py-14 text-base sm:py-20" aria-labelledby="detects-title">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <p className="font-mono text-xs uppercase tracking-[.25em] text-accent">What the {info.name.toLowerCase()} model detects</p>
            <h2 id="detects-title" className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              {diseases} problems and one healthy class
            </h2>
            <p className="mt-3 max-w-2xl text-base/70">
              {info.multiLabel
                ? "One leaf can show several of these at once, so each one gets its own score."
                : "The model picks the single class that fits best; all scores add up to 100%."}
            </p>
          </Reveal>
          <ul key={plant} className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {info.classes.map((d, i) => (
              <li key={d.id} className="anim-rise" style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}>
                <div className="group h-full rounded-2xl bg-ink-soft p-6 ring-1 ring-base/10 transition duration-300 hover:-translate-y-1.5 hover:ring-accent">
                  <span className="font-mono text-sm text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-3 text-xl font-semibold">{d.title}</h3>
                  <p className="mt-2 text-base/70">{d.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
