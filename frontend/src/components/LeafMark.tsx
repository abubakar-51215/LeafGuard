// A hand-drawn style leaf. The outline and veins "draw themselves" on load.

export function LeafLogo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 26C6 13 13 6 27 5c0 14-7 21-21 21Z" />
      <path d="M6 26 20 12" />
    </svg>
  );
}

export function LeafIllustration({ className = "" }: { className?: string }) {
  const veins = ["M200 330 L120 250", "M200 290 L275 215", "M200 250 L130 190", "M200 215 L262 160", "M200 180 L152 135", "M200 150 L238 112"];
  return (
    <svg viewBox="0 0 400 400" className={className} role="img" aria-label="Line drawing of a leaf" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <g className="anim-sway">
        {/* outline */}
        <path className="anim-draw" pathLength={1} strokeWidth="3" d="M200 372 C90 320 60 200 120 120 C150 80 180 50 200 28 C220 50 250 80 280 120 C340 200 310 320 200 372Z" />
        {/* centre stem + veins */}
        <path className="anim-draw" pathLength={1} strokeWidth="3" style={{ animationDelay: ".5s" }} d="M200 395 L200 60" />
        {veins.map((d, i) => (
          <path key={d} className="anim-draw" pathLength={1} strokeWidth="2" style={{ animationDelay: `${0.9 + i * 0.15}s` }} d={d} />
        ))}
        {/* "spots" that a disease model would look for, in the accent colour */}
        <g className="text-accent" fill="currentColor" stroke="none">
          <circle cx="150" cy="215" r="7" className="anim-rise" style={{ animationDelay: "2.2s" }} />
          <circle cx="255" cy="180" r="5" className="anim-rise" style={{ animationDelay: "2.4s" }} />
          <circle cx="238" cy="268" r="6" className="anim-rise" style={{ animationDelay: "2.6s" }} />
        </g>
      </g>
    </svg>
  );
}

/** Small outline of each plant's leaf shape: apple = oval, mango = long and narrow, lemon = pointed with a winged stalk. */
export function PlantIcon({ plant, className = "" }: { plant: string; className?: string }) {
  const shapes: Record<string, string[]> = {
    apple: ["M16 29C7 23 6 12 16 3c10 9 9 20 0 26Z", "M16 31V8"],
    mango: ["M16 30C10 22 10 10 16 2c6 8 6 20 0 28Z", "M16 31V6", "M16 20l-3-3M16 14l3-3"],
    lemon: ["M16 24C8 19 8 9 16 3c8 6 8 16 0 21Z", "M16 31v-7", "M14 27.5c1-2 3-2 4 0", "M16 24V7"],
  };
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {(shapes[plant] ?? shapes.apple).map((d) => <path key={d} d={d} />)}
    </svg>
  );
}
