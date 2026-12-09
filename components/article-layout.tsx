import Link from "next/link";
import type { ReactNode } from "react";
import { T } from "@/components/t";
import { ReadingProgress } from "@/components/reading-progress";
import { withHeadingIds, formatDate, type Belief } from "@/lib/site";

export interface RelatedTile {
  href: string;
  label: string;
  title: string;
  date: string;
}

/**
 * Bento article page: a back link, "On this page" menu with reading progress
 * and a belief on the left; the article in a wide tile; related tiles below.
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
  belief,
  jsonLd,
}: {
  back: { href: string; en: string; pt: string };
  kicker: ReactNode;
  title: string;
  description?: string;
  date: string;
  readingTime: number;
  html: string;
  related: RelatedTile[];
  belief?: Belief;
  jsonLd: object[];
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
          {belief && (
            <div className="tile tile--inv hidden md:flex">
              <span className="label">
                <T en="Related belief" pt="Crença relacionada" />
              </span>
              <span className="title title--sm" style={{ lineHeight: 1.2 }}>{belief.thesis}</span>
            </div>
          )}
        </aside>

        <article className="tile min-w-0 flex-[999_1_560px] items-center px-6 py-12 md:px-12 md:py-16" style={{ justifyContent: "flex-start" }}>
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
              <h1 className="display">{title}</h1>
              {description && <p className="lead" style={{ fontSize: 25, lineHeight: 1.35 }}>{description}</p>}
            </header>

            <div className="prose" dangerouslySetInnerHTML={{ __html: body }} />

            <footer className="flex flex-wrap items-center justify-between gap-4 pt-8" style={{ borderTop: "1px solid var(--color-border)" }}>
              <span className="muted text-[15px]">Daniel Araújo · Portugal</span>
              <Link href={back.href} className="btn">
                <T en={back.en} pt={back.pt} />
              </Link>
            </footer>
          </div>
        </article>
      </div>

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
