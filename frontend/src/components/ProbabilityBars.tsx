"use client";

import { useEffect, useState } from "react";
import { classTitle } from "@/lib/plants";

interface Props {
  plant: string;
  probabilities: Record<string, number>;
  threshold: number;
  multiLabel?: boolean; // true = apple (sigmoid), false = mango/lemon (softmax)
}

const SHORT_LIST = 6; // plants with many classes (lemon: 18) first show only the top ones

/** One bar per class. The dashed line marks the decision threshold. */
export default function ProbabilityBars({ plant, probabilities, threshold, multiLabel = true }: Props) {
  // bars start at 0 and grow, so the animation plays after mount
  const [shown, setShown] = useState(false);
  const [showAll, setShowAll] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const rows = Object.entries(probabilities).sort((a, b) => b[1] - a[1]);
  const long = rows.length > SHORT_LIST + 2;
  const visible = long && !showAll ? rows.slice(0, SHORT_LIST) : rows;

  return (
    <div>
      <ul className="space-y-3">
        {visible.map(([label, p], i) => {
          // single-label: only the top class can count
          const above = p >= threshold && (multiLabel || i === 0);
          const color = !above ? "bg-ink/25" : label === "healthy" ? "bg-ok" : "bg-bad";
          const name = classTitle(plant, label);
          return (
            <li key={label}>
              <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
                <span className={above ? "font-semibold" : "text-ink/75"}>{name}</span>
                <span className="font-mono tabular-nums">{(p * 100).toFixed(1)}%</span>
              </div>
              <div
                className="relative h-3 rounded-full bg-ink/10"
                role="meter" aria-label={name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)}
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-1000 ease-out ${color}`}
                  style={{ width: shown ? `${Math.max(p * 100, 1)}%` : "0%", transitionDelay: `${Math.min(i, 8) * 80}ms` }}
                />
                {/* threshold marker */}
                <span className="absolute -top-1 bottom-[-4px] w-0 border-l-2 border-dashed border-ink/60" style={{ left: `${threshold * 100}%` }} aria-hidden="true" />
              </div>
            </li>
          );
        })}
      </ul>

      {long && (
        <button type="button" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll}
          className="mt-4 min-h-11 rounded-lg px-1 text-sm font-semibold text-accent-deep underline-offset-4 hover:underline">
          {showAll ? `Show only the top ${SHORT_LIST}` : `Show all ${rows.length} classes`}
        </button>
      )}

      <p className="mt-3 flex items-start gap-2 text-xs text-ink/70">
        <span className="mt-0.5 inline-block h-3 w-0 shrink-0 border-l-2 border-dashed border-ink/60" aria-hidden="true" />
        {multiLabel
          ? `Dashed line = decision threshold (${Math.round(threshold * 100)}%). Each class is scored on its own; a class counts only above the line.`
          : `Scores add up to 100%. The model picks the top class, but only trusts it above the dashed line (${Math.round(threshold * 100)}%).`}
      </p>
    </div>
  );
}
