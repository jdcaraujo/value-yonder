"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { LangToggle } from "@/components/lang-toggle";
import { T } from "@/components/t";
import { withBase } from "@/lib/base-path";
import { useSlidingPill } from "@/components/sliding-pill";

const links = [
  { href: "/", en: "Home", pt: "Início", match: (p: string) => p === "/" },
  { href: "/thinking", en: "Thinking", pt: "Pensar", match: (p: string) => /^\/(thinking|essays|thoughts)(\/|$)/.test(p) },
  { href: "/reading", en: "Reading", pt: "Ler", match: (p: string) => p.startsWith("/reading") },
  { href: "/seeing", en: "Seeing", pt: "Ver", match: (p: string) => p.startsWith("/seeing") },
  { href: "/lab", en: "Lab", pt: "Lab", match: (p: string) => p.startsWith("/lab") },
  { href: "/about", en: "About", pt: "Sobre", match: (p: string) => p.startsWith("/about") },
];
// The phone bar has room for five: the logo is the way Home.
const phoneLinks = links.slice(1);

export function Nav() {
  const raw = usePathname() || "/";
  const pathname = raw.length > 1 ? raw.replace(/\/$/, "") : raw;
  const current = links.findIndex((l) => l.match(pathname));

  // A click moves the pill right away instead of waiting for the next page to load.
  const [clicked, setClicked] = useState<{ index: number; from: string } | null>(null);
  const active = clicked && clicked.from === pathname ? clicked.index : current;

  const deskRef = useRef<HTMLElement>(null);
  const deskPill = useRef<HTMLSpanElement>(null);
  const phoneRef = useRef<HTMLElement>(null);
  const phonePill = useRef<HTMLSpanElement>(null);
  useSlidingPill(deskRef, deskPill, active);
  useSlidingPill(phoneRef, phonePill, active - 1);
  const go = (i: number) => () => {
    if (i !== current) setClicked({ index: i, from: pathname });
  };

  return (
    <>
      <header className="sticky top-4 z-50 mx-auto flex max-w-[1280px] items-center justify-between gap-2 px-4 py-2 min-[400px]:gap-4 md:px-12">
        {/* Every pinned element sits on glass, so content scrolling underneath never collides with it. */}
        <Link href="/" className="glass flex h-12 shrink-0 items-center rounded-full px-3 min-[400px]:px-5" aria-label="Value Yonder — home">
          <img src={withBase("/logo.svg")} alt="Value Yonder" className="h-[18px] min-[400px]:h-[22px]" style={{ filter: "var(--logo-filter)" }} />
        </Link>

        <nav ref={deskRef} aria-label="Main" className="glass relative hidden gap-1 rounded-full p-1 text-[15px] font-medium md:flex">
          <span ref={deskPill} aria-hidden="true" className="nav-pill" />
          {links.map((l, i) => {
            return (
              <Link
                key={l.href}
                href={l.href}
                data-tab
                data-on={i === active ? "" : undefined}
                aria-current={i === current ? "page" : undefined}
                onClick={go(i)}
                className="nav-tab chip min-h-10 border-0 text-[15px]"
              >
                <T en={l.en} pt={l.pt} />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <LangToggle />
          <ThemeToggle />
        </div>
      </header>

      {/* Phone: section bar pinned to the bottom of the screen */}
      <nav
        ref={phoneRef}
        aria-label="Sections"
        className="glass-ink fixed inset-x-4 bottom-4 z-50 flex justify-between rounded-full p-1 text-[13px] font-medium md:hidden"
      >
        {/* Fixed colours: the bar is dark glass in both themes. */}
        <span ref={phonePill} aria-hidden="true" className="nav-pill" style={{ background: "#fafaf9" }} />
        {phoneLinks.map((l, j) => {
          const i = j + 1;
          return (
            <Link
              key={l.href}
              href={l.href}
              data-tab
              aria-current={i === current ? "page" : undefined}
              onClick={go(i)}
              data-on={i === active ? "" : undefined}
              className="nav-tab nav-tab--phone relative flex-auto rounded-full px-1 py-3 text-center"
              style={{ color: i === active ? "#18181b" : "#fafaf9" }}
            >
              <T en={l.en} pt={l.pt} />
            </Link>
          );
        })}
      </nav>
    </>
  );
}
