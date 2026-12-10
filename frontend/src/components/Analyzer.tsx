"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, PredictResponse, formatSize, predict, validateFile } from "@/lib/api";
import { PlantId, getPlant } from "@/lib/plants";
import PlantPicker from "./PlantPicker";
import ResultCard from "./ResultCard";
import UploadZone from "./UploadZone";

type Phase = "idle" | "loading" | "done" | "error";

export default function Analyzer({ plant, onPlantChange }: { plant: PlantId; onPlantChange: (p: PlantId) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [error, setError] = useState<{ kind: string; message: string } | null>(null);

  // On phones the result appears below the photo, so scroll it into view.
  const resultRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if ((phase === "done" || phase === "error") && window.innerWidth < 1024) {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [phase]);

  // Free the preview memory when the image changes / page closes.
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  // A result belongs to one plant's model. When the plant changes, keep the photo but
  // drop the old result, so the user presses "Analyze" again with the new model.
  function changePlant(p: PlantId) {
    onPlantChange(p);
    setResult(null);
    if (phase === "done" || (phase === "error" && error?.kind !== "bad_file")) {
      setError(null);
      setPhase("idle");
    }
  }

  const reset = useCallback(() => {
    setFile(null); setPreviewUrl(null); setResult(null); setError(null); setPhase("idle");
  }, []);

  // "Try another photo": clear everything and go back up to the "Check a leaf" section.
  const resetAndScroll = useCallback(() => {
    reset();
    document.getElementById("analyze")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [reset]);

  function choose(f: File) {
    const problem = validateFile(f);
    setResult(null);
    if (problem) {
      setFile(null); setPreviewUrl(null);
      setError({ kind: "bad_file", message: problem });
      setPhase("error");
      return;
    }
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    setError(null);
    setPhase("idle");
  }

  async function analyze() {
    if (!file) return;
    setPhase("loading"); setError(null);
    try {
      setResult(await predict(file, plant));
      setPhase("done");
    } catch (e) {
      const err = e instanceof ApiError ? e : new ApiError("server", "Something went wrong. Please try again.");
      setError({ kind: err.kind, message: err.message });
      setPhase("error");
    }
  }

  const loading = phase === "loading";

  const plantName = getPlant(plant).name;

  return (
    <div className="space-y-6">
    <PlantPicker value={plant} onChange={changePlant} disabled={loading} />
    <div className="grid items-stretch gap-6 lg:grid-cols-2 lg:gap-8">
      {/* LEFT: upload / preview (stays in view while a long result is read) */}
      <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        {previewUrl && file ? (
          <div className="anim-rise space-y-4">
            <div className="relative overflow-hidden rounded-3xl border border-ink/10 bg-ink/5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl} alt={`Preview of ${file.name}`} className="aspect-[4/3] w-full object-cover" />
              {loading && (
                <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                  <div className="absolute inset-0 bg-ink/20" />
                  <div className="anim-scan absolute left-0 right-0 h-1 bg-accent shadow-[0_0_24px_6px_rgb(255_122_26/.7)]" />
                </div>
              )}
            </div>
            <div className="flex items-center justify-between gap-3 text-sm">
              <p className="min-w-0 truncate"><span className="font-semibold">{file.name}</span> <span className="text-ink/70">· {formatSize(file.size)}</span></p>
              <button type="button" onClick={reset} disabled={loading}
                className="min-h-11 shrink-0 rounded-lg px-3 font-semibold text-accent-deep underline-offset-4 hover:underline disabled:opacity-40">
                Remove
              </button>
            </div>
          </div>
        ) : (
          <UploadZone onFile={choose} />
        )}

        <button
          type="button"
          onClick={analyze}
          disabled={!file || loading || phase === "done"}
          className="flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-accent px-6 text-lg font-bold text-ink transition hover:brightness-95 active:scale-[.99] disabled:cursor-not-allowed disabled:bg-ink/10 disabled:text-ink/50"
        >
          {loading ? (<><span className="anim-spin h-5 w-5 rounded-full border-[3px] border-ink/30 border-t-ink" aria-hidden="true" />Analyzing…</>) : `Analyze ${plantName.toLowerCase()} leaf`}
        </button>
        {!file && phase !== "error" && <p className="text-center text-sm text-ink/70">Add a photo to enable analysis.</p>}
      </div>

      {/* RIGHT: status area (fixed place, so the page does not jump) */}
      <div ref={resultRef} aria-live="polite" className="scroll-mt-24 lg:min-h-[28rem]">
        {phase === "idle" && !result && <Hints hasFile={!!file} plantName={plantName} />}
        {loading && <Skeleton />}
        {phase === "done" && result && <ResultCard key={result.plant} result={result} onReset={resetAndScroll} />}
        {phase === "error" && error && <ErrorBox error={error} canRetry={!!file} onRetry={analyze} onReset={resetAndScroll} />}
      </div>
    </div>
    </div>
  );
}

function Hints({ hasFile, plantName }: { hasFile: boolean; plantName: string }) {
  const leaf = `${plantName.toLowerCase()} leaf`;
  const aLeaf = `${/^[aeiou]/i.test(plantName) ? "an" : "a"} ${leaf}`; // "an apple leaf", "a mango leaf"
  const tips = [`Using the ${plantName} model: upload ${aLeaf} only`, "Take a close photo of one leaf", "Use daylight, avoid dark or blurry shots", "Keep the leaf in the centre of the frame"];
  return (
    <div className="flex h-full min-h-[22rem] flex-col justify-center rounded-3xl border border-ink/10 bg-surface p-6 sm:p-8">
      <p className="font-mono text-xs uppercase tracking-widest text-accent-deep">{hasFile ? "Ready" : "Step 2"}</p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight">{hasFile ? `Press “Analyze ${leaf}”` : `Add ${aLeaf} photo`}</h2>
      <ul className="mt-5 space-y-3">
        {tips.map((t, i) => (
          <li key={t} className="anim-rise flex items-center gap-3 text-ink/80" style={{ animationDelay: `${i * 120}ms` }}>
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink text-xs font-bold text-base">{i + 1}</span>
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="h-full min-h-[22rem] space-y-5 rounded-3xl border border-ink/10 bg-surface p-6 sm:p-8" role="status" aria-label="Analyzing your photo">
      <div className="skeleton h-8 w-40 rounded-full" />
      <div className="skeleton h-10 w-3/4 rounded-xl" />
      <div className="space-y-4 pt-2">
        {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="skeleton h-4 rounded-full" style={{ width: `${95 - i * 9}%` }} />)}
      </div>
      <p className="text-sm text-ink/70">The model is looking at your leaf…</p>
    </div>
  );
}

function ErrorBox({ error, canRetry, onRetry, onReset }: {
  error: { kind: string; message: string }; canRetry: boolean; onRetry: () => void; onReset: () => void;
}) {
  const titles: Record<string, string> = {
    offline: "Server is not reachable", bad_file: "That file cannot be used", too_large: "Photo is too large", server: "Something went wrong",
  };
  return (
    <div role="alert" className="anim-rise flex h-full min-h-[22rem] flex-col justify-center rounded-3xl border border-bad/30 bg-bad/5 p-6 sm:p-8">
      <h2 className="text-xl font-semibold text-bad">{titles[error.kind] ?? titles.server}</h2>
      <p className="mt-2 text-ink/85">{error.message}</p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        {canRetry && error.kind !== "bad_file" && error.kind !== "too_large" && (
          <button type="button" onClick={onRetry} className="min-h-12 rounded-xl bg-accent px-6 font-semibold text-ink hover:brightness-95">Try again</button>
        )}
        <button type="button" onClick={onReset} className="min-h-12 rounded-xl border border-ink/30 px-6 font-semibold hover:bg-ink/5">Choose another photo</button>
      </div>
    </div>
  );
}
