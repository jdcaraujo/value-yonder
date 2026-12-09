"use client";

import Link from "next/link";
import { useState } from "react";
import { T } from "@/components/t";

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

export interface Belief {
  id: string;
  domain: string;
  thesis: string;
}

export interface Filter {
  id: string;
  en: string;
  pt: string;
  count: number;
}

const PAGE = 11;

export function ThinkingGrid({
  items,
  beliefs,
  filters,
  initial = "all",
}: {
  items: ThinkingItem[];
  beliefs: Belief[];
  filters: Filter[];
  initial?: string;
}) {
  const [filter, setFilter] = useState(initial);
  const [showAll, setShowAll] = useState(false);

  const filtered = filter === "all" ? items : items.filter((i) => i.group === filter);
  const visible = showAll ? filtered : filtered.slice(0, PAGE);
  const [lead, ...rest] = visible;

  // Interleave a couple of beliefs into the "All" view.
  const cells: Array<{ type: "item"; item: ThinkingItem } | { type: "belief"; belief: Belief; inv: boolean }> = [];
  rest.forEach((item, i) => {
    cells.push({ type: "item", item });
    if (filter === "all" && (i === 0 || i === 4) && beliefs[i === 0 ? 0 : 1]) {
      cells.push({ type: "belief", belief: beliefs[i === 0 ? 0 : 1], inv: i === 0 });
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
            <T
              en={`${items.length} essays and thoughts on learning, progress and prosperity.`}
              pt={`${items.length} ensaios e pensamentos sobre aprendizagem, progresso e prosperidade.`}
            />
          </p>
        </div>
        <div role="group" aria-label="Filter by section" className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              className="chip"
              aria-pressed={filter === f.id}
              onClick={() => {
                setFilter(f.id);
                setShowAll(false);
              }}
            >
              <T en={f.en} pt={f.pt} /> {f.count}
            </button>
          ))}
        </div>
      </section>

      <div className="bento" key={filter}>
        {lead && (
          <Link href={lead.href} className="tile tile--lg span-2 tall-2">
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
            <Link key={c.item.href} href={c.item.href} className="tile">
              <span className="label">{c.item.groupLabel}</span>
              <span className="title">{c.item.title}</span>
              <span className="muted small">{c.item.dateLabel}</span>
            </Link>
          ) : (
            <div key={c.belief.id} className={`tile ${c.inv ? "tile--inv" : ""}`}>
              <span className="label">
                <T en="I believe" pt="Acredito" /> · {c.belief.domain}
              </span>
              <span className="title" style={{ lineHeight: 1.15 }}>{c.belief.thesis}</span>
            </div>
          ),
        )}
      </div>

      {!showAll && filtered.length > PAGE && (
        <div className="flex justify-center pt-4">
          <button type="button" className="btn btn--card" onClick={() => setShowAll(true)}>
            <T en={`Show ${filtered.length - PAGE} more`} pt={`Mostrar mais ${filtered.length - PAGE}`} />
          </button>
        </div>
      )}
    </>
  );
}
