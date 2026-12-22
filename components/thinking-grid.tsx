"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { T } from "@/components/t";
import { withBase } from "@/lib/base-path";

export interface ThinkingItem {
  kind: "essay" | "thought";
  href: string;
  title: string;
  date: string;
  dateLabel: string;
  group: string; // section slug, or "thoughts"
  groupLabel: string;
  excerpt?: string;
}

export interface Quote {
  text: string;
  title: string;
  href: string;
}

export interface Filter {
  id: string;
  en: string;
  pt: string;
  count: number;
  /** Daniel's own intro line for this filter. */
  intro: { en: string; pt: string };
}

const PAGE = 11;

// The filter lives in the URL (?section=…&all=1), so Back from an essay restores it.
const CHANGE = "vy-thinking-filter";
const subscribe = (cb: () => void) => {
  window.addEventListener(CHANGE, cb);
  window.addEventListener("popstate", cb);
  return () => {
    window.removeEventListener(CHANGE, cb);
    window.removeEventListener("popstate", cb);
  };
};
function setQuery(section: string | null, all: boolean) {
  const q = new URLSearchParams();
  if (section) q.set("section", section);
  if (all) q.set("all", "1");
  const s = q.toString();
  window.history.replaceState(null, "", window.location.pathname + (s ? `?${s}` : ""));
  window.dispatchEvent(new Event(CHANGE));
}

export function ThinkingGrid({
  items,
  quotes,
  filters,
  initial = "all",
}: {
  items: ThinkingItem[];
  quotes: Quote[];
  filters: Filter[];
  initial?: string;
}) {
  const query = new URLSearchParams(useSyncExternalStore(subscribe, () => window.location.search, () => ""));
  const wanted = query.get("section");
  const filter = filters.some((f) => f.id === wanted) ? wanted! : initial;
  const showAll = query.get("all") === "1";

  const filtered = filter === "all" ? items : items.filter((i) => i.group === filter);
  const visible = showAll ? filtered : filtered.slice(0, PAGE);
  const [lead, ...rest] = visible;

  const active = filters.find((f) => f.id === filter) ?? filters[0];

  // Interleave a couple of quotes from the essays into the "All" view.
  const cells: Array<{ type: "item"; item: ThinkingItem } | { type: "quote"; quote: Quote; inv: boolean }> = [];
  rest.forEach((item, i) => {
    cells.push({ type: "item", item });
    if (filter === "all" && (i === 0 || i === 4) && quotes[i === 0 ? 0 : 1]) {
      cells.push({ type: "quote", quote: quotes[i === 0 ? 0 : 1], inv: i === 0 });
    }
  });

  return (
    <>
      <section className="tile tile--lg" style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "flex-end" }}>
        <div className="flex max-w-xl flex-col gap-2">
          <h1 className="h1">
            <T en="Thinking" pt="Pensar" />
          </h1>
          <p className="muted m-0 text-base leading-normal">
            <T en={active.intro.en} pt={active.intro.pt} />
          </p>
        </div>
        <div className="flex w-full flex-wrap items-center justify-between gap-4">
          <div role="group" aria-label="Filter by section" className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              className="chip"
              aria-pressed={filter === f.id}
              onClick={() => setQuery(f.id === initial ? null : f.id, false)}
            >
              <T en={f.en} pt={f.pt} /> {f.count}
            </button>
          ))}
          </div>
          <a className="btn" href={withBase("/index.xml")}>
            <T en="Follow via RSS" pt="Seguir por RSS" />
          </a>
        </div>
      </section>

      <div className="bento" key={filter}>
        {lead && (
          <Link href={lead.href} lang="en" className="tile tile--lg span-2 tall-2">
            <span className="label">
              <T en="Latest" pt="Mais recente" /> · {lead.groupLabel}
            </span>
            <span className="flex flex-col gap-4">
              <span className="display title" style={{ fontSize: "clamp(48px, 6vw, 72px)" }}>{lead.title}</span>
              {lead.excerpt && <span className="lead max-w-[520px]">{lead.excerpt}</span>}
            </span>
            <span className="flex flex-wrap items-center justify-between gap-4">
              <span className="muted small">{lead.dateLabel}</span>
              <span className="text-[15px] font-semibold" style={{ color: "var(--color-cyan)" }}>
                <T en={lead.kind === "essay" ? "Read essay →" : "Read thought →"} pt={lead.kind === "essay" ? "Ler ensaio →" : "Ler pensamento →"} />
              </span>
            </span>
          </Link>
        )}
        {cells.map((c) =>
          c.type === "item" ? (
            <Link key={c.item.href} href={c.item.href} lang="en" className="tile">
              <span className="label">{c.item.groupLabel}</span>
              <span className="title">{c.item.title}</span>
              <span className="muted small">{c.item.dateLabel}</span>
            </Link>
          ) : (
            <Link key={`q-${c.quote.href}`} href={c.quote.href} lang="en" className={`tile ${c.inv ? "tile--inv" : ""}`}>
              <span className="label">{c.quote.title}</span>
              <span className="title title--sm" style={{ lineHeight: 1.3 }}>“{c.quote.text}”</span>
            </Link>
          ),
        )}
      </div>

      {!showAll && filtered.length > PAGE && (
        <div className="flex justify-center pt-4">
          <button type="button" className="btn btn--card" onClick={() => setQuery(filter === initial ? null : filter, true)}>
            <T en={`Show ${filtered.length - PAGE} more`} pt={`Mostrar mais ${filtered.length - PAGE}`} />
          </button>
        </div>
      )}
    </>
  );
}
