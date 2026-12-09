import Link from "next/link";
import type { Metadata } from "next";
import { T } from "@/components/t";
import { getAllEssays, ESSAY_SECTIONS } from "@/lib/content";
import { getQuotes, formatDate } from "@/lib/site";

export const metadata: Metadata = {
  title: "Page not found — Value Yonder",
  robots: { index: false },
};

// Static export writes this as 404.html, which GitHub Pages serves for any
// unknown URL. In dark mode the site's starfield shows behind it.
export default function NotFound() {
  const essays = getAllEssays().slice(0, 2);
  const quote = getQuotes()[0];

  return (
    <div className="page">
      <div className="bento stagger">
        <section className="tile tile--lg span-2 tall-2">
          <span className="label">404</span>
          <div className="flex flex-col gap-4">
            <h1 className="display">
              <T en="Page not found" pt="Página não encontrada" />
            </h1>
            <p className="lead">
              <T en="This page doesn't exist or has moved." pt="Esta página não existe ou mudou de sítio." />
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/" className="btn btn--primary">
              <T en="Go home" pt="Ir para o início" />
            </Link>
            <Link href="/thinking" className="btn">
              <T en="All essays" pt="Todos os ensaios" />
            </Link>
          </div>
        </section>

        {quote && (
          <Link href={quote.href} className="tile span-2">
            <span className="label">{quote.title}</span>
            <span className="title title--sm">“{quote.text}”</span>
          </Link>
        )}

        {essays.map((e) => (
          <Link key={e.slug} href={`/essays/${e.section}/${e.slug}`} className="tile">
            <span className="label">{ESSAY_SECTIONS.find((s) => s.slug === e.section)?.label}</span>
            <span className="title">{e.title}</span>
            <span className="muted small">{formatDate(e.date)}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
