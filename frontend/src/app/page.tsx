import { LeafIllustration } from "@/components/LeafMark";
import PlantSection from "@/components/PlantSection";
import Reveal from "@/components/Reveal";
import { PLANTS, TOTAL_CLASSES } from "@/lib/plants";

const STATS = [
  { value: String(PLANTS.length), label: "plants" },
  { value: String(TOTAL_CLASSES), label: "classes" },
  { value: "3", label: "trained models" },
];

const STEPS = [
  { n: "01", title: "Choose & upload", text: "Pick apple, mango or lemon, then drop a photo or use your camera." },
  { n: "02", title: "Analyze", text: "That plant's own model scores every class in a moment." },
  { n: "03", title: "Read", text: "See the result, how sure it is, and simple advice." },
];

export default function Home() {
  return (
    <>
      {/* HERO: simple, on the light background */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-10 pt-12 sm:px-6 sm:pt-20 lg:grid-cols-[1.15fr_.85fr]">
        <div>
          <p className="anim-rise font-mono text-xs uppercase tracking-[.25em] text-accent-deep">Apple · Mango · Lemon · Deep learning</p>
          <h1 className="anim-rise mt-4 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl" style={{ animationDelay: ".08s" }}>
            Spot leaf
            <br />
            <span className="relative inline-block">
              diseases
              <span className="underline-draw absolute -bottom-1 left-0 h-1.5 w-full rounded-full bg-accent" aria-hidden="true" />
            </span>{" "}
            in seconds.
          </h1>
          <p className="anim-rise mt-6 max-w-xl text-lg text-ink/80" style={{ animationDelay: ".16s" }}>
            Choose your plant, upload one photo of a leaf, and LeafGuard checks it with a model trained for that plant. It tells you what it found, how sure it is, and what you can do.
          </p>
          <div className="anim-rise mt-8 flex flex-wrap items-center gap-x-8 gap-y-5" style={{ animationDelay: ".24s" }}>
            <a href="#analyze" className="inline-flex min-h-14 items-center rounded-2xl bg-accent px-8 text-lg font-bold text-ink transition hover:brightness-95 active:scale-[.98]">
              Analyze a leaf
            </a>
            <dl className="flex gap-6">
              {STATS.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="font-mono text-xl font-semibold">{s.value}</dd>
                  <dd className="text-xs text-ink/70">{s.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <LeafIllustration className="mx-auto w-full max-w-sm text-ink lg:max-w-none" />
      </section>

      <PlantSection />

      {/* STEPS */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <p className="font-mono text-xs uppercase tracking-[.25em] text-accent-deep">Simple</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Three steps</h2>
          </Reveal>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.n}>
                <Reveal delay={i * 100} className="h-full">
                  <div className="h-full rounded-3xl border border-ink/10 bg-surface p-7 transition duration-300 hover:border-accent hover:shadow-[0_12px_30px_-12px_rgb(255_122_26/.45)]">
                    <span className="font-mono text-5xl font-semibold text-accent">{s.n}</span>
                    <h3 className="mt-4 text-xl font-semibold">{s.title}</h3>
                    <p className="mt-1 text-ink/75">{s.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
