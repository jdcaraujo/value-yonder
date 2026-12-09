"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { LangToggle } from "@/components/lang-toggle";
import { T } from "@/components/t";
import { withBase } from "@/lib/base-path";

const links = [
  { href: "/", en: "Home", pt: "Início", match: (p: string) => p === "/" },
  { href: "/thinking", en: "Thinking", pt: "Pensar", match: (p: string) => /^\/(thinking|essays|thoughts)(\/|$)/.test(p) },
  { href: "/reading", en: "Reading", pt: "Ler", match: (p: string) => p.startsWith("/reading") },
  { href: "/seeing", en: "Seeing", pt: "Ver", match: (p: string) => p.startsWith("/seeing") },
  { href: "/lab", en: "Lab", pt: "Lab", match: (p: string) => p.startsWith("/lab") },
];

export function Nav() {
  const raw = usePathname() || "/";
  const pathname = raw.length > 1 ? raw.replace(/\/$/, "") : raw;

  return (
    <>
      <header className="sticky top-4 z-50 mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-2 md:px-12">
        {/* Every pinned element sits on glass, so content scrolling underneath never collides with it. */}
        <Link href="/" className="glass flex h-12 shrink-0 items-center rounded-full px-5" aria-label="Value Yonder — home">
          <img src={withBase("/logo.svg")} alt="Value Yonder" style={{ height: 22, filter: "var(--logo-filter)" }} />
        </Link>

        <nav aria-label="Main" className="glass hidden gap-1 rounded-full p-1 text-[15px] font-medium md:flex">
          {links.map((l) => {
            const active = l.match(pathname);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className="chip min-h-10 border-0 text-[15px]"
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
        aria-label="Sections"
        className="glass-ink fixed inset-x-4 bottom-4 z-50 flex justify-between rounded-full p-1 text-[13px] font-medium md:hidden"
      >
        {links.map((l) => {
          const active = l.match(pathname);
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active ? "page" : undefined}
              className="rounded-full px-3 py-3"
              // Fixed colours: the bar is dark glass in both themes.
              style={active ? { background: "#fafaf9", color: "#18181b" } : { color: "#fafaf9" }}
            >
              <T en={l.en} pt={l.pt} />
            </Link>
          );
        })}
      </nav>
    </>
  );
}
