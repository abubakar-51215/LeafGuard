"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LeafLogo } from "./LeafMark";

const LINKS = [
  { href: "/", label: "Detector" },
  { href: "/about", label: "How it works" },
];

/** Dark gunmetal bar with an orange logo and an orange active-page pill. */
export default function Header() {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-20 bg-ink text-base shadow-[0_1px_0_rgb(237_241_240/.08)]">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-ink transition-transform duration-300 group-hover:rotate-12">
            <LeafLogo className="h-6 w-6" />
          </span>
          <span className="text-lg">Leaf<span className="text-accent">Guard</span></span>
        </Link>

        <div className="flex items-center gap-1 text-sm font-medium sm:gap-2">
          {LINKS.map((l) => {
            const active = path === l.href;
            return (
              <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined}
                className={`rounded-full px-3.5 py-2 transition-colors sm:px-4 ${active ? "bg-accent text-ink" : "text-base/80 hover:bg-base/10 hover:text-base"}`}>
                {l.label}
              </Link>
            );
          })}
        </div>
      </nav>
      {/* thin orange line under the bar */}
      <div className="h-0.5 bg-gradient-to-r from-transparent via-accent to-transparent opacity-70" aria-hidden="true" />
    </header>
  );
}
