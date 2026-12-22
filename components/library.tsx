"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { T } from "@/components/t";
import { Portal } from "@/components/portal";
import { useDialogFocus } from "@/components/use-dialog-focus";

export interface LibraryBook {
  title: string;
  subtitle: string;
  author: string;
  rating: number;
  /** "2025", or "" when undated. */
  year: string;
  date: { en: string; pt: string };
  format: string;
  review: string;
  /** Local cover (chosen books only). */
  cover?: string;
  color: string;
  essays: { title: string; href: string }[];
}

const PAGE = 20;
const FORMAT: Record<string, { en: string; pt: string }> = {
  hardcover: { en: "Hardcover", pt: "Capa dura" },
  paperback: { en: "Paperback", pt: "Capa mole" },
  digital: { en: "Digital", pt: "Digital" },
  audio: { en: "Audiobook", pt: "Audiolivro" },
};
const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function Stars({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span role="img" aria-label={`${n}/5`} className="whitespace-nowrap tracking-wide">
      {"★".repeat(n)}
      <span className="book-star-off">{"★".repeat(5 - n)}</span>
    </span>
  );
}

function Cover({ book, className = "" }: { book: LibraryBook; className?: string }) {
  return book.cover ? (
    <span className="book-slot">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={book.cover} alt="" loading="lazy" className={`book-cover ${className}`} />
    </span>
  ) : (
    <span aria-hidden="true" className={`book-cover book-cover--plain ${className}`} style={{ background: book.color }}>
      <span>{book.title}</span>
      <span>{book.author}</span>
    </span>
  );
}

function BookPanel({ book, onClose }: { book: LibraryBook; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useDialogFocus(true, ref);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);
  const format = FORMAT[book.format];

  return (
    <Portal>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={book.title} className="book-panel-back" onClick={onClose}>
        <div className="book-panel" onClick={(e) => e.stopPropagation()}>
          <button type="button" data-autofocus onClick={onClose} aria-label="Close" className="icon-btn book-panel__close">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          <div className="book-panel__cover">
            <Cover book={book} />
          </div>
          <div className="flex min-w-0 flex-col gap-6">
            <div className="flex flex-col gap-2" lang="en">
              <h2 className="title title--lg m-0">{book.title}</h2>
              {book.subtitle && <p className="muted m-0 text-base leading-normal">{book.subtitle}</p>}
              <p className="m-0 text-base">{book.author}</p>
            </div>
            <p className="muted small m-0 flex flex-wrap items-center gap-x-4 gap-y-1">
              {book.rating > 0 && <span className="book-stars"><Stars n={book.rating} /></span>}
              {book.date.en && <span><T en={book.date.en} pt={book.date.pt} /></span>}
              {format && <T en={format.en} pt={format.pt} />}
            </p>
            {book.review && <p className="m-0 text-[20px] leading-normal">{book.review}</p>}
            {book.essays.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="label"><T en="The essay it led to" pt="O ensaio que daí nasceu" /></span>
                {book.essays.map((e) => (
                  <Link key={e.href} href={e.href} className="book-panel__essay" lang="en">
                    {e.title} →
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Portal>
  );
}

/** The chosen books as large covers, then every book in a searchable list. */
export function Library({ featured, books }: { featured: LibraryBook[]; books: LibraryBook[] }) {
  const [open, setOpen] = useState<LibraryBook | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "five" | "review" | "essay">("all");
  const [shown, setShown] = useState(PAGE);
  const close = useCallback(() => setOpen(null), []);

  const index = useMemo(() => books.map((b) => fold(`${b.title} ${b.subtitle} ${b.author} ${b.year}`)), [books]);
  const filters = [
    { id: "all" as const, en: "All", pt: "Todos", test: () => true },
    { id: "five" as const, en: "Five stars", pt: "Cinco estrelas", test: (b: LibraryBook) => b.rating === 5 },
    { id: "review" as const, en: "Reviewed", pt: "Com crítica", test: (b: LibraryBook) => !!b.review },
    { id: "essay" as const, en: "Led to an essay", pt: "Deram ensaio", test: (b: LibraryBook) => b.essays.length > 0 },
  ];
  const words = fold(query).split(/\s+/).filter(Boolean);
  const test = filters.find((f) => f.id === filter)!.test;
  const found = books.filter((b, i) => test(b) && words.every((w) => index[i].includes(w)));
  const visible = found.slice(0, shown);

  return (
    <>
      <section id="behind-the-essays" className="tile tile--lg" style={{ justifyContent: "flex-start", gap: 32, scrollMarginTop: 96 }}>
        <h2 className="title title--lg m-0">
          <T en="Books that shaped my thinking" pt="Livros que moldaram a minha forma de pensar" />
        </h2>
        <ul className="book-grid">
          {featured.map((b) => (
            <li key={b.title}>
              <button type="button" className="book-card" onClick={() => setOpen(b)}>
                <Cover book={b} />
                <span className="flex flex-col gap-1">
                  <span className="font-semibold leading-tight" lang="en">{b.title}</span>
                  <span className="muted small">{b.author}</span>
                  {b.essays[0] && (
                    <span className="small">
                      <span className="muted"><T en="Essay" pt="Ensaio" />: </span>
                      <span className="book-card__essay" lang="en">{b.essays[0].title}</span>
                    </span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section id="shelf" className="tile tile--lg" style={{ justifyContent: "flex-start", gap: 24, scrollMarginTop: 96 }}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="title title--lg m-0">
            <T en="Everything I’ve read" pt="Tudo o que li" />
          </h2>
          <label className="book-search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4-4" />
            </svg>
            <span className="sr-only"><T en="Search by title, author or year" pt="Procurar por título, autor ou ano" /></span>
            <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setShown(PAGE); }} />
            {!query && <span aria-hidden="true" className="book-search__hint"><T en="Title, author or year" pt="Título, autor ou ano" /></span>}
          </label>
        </div>
        <div role="group" aria-label="Filter books" className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button key={f.id} type="button" className="chip" aria-pressed={filter === f.id} onClick={() => { setFilter(f.id); setShown(PAGE); }}>
              <T en={f.en} pt={f.pt} /> {books.filter(f.test).length}
            </button>
          ))}
        </div>
        <p className="sr-only" role="status">{found.length}</p>
        {found.length > 0 ? (
          <ul className="book-list">
            {visible.map((b, i) => (
              <li key={`${b.title}-${b.author}`}>
                <button type="button" className="book-row" onClick={() => setOpen(b)}>
                  <span className="book-row__year muted">{b.year !== visible[i - 1]?.year ? b.year || "–" : ""}</span>
                  <span className="book-row__title" lang="en">{b.title}</span>
                  <span className="book-row__author muted">{b.author}</span>
                  <span className="book-row__stars book-stars"><Stars n={b.rating} /></span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-start gap-4 py-8">
            <p className="muted m-0"><T en="No books match that." pt="Nenhum livro corresponde." /></p>
            <button type="button" className="btn" onClick={() => { setQuery(""); setFilter("all"); }}>
              <T en="Show all books" pt="Mostrar todos os livros" />
            </button>
          </div>
        )}
        {found.length > shown && (
          <button type="button" className="btn self-center" onClick={() => setShown(shown + 60)}>
            <T en={`Show ${Math.min(60, found.length - shown)} more`} pt={`Mostrar mais ${Math.min(60, found.length - shown)}`} />
          </button>
        )}
      </section>

      {open && <BookPanel book={open} onClose={close} />}
    </>
  );
}
