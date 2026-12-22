import Link from "next/link";
import type { ReactNode } from "react";
import { T } from "@/components/t";
import { ReadingProgress } from "@/components/reading-progress";
import { withHeadingIds, formatDate } from "@/lib/site";
import { withBase } from "@/lib/base-path";
import { MAILTO } from "@/lib/contact";
import { BookSourceTile } from "@/components/book-source";
import type { Book } from "@/lib/content";

export interface RelatedTile {
  href: string;
  label: string;
  title: string;
  date: string;
}

/**
 * Bento article page: a back link and an "On this page" menu with reading
 * progress on the left; the article in a wide tile; related tiles below.
 */
export function ArticleLayout({
  back,
  kicker,
  title,
  description,
  date,
  readingTime,
  html,
  related,
  jsonLd,
  book,
  handwritten = false,
}: {
  back: { href: string; en: string; pt: string };
  kicker: ReactNode;
  title: string;
  description?: string;
  date: string;
  readingTime: number;
  html: string;
  related: RelatedTile[];
  jsonLd: object[];
  /** The book the essay comes from (data/essay-books.json). */
  book?: Book | null;
  /** Shows the "written by hand, no AI" note at the end of the article. */
  handwritten?: boolean;
}) {
  const { html: body, toc } = withHeadingIds(html);

  return (
    <div className="page">
      {jsonLd.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}

      <div className="flex flex-wrap items-start gap-4">
        <aside className="flex w-full flex-col gap-4 md:sticky md:top-24 md:w-[272px] md:shrink-0">
          <Link href={back.href} className="btn btn--card justify-start">
            ← <T en={back.en} pt={back.pt} />
          </Link>
          {toc.length > 1 && (
            <nav aria-label="On this page" className="tile hidden md:flex" style={{ gap: 12, justifyContent: "flex-start" }}>
              <span className="label">
                <T en="On this page" pt="Nesta página" />
              </span>
              {toc.map((h) => (
                <a key={h.id} href={`#${h.id}`} className="text-[15px] hover:underline">
                  {h.text}
                </a>
              ))}
              <ReadingProgress />
            </nav>
          )}
          {book && <BookSourceTile book={book} className="hidden md:flex" />}
        </aside>

        <article className="tile min-w-0 flex-[999_1_560px] items-center px-6 py-12 md:px-12 md:py-16" style={{ justifyContent: "flex-start", background: "var(--color-card)" /* opaque: no stars behind reading text */ }}>
          <div className="flex w-full max-w-[680px] flex-col gap-8">
            <header className="flex flex-col gap-6 pb-8" style={{ borderBottom: "1px solid var(--color-border)" }}>
              <div className="flex flex-wrap items-center gap-2 text-[13px] font-medium">
                <span className="chip" style={{ minHeight: 28, padding: "4px 12px", cursor: "default" }}>{kicker}</span>
                <span className="muted">
                  {date && <time dateTime={date}>{formatDate(date, { year: "numeric", month: "long", day: "numeric" })}</time>}
                  {" · "}
                  <T en={`${readingTime} min read`} pt={`${readingTime} min de leitura`} />
                </span>
              </div>
              <h1 className="display" lang="en">{title}</h1>
              {description && <p className="lead" lang="en" style={{ fontSize: 25, lineHeight: 1.35 }}>{description}</p>}
            </header>

            <div className="prose" lang="en" dangerouslySetInnerHTML={{ __html: body }} />

            {handwritten && (
              <p className="muted m-0 text-[15px] leading-normal">
                <T
                  en="I write these essays by hand, without any AI. AI is only used to build this site itself."
                  pt="Escrevo estes ensaios à mão, sem qualquer IA. A IA só é usada para construir este site."
                />
              </p>
            )}

            <footer className="flex flex-wrap items-center justify-between gap-4 pt-8" style={{ borderTop: "1px solid var(--color-border)" }}>
              <span className="muted text-[15px]">Daniel Araújo · Portugal</span>
              <span className="flex flex-wrap gap-2">
                <a href={MAILTO} className="btn">
                  <T en="Get in touch" pt="Fale comigo" />
                </a>
                <a href={withBase("/index.xml")} className="btn">
                  <T en="Follow via RSS" pt="Seguir por RSS" />
                </a>
                <Link href={back.href} className="btn">
                  <T en={back.en} pt={back.pt} />
                </Link>
              </span>
            </footer>
          </div>
        </article>
      </div>

      {book && <BookSourceTile book={book} className="mt-4 md:hidden" />}

      {related.length > 0 && (
        <>
          <h2 className="title title--lg mt-8">
            <T en="Keep thinking" pt="Continuar a pensar" />
          </h2>
          <div className="bento stagger">
            {related.map((r) => (
              <Link key={r.href} href={r.href} className="tile">
                <span className="label">{r.label}</span>
                <span className="title">{r.title}</span>
                <span className="muted small">{formatDate(r.date)}</span>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
