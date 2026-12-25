"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useSlidingPill } from "@/components/sliding-pill";
import { withBase } from "@/lib/base-path";

export interface ThinkingItem {
  href: string;
  slug: string;
  title: string;
  date: string;
  dateLabel: string;
  group: string; // section id
  groupLabel: string;
  /** Month and year, for the contents lists. */
  monthLabel: string;
  excerpt: string;
  /** A longer excerpt, for the feature. */
  opening: string;
  /** Cover of the book the essay comes from. */
  cover?: string;
}

export interface Quote {
  text: string;
  title: string;
  href: string;
}

export interface Section {
  id: "on-learning" | "on-progress" | "on-prosperity" | "thoughts";
  label: string;
  /** Daniel's own line for the section, e.g. "How do we learn?" */
  question: string;
  /** Slug of the essay that leads the spread. */
  feature: string;
  quotes: Quote[];
}

// The section lives in the URL (?section=…), so Back from an essay restores it.
const CHANGE = "vy-thinking-filter";
const subscribe = (cb: () => void) => {
  window.addEventListener(CHANGE, cb);
  window.addEventListener("popstate", cb);
  return () => {
    window.removeEventListener(CHANGE, cb);
    window.removeEventListener("popstate", cb);
  };
};
/** How long the old spread takes to fade out (.mag-body[data-leaving] in globals.css). */
const LEAVE_MS = 140;

function setSection(section: string | null) {
  window.history.replaceState(null, "", window.location.pathname + (section ? `?section=${section}` : ""));
  window.dispatchEvent(new Event(CHANGE));
}

// ─── Pieces, from loudest to quietest ─────────────────────────────────────────

function Feature({ item, className = "" }: { item: ThinkingItem; className?: string }) {
  return (
    <Link href={item.href} className={`tile tile--lg mag-feature ${className}`}>
      <span className="mag-feature__text">
        <h3 className="title mag-feature__title">{item.title}</h3>
        <p className="lead">{item.opening}</p>
        <span className="muted small">{item.dateLabel}</span>
      </span>
      {item.cover && <img src={item.cover} alt="" loading="lazy" className="mag-feature__cover" />}
    </Link>
  );
}

function PullQuote({ quote, className = "" }: { quote: Quote; className?: string }) {
  return (
    <Link href={quote.href} className={`mag-quote ${className}`}>
      <span className="title mag-quote__text">“{quote.text}”</span>
      <span className="label">{quote.title}</span>
    </Link>
  );
}

function Story({ item }: { item: ThinkingItem }) {
  return (
    <Link href={item.href} className="mag-story">
      <h3 className="title">{item.title}</h3>
      <p className="muted m-0 text-base leading-normal">{item.excerpt}</p>
      <span className="muted small">{item.dateLabel}</span>
    </Link>
  );
}

function Contents({ items, className = "" }: { items: ThinkingItem[]; className?: string }) {
  if (items.length === 0) return null;
  return (
    <ul className={`mag-contents ${className}`}>
      {items.map((i) => (
        <li key={i.href}>
          <Link href={i.href}>
            <h3 className="title title--sm">{i.title}</h3>
            <span className="muted small">{i.monthLabel}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// ─── One spread per section, each with its own layout ─────────────────────────

function Spread({ section, items }: { section: Section; items: ThinkingItem[] }) {
  const feature = items.find((i) => i.slug === section.feature) ?? items[0];
  if (!feature) return null;
  const others = items.filter((i) => i !== feature);
  const [q1, q2] = section.quotes;
  const stories = (n: number) => others.slice(0, n).map((i) => <Story key={i.href} item={i} />);

  const layouts: Record<Section["id"], () => ReactNode> = {
    "on-learning": () => (
      <>
        <Feature item={feature} className="c-8" />
        <div className="c-4 mag-stack">{stories(3)}</div>
        {q1 && <PullQuote quote={q1} className="mag-quote--ruled c-5" />}
        <Contents items={others.slice(3)} className="c-7" />
      </>
    ),
    "on-progress": () => (
      <>
        <Feature item={feature} className="c-right" />
        <div className="c-left mag-stack">{stories(3)}</div>
        {q1 && <PullQuote quote={q1} className="mag-quote--open c-12" />}
        <Contents items={others.slice(3)} className="c-8 mag-contents--2" />
        {q2 && <PullQuote quote={q2} className="mag-quote--ruled c-4" />}
      </>
    ),
    "on-prosperity": () => (
      <>
        <Feature item={feature} className="tile--inv c-12" />
        <div className={`mag-pair ${q1 || others.length > 2 ? "c-7" : "c-12"}`}>{stories(2)}</div>
        {q1 && <PullQuote quote={q1} className="mag-quote--ruled c-5" />}
        <Contents items={others.slice(2)} className={q1 ? "c-12 mag-contents--2" : "c-5"} />
      </>
    ),
    thoughts: () => (
      <>
        <Feature item={feature} className="c-7" />
        <div className="c-5 mag-stack">{stories(2)}</div>
        {q1 && <PullQuote quote={q1} className="mag-quote--ruled c-5" />}
        <Contents items={others.slice(2)} className={q1 ? "c-7" : "c-12 mag-contents--2"} />
      </>
    ),
  };

  return (
    <section className="mag-section" aria-labelledby={`mag-${section.id}`}>
      <header className="mag-head">
        <span className="label">{section.label}</span>
        <h2 id={`mag-${section.id}`} className="title mag-head__question">{section.question}</h2>
      </header>
      <div className="mag-grid">{layouts[section.id]()}</div>
    </section>
  );
}

export function ThinkingGrid({
  items,
  intro,
  coverQuote,
  sections,
  initial = "all",
}: {
  items: ThinkingItem[];
  intro: string;
  coverQuote: Quote;
  sections: Section[];
  initial?: string;
}) {
  const query = new URLSearchParams(useSyncExternalStore(subscribe, () => window.location.search, () => ""));
  const wanted = query.get("section");
  const current = wanted === "all" || sections.some((s) => s.id === wanted) ? wanted! : initial;

  // The latest piece is the cover, so its own section doesn't repeat it.
  const cover = current === "all" ? items[0] : undefined;
  const shown = current === "all" ? sections : sections.filter((s) => s.id === current);
  const filters = [
    { id: "all", label: "All", count: items.length },
    ...sections.map((s) => ({ id: s.id, label: s.label, count: items.filter((i) => i.group === s.id).length })),
  ];

  // A click moves the pill at once; the spread fades out, then the URL (and the content) changes.
  const [next, setNext] = useState<string | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const active = next ?? current;
  const go = (id: string) => {
    if (id === active) return;
    window.clearTimeout(timer.current);
    if (id === current) return setNext(null); // back to the spread that is still leaving
    setNext(id);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = window.setTimeout(() => {
      setSection(id === initial ? null : id);
      setNext(null);
    }, still ? 0 : LEAVE_MS);
  };

  const chips = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  useSlidingPill(chips, pill, filters.findIndex((f) => f.id === active), true);

  return (
    <>
      <header className="mag-masthead">
        <h1 className="display">Thinking</h1>
        <p className="muted m-0 max-w-[560px] text-base leading-normal">{intro}</p>
        <div className="flex w-full flex-wrap items-center justify-between gap-4">
          <div ref={chips} role="group" aria-label="Filter by section" className="mag-filters">
            <span ref={pill} aria-hidden="true" className="nav-pill" />
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                data-tab
                className="chip"
                aria-pressed={active === f.id}
                onClick={() => go(f.id)}
              >
                {f.label} {f.count}
              </button>
            ))}
          </div>
          <a className="btn" href={withBase("/index.xml")}>
            Follow via RSS
          </a>
        </div>
      </header>

      <div key={current} className="mag-body" data-leaving={next ? "" : undefined}>
        {cover && (
          <div className="mag-grid">
            <Link href={cover.href} className="tile tile--lg mag-cover c-8">
              <span className="label">Latest · {cover.groupLabel}</span>
              <span className="flex flex-col gap-6">
                <h2 className="display title mag-cover__title">{cover.title}</h2>
                <p className="lead max-w-[560px]">{cover.excerpt}</p>
              </span>
              <span className="muted small">{cover.dateLabel}</span>
            </Link>
            <PullQuote quote={coverQuote} className="tile tile--lg tile--inv c-4" />
          </div>
        )}

        {shown.map((s) => (
          <Spread key={s.id} section={s} items={items.filter((i) => i.group === s.id && i !== cover)} />
        ))}
      </div>
    </>
  );
}
