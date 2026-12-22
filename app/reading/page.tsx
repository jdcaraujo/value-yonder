import { Library, type LibraryBook } from "@/components/library";
import featuredTitles from "@/data/featured-books.json";
import { coverSlug } from "@/lib/cover-slug.mjs";
import { withBase } from "@/lib/base-path";
import { T } from "@/components/t";
import { getBooks, getEssayBookLinks } from "@/lib/content";
import { shortTitle } from "@/components/book-source";
import { getReadingStats, bookColor, formatDate } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Reading — Value Yonder",
  description: "Books read, with notes — an open bookshelf.",
  path: "/reading",
});

const formatDatePt = (date: string) => new Date(date).toLocaleDateString("pt-PT", { day: "numeric", month: "long", year: "numeric" });

/** StoryGraph cuts long reviews off mid-sentence ("…"): keep the whole sentences. */
function cleanReview(review: string): string {
  const text = review.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (!text.endsWith("…")) return text;
  return /^.*[.!?](?=\s)/.exec(text)?.[0] ?? text;
}

export default function ReadingPage() {
  const links = getEssayBookLinks();
  const library: LibraryBook[] = getBooks()
    .flatMap((y) => y.books.map((b) => ({ b, year: /^\d{4}$/.test(y.year) ? y.year : "" })))
    .sort((x, y) => y.year.localeCompare(x.year) || (y.b.dateRead || "").localeCompare(x.b.dateRead || ""))
    .map(({ b, year }) => {
      const title = shortTitle(b.title).replace(/\s*\. \. \.$/, "…");
      return {
        title,
        subtitle: b.title.slice(shortTitle(b.title).length).replace(/^\s*:\s*/, "").trim(),
        author: b.author,
        rating: b.rating || 0,
        year,
        date: { en: b.dateRead ? formatDate(b.dateRead) : year, pt: b.dateRead ? formatDatePt(b.dateRead) : year },
        format: b.format,
        review: cleanReview(b.review || ""),
        cover: featuredTitles.includes(b.title) ? withBase(`/covers/${coverSlug(b.title)}.webp`) : undefined,
        color: bookColor(b.title),
        essays: links.filter((l) => l.book.title === b.title).map((l) => ({ title: l.essay.title, href: l.essay.href })),
      };
    });
  // In the order of data/featured-books.json.
  const featured = featuredTitles.map((t) => {
    const book = library.find((b) => b.cover?.endsWith(`/${coverSlug(t)}.webp`));
    if (!book) throw new Error(`featured-books.json: "${t}" is not in books.json`);
    return book;
  });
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
        <section className="tile tile--lg span-2 span-3">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h1 className="h1">
              <T en="Reading" pt="Ler" />
            </h1>
            <a className="btn" href="https://app.thestorygraph.com/profile/danielaraujopt" target="_blank" rel="noopener noreferrer">
              <T en="Follow on StoryGraph ↗" pt="Seguir no StoryGraph ↗" />
            </a>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-4 md:flex md:gap-12">
            {stats.map((st) => (
              <span key={st.en} className="flex flex-col gap-1">
                <span className="h1 max-md:text-[32px]">{st.n}</span>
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
      </div>

      <Library featured={featured} books={library} />

      <div className="bento">
        <section className="tile span-2" style={{ justifyContent: "flex-start" }}>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="label m-0">
              <T en="Books per year" pt="Livros por ano" />
            </h2>
            <span className="muted small">
              <T en={`${s.lastFullYearCount} in ${s.lastFullYear}`} pt={`${s.lastFullYearCount} em ${s.lastFullYear}`} />
            </span>
          </div>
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
            <span>{s.perYear[s.perYear.length - 1]?.year}</span>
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
      </div>
    </div>
  );
}
