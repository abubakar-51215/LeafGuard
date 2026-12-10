import type { Metadata } from "next";
import Link from "next/link";
import { PlantIcon } from "@/components/LeafMark";
import { PLANTS } from "@/lib/plants";

export const metadata: Metadata = { title: "How it works – LeafGuard" };

const STEPS = [
  { t: "1. Choose the plant", d: "Each plant has its own model, trained only on leaves of that plant. Your choice decides which model looks at the photo." },
  { t: "2. Photo in", d: "The image is converted to RGB, shrunk so its longest side is at most 512 px, resized to a 352 × 352 square and then to 320 × 320, and normalised with the ImageNet mean and std, exactly as in training." },
  { t: "3. Leaf check", d: "A quick colour test checks that the photo really shows a green leaf. Faces, walls and tables are stopped here, because a model gives scores to any photo." },
  { t: "4. Model + activation", d: "Apple is multi-label: a sigmoid gives every class its own probability, so one leaf can have several diseases. Mango and lemon are single-label: a softmax spreads 100% over the classes and the top one is the answer." },
  { t: "5. Threshold", d: "A result only counts when it is sure enough (apple 75%, mango 95%, lemon 79%, all tuned on the validation set). Otherwise the app says it is not confident." },
];

const GENERAL_LIMITS = [
  "Each model only knows its own plant and classes. Always choose the right plant first.",
  "The leaf check is a simple colour test, not a second model. Green landscapes can pass it, and very dry or brown leaves can fail it.",
  "Blurry, dark or very zoomed-out photos reduce accuracy.",
  "This is a student project and not a replacement for an agronomist.",
  "Future work: a real “is this a leaf, and which plant?” model.",
];

export default function About() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="font-mono text-xs uppercase tracking-[.25em] text-accent-deep">How it works</p>
      <h1 className="anim-rise mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Behind the scan</h1>
      <p className="mt-5 text-lg text-ink/80">
        LeafGuard is the web front of a deep-learning project for course CS455. The same training pipeline (leak-free group split,
        augmentation, a custom CNN against pretrained models, 12 ablations, a validation-tuned threshold and one final test run)
        was used for three plants: apple, mango and lemon.
      </p>

      <h2 className="mt-12 text-2xl font-semibold">The pipeline</h2>
      <ol className="mt-5 space-y-3">
        {STEPS.map((s, i) => (
          <li key={s.t} className="anim-rise rounded-2xl border border-ink/10 bg-surface p-5" style={{ animationDelay: `${i * 100}ms` }}>
            <h3 className="font-semibold">{s.t}</h3>
            <p className="mt-1 text-ink/80">{s.d}</p>
          </li>
        ))}
      </ol>

      <h2 className="mt-12 text-2xl font-semibold">The three models</h2>
      <p className="mt-2 text-sm text-ink/70">Scores are on test images the models never saw during training or model selection.</p>
      <div className="mt-5 space-y-6">
        {PLANTS.map((p) => (
          <section key={p.id} aria-labelledby={`plant-${p.id}`} className="rounded-3xl border border-ink/10 bg-surface p-5 sm:p-7">
            <header className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent text-ink"><PlantIcon plant={p.id} className="h-7 w-7" /></span>
              <div>
                <h3 id={`plant-${p.id}`} className="text-xl font-semibold">{p.name}</h3>
                <p className="text-sm text-ink/70">
                  {p.classes.length} classes · {p.multiLabel ? "multi-label (sigmoid)" : "single-label (softmax)"}
                </p>
              </div>
            </header>
            <dl className="mt-5 space-y-2 text-sm">
              <div><dt className="inline font-semibold">Dataset: </dt><dd className="inline text-ink/80">{p.dataset}</dd></div>
              <div><dt className="inline font-semibold">Model: </dt><dd className="inline text-ink/80">{p.model}</dd></div>
            </dl>
            <dl className="mt-4 grid grid-cols-2 gap-3">
              {p.metrics.map(([k, v]) => (
                <div key={k} className="rounded-2xl border border-ink/10 bg-base/60 p-3">
                  <dt className="text-xs text-ink/70">{k}</dt>
                  <dd className="mt-1 font-mono text-lg font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm text-ink/70">{p.modelChoice}</p>
            <p className="mt-4 text-sm text-ink/80"><span className="font-semibold">Classes: </span>{p.classes.map((c) => c.title).join(", ")}.</p>
            <ul className="mt-4 space-y-2">
              {p.limits.map((l) => (
                <li key={l} className="flex gap-3 text-sm text-ink/80">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  {l}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <h2 className="mt-12 text-2xl font-semibold">Limitations</h2>
      <ul className="mt-5 space-y-3">
        {GENERAL_LIMITS.map((l) => (
          <li key={l} className="flex gap-3 text-ink/80">
            <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-accent" aria-hidden="true" />
            {l}
          </li>
        ))}
      </ul>

      <Link href="/#analyze" className="mt-12 inline-flex min-h-14 items-center rounded-2xl bg-accent px-8 text-lg font-bold text-ink transition hover:brightness-95">
        Try it on a leaf
      </Link>
    </div>
  );
}
