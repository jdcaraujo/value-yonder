import Link from "next/link";
import { Bookshelf } from "@/components/bookshelf";
import { T } from "@/components/t";
import { getBooks, getEssayBookLinks } from "@/lib/content";
import { BookCover, shortTitle } from "@/components/book-source";
import { getReadingStats, bookColor, formatDate } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Reading — Value Yonder",
  description: "Books read, with notes — an open bookshelf.",
  path: "/reading",
});

export default function ReadingPage() {
  const links = getEssayBookLinks();
  // The bookshelf panel lists the essays each book led to.
  const years = getBooks().map((y) => ({
    ...y,
    books: y.books.map((b) => {
      const essays = links.filter((l) => l.book === b || l.book.title === b.title).map((l) => ({ title: l.essay.title, href: l.essay.href }));
      return essays.length ? { ...b, essays } : b;
    }),
  }));
  const s = getReadingStats();
  const max = Math.max(1, ...s.perYear.map((p) => p.count));
  const maxRating = Math.max(1, ...s.ratings.map((r) => r.count));
  const topRating = s.ratings.reduce((a, b) => (b.count > a.count ? b : a), s.ratings[0]);

  const stats = [
    { n: s.total, en: "books logged", pt: "livros registados" },
    { n: s.lastFullYearCount, en: `read in ${s.lastFullYear}`, pt: `lidos em ${s.lastFullYear}` },
    { n: s.fiveStar, en: "five-star reads", pt: "leituras de cinco estrelas" },
  ];

  return (
    <div className="page">
      <div className="bento stagger">
        <section className="tile tile--lg span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h1 className="h1">
              <T en="Reading" pt="Ler" />
            </h1>
            <a className="btn" href="https://app.thestorygraph.com/profile/danielaraujopt" target="_blank" rel="noopener noreferrer">
              <T en="Follow on StoryGraph ↗" pt="Seguir no StoryGraph ↗" />
            </a>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-4 md:gap-x-12">
            {stats.map((st) => (
              <span key={st.en} className="flex flex-col gap-1">
                <span className="h1">{st.n}</span>
                <span className="muted small">
                  <T en={st.en} pt={st.pt} />
                </span>
              </span>
            ))}
          </div>
        </section>

        {s.latest && (
          <div className="tile">
            <span className="label flex items-center gap-2">
              <i className="live" aria-hidden="true" />
              <T en="Latest read" pt="Última leitura" />
            </span>
            <span aria-hidden="true" className="block h-36 w-24 overflow-hidden rounded" style={{ background: bookColor(s.latest.title) }}>
              {s.latest.cover && <img src={s.latest.cover} alt="" className="h-full w-full object-cover" />}
            </span>
            <span className="flex flex-col gap-1">
              <span className="title title--sm">{s.latest.title}</span>
              <span className="muted small">{s.latest.author}</span>
            </span>
          </div>
        )}

        <a href="#shelf" className="tile tile--inv">
          <span className="label">Lab · 01</span>
          <span className="title">
            <T en="3D Bookshelf" pt="Estante 3D" />
          </span>
          <span className="small muted">
            <T en={`${s.total} books ▾`} pt={`${s.total} livros ▾`} />
          </span>
        </a>

        <section className="tile span-2" style={{ justifyContent: "flex-start" }}>
          <h2 className="label m-0">
            <T en="Books per year" pt="Livros por ano" />
          </h2>
          <div
            role="img"
            aria-label={`Books per year: ${s.perYear.map((p) => `${p.year} ${p.count}`).join(", ")}`}
            className="grid h-40 items-end gap-2"
            style={{ gridTemplateColumns: `repeat(${s.perYear.length}, minmax(0, 1fr))` }}
          >
            {s.perYear.map((p, i) => (
              <i
                key={p.year}
                className="bar block rounded"
                title={`${p.year}: ${p.count}`}
                style={{
                  height: `${Math.round((p.count / max) * 100)}%`,
                  background: p.year === s.lastFullYear ? "var(--bar-strong)" : "var(--bar)",
                  animationDelay: `${0.2 + i * 0.04}s`,
                }}
              />
            ))}
          </div>
          <div className="muted flex justify-between text-[12.8px]">
            <span>{s.perYear[0]?.year}</span>
            <span>
              {s.lastFullYear} · {s.lastFullYearCount}
            </span>
          </div>
        </section>

        <section className="tile span-2" style={{ justifyContent: "flex-start" }}>
          <h2 className="label m-0">
            <T en="How I rate" pt="Como classifico" />
          </h2>
          <div className="flex flex-col gap-2 text-[13px]">
            {s.ratings.map((r) => (
              <div key={r.stars} className="grid items-center gap-4" style={{ gridTemplateColumns: "56px 1fr 40px" }}>
                <span aria-label={`${r.stars} stars`}>{"★".repeat(r.stars)}</span>
                <i
                  className="block h-3 rounded-full"
                  style={{
                    width: `${Math.max(2, Math.round((r.count / maxRating) * 100))}%`,
                    background: r === topRating ? "var(--bar-strong)" : "var(--bar)",
                  }}
                />
                <span className="muted text-right">{r.count}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="tile span-all" style={{ justifyContent: "flex-start", gap: 8 }}>
          <h2 className="title m-0 pb-2">
            <T en="Recently finished" pt="Terminados recentemente" />
          </h2>
          {s.recent.map((b) => (
            <div
              key={`${b.title}-${b.dateRead}`}
              className="grid gap-x-4 gap-y-1 py-3 text-[15px] md:grid-cols-[2fr_1.4fr_96px_120px]"
              style={{ borderTop: "1px solid var(--color-border)" }}
            >
              <span className="font-semibold">{b.title}</span>
              <span className="muted">{b.author}</span>
              <span aria-label={`${b.rating} stars`}>{"★".repeat(Math.max(0, b.rating))}</span>
              <span className="muted md:text-right">{formatDate(b.dateRead)}</span>
            </div>
          ))}
        </section>
      </div>

      {links.length > 0 && (
        <section id="behind-the-essays" className="tile span-all mt-4" style={{ justifyContent: "flex-start", scrollMarginTop: 96 }}>
          <h2 className="title title--lg m-0">
            <T en="Behind the essays" pt="Por trás dos ensaios" />
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {links.map((l) => (
              <Link key={l.essay.slug} href={l.essay.href} className="book-link flex items-center gap-4 rounded-2xl p-4" style={{ background: "var(--surface-hover)" }}>
                <BookCover book={l.book} />
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="font-semibold">{shortTitle(l.book.title)}</span>
                  {l.book.author && <span className="muted small">{l.book.author}</span>}
                  <span className="book-link__essay small">→ {l.essay.title}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section id="shelf" className="tile span-all mt-4" style={{ justifyContent: "flex-start", scrollMarginTop: 96 }}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="title title--lg m-0">
            <T en="The shelf" pt="A estante" />
          </h2>
          <span className="muted small">
            <T
              en="Grouped by year. Scroll a shelf sideways; pick a book to pull it forward."
              pt="Agrupado por ano. Desliza uma prateleira para o lado; escolhe um livro para o puxar."
            />
          </span>
        </div>
        <Bookshelf years={years} />
      </section>

      <p className="muted small">
        <Link href="/lab" className="hover:underline">
          <T en="More experiments in the Lab →" pt="Mais experiências no Lab →" />
        </Link>
      </p>
    </div>
  );
}
