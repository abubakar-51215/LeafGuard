"use client";

import { useEffect, useState } from "react";
import { PredictResponse, Status } from "@/lib/api";
import { classTitle, getPlant } from "@/lib/plants";
import ProbabilityBars from "./ProbabilityBars";

const STATUS_STYLE: Record<Status, { label: string; text: string; bg: string; dot: string }> = {
  healthy:          { label: "Looks healthy",     text: "text-ok",   bg: "bg-ok/10",   dot: "bg-ok" },
  uncertain:        { label: "Not confident",     text: "text-warn", bg: "bg-warn/10", dot: "bg-warn" },
  disease_detected: { label: "Disease detected",  text: "text-bad",  bg: "bg-bad/10",  dot: "bg-bad" },
};

/** Counts from 0 up to `target` so the number feels alive. */
function useCountUp(target: number, ms = 900) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min((now - start) / ms, 1);
      setValue(target * (1 - Math.pow(1 - t, 3))); // ease-out
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, ms]);
  return value;
}

export default function ResultCard({ result, onReset }: { result: PredictResponse; onReset: () => void }) {
  const plant = getPlant(result.plant);
  const leafName = `${plant.name.toLowerCase()} leaf`;
  const article = /^[aeiou]/i.test(plant.name) ? "an" : "a";
  const title = (label: string) => classTitle(result.plant, label);
  const notLeaf = result.looks_like_leaf === false; // photo is not a leaf at all
  const [showAnyway, setShowAnyway] = useState(false); // "not a leaf", but the user wants the scores
  const style = notLeaf ? { ...STATUS_STYLE.uncertain, label: `Not ${article} ${leafName}` } : STATUS_STYLE[result.status];
  const uncertain = result.status === "uncertain";

  // The big number: best detection, or the best guess if uncertain. Hidden for "not a leaf".
  const top = notLeaf ? undefined : uncertain ? result.top_guesses[0] : result.detected[0];
  const pct = useCountUp((top?.probability ?? 0) * 100);

  const headline = notLeaf
    ? `This doesn't look like ${article} ${leafName}`
    : uncertain
      ? "Not sure about this one"
      : result.detected.map((d) => title(d.label)).join(" + ");

  return (
    <article className="anim-rise space-y-7 rounded-3xl border border-ink/10 bg-surface p-5 sm:p-7" aria-labelledby="result-title">
      {/* status + headline */}
      <header>
        <span className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold ${style.bg} ${style.text}`}>
          <span className={`h-2.5 w-2.5 rounded-full ${style.dot}`} aria-hidden="true" />
          {style.label}
        </span>

        <div className="mt-4 flex items-end justify-between gap-4">
          <h2 id="result-title" className="text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">{headline}</h2>
          {top && (
            <div className="shrink-0 text-right">
              <div className={`font-mono text-4xl font-semibold tabular-nums sm:text-5xl ${uncertain ? "text-ink/50" : ""}`}>
                {pct.toFixed(0)}<span className="text-2xl">%</span>
              </div>
              <div className="text-xs text-ink/70">{uncertain ? "best guess" : "confidence"}</div>
            </div>
          )}
        </div>
        <p className="mt-3 text-ink/80">{result.message}</p>
        {!notLeaf && (
          <p className="mt-4 flex gap-2 rounded-xl border border-warn/30 bg-warn/10 p-3 text-sm text-ink/85">
            <span aria-hidden="true">⚠</span>
            <span>This result comes from the <strong>{plant.name.toLowerCase()}</strong> model. If your photo shows a different plant, choose that plant above and analyze again (only apple, mango and lemon are supported).</span>
          </p>
        )}
      </header>

      {/* uncertain: show the top 2 guesses in a muted style */}
      {notLeaf && (
        <section aria-label="Tips" className="rounded-2xl border border-dashed border-ink/25 p-4">
          <h3 className="text-sm font-semibold">For a good result</h3>
          <ul className="mt-2 space-y-1.5 text-sm text-ink/80">
            <li>• Photograph one {leafName}, close up, filling most of the frame.</li>
            <li>• Use daylight and keep the photo sharp.</li>
            <li>• Faces, hands, tables and other plants are not supported.</li>
            <li>• Is it a different plant? Choose it above and analyze again.</li>
          </ul>
          <p className="mt-3 text-sm text-ink/75">
            The check looks for green leaf colours, so a very dry or brown leaf can be flagged by mistake.
          </p>
          <button type="button" onClick={() => setShowAnyway((v) => !v)} aria-expanded={showAnyway}
            className="mt-3 min-h-11 rounded-lg border border-ink/30 px-4 text-sm font-semibold transition hover:bg-ink/5">
            {showAnyway ? "Hide the model's guess" : "Show the model's guess anyway"}
          </button>
        </section>
      )}

      {notLeaf && showAnyway && (
        <section aria-label="Model guess for a photo that may not be a leaf" className="anim-rise space-y-3 rounded-2xl border border-warn/30 bg-warn/5 p-4">
          <h3 className="text-sm font-semibold">Model guess (use with care)</h3>
          <p className="text-sm text-ink/80">
            Best guess: <strong>{title(result.top_guesses[0]?.label ?? "")}</strong>{" "}
            ({((result.top_guesses[0]?.probability ?? 0) * 100).toFixed(1)}%). The model gives scores to any photo, even one that is not a leaf.
          </p>
          <ProbabilityBars plant={result.plant} probabilities={result.probabilities} threshold={result.threshold} multiLabel={result.multi_label} />
        </section>
      )}

      {uncertain && !notLeaf && (
        <section aria-label="Top guesses" className="rounded-2xl border border-dashed border-ink/25 p-4">
          <h3 className="text-sm font-semibold">Closest guesses (low confidence)</h3>
          <ul className="mt-2 space-y-1 text-sm text-ink/70">
            {result.top_guesses.map((g) => (
              <li key={g.label} className="flex justify-between">
                <span>{title(g.label)}</span>
                <span className="font-mono tabular-nums">{(g.probability * 100).toFixed(1)}%</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* every class of this plant */}
      {!notLeaf && (
        <section aria-label="All class probabilities">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink/70">All classes</h3>
          <ProbabilityBars plant={result.plant} probabilities={result.probabilities} threshold={result.threshold} multiLabel={result.multi_label} />
        </section>
      )}

      {/* advice */}
      {result.advice.map((a) => (
        <section key={a.label} className="space-y-4 border-t border-ink/10 pt-6" aria-label={`Advice for ${a.title}`}>
          <div>
            <h3 className="font-semibold">What is this? <span className="font-normal text-ink/70">· {a.title}</span></h3>
            <p className="mt-1 text-ink/80">{a.what_it_is}</p>
          </div>
          <div>
            <h3 className="font-semibold">What can you do?</h3>
            <ul className="mt-2 space-y-2">
              {a.what_to_do.map((step) => (
                <li key={step} className="flex gap-3 text-ink/80">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  {step}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <p className="rounded-xl bg-ink/5 p-3 text-xs leading-relaxed text-ink/75">
        LeafGuard is a student project. The result is an AI estimate, not a diagnosis. For important decisions please ask an agriculture expert.
      </p>

      <button type="button" onClick={onReset}
        className="min-h-12 w-full rounded-xl bg-ink px-6 font-semibold text-base transition hover:bg-ink/90 active:scale-[.98] sm:w-auto">
        Try another photo
      </button>
    </article>
  );
}
