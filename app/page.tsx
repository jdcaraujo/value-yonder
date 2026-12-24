import Link from "next/link";
import { T } from "@/components/t";
import { getAllEssays, getEssay, getGalleries, ESSAY_SECTIONS } from "@/lib/content";
import { getQuotes, getReadingStats, bookColor, formatDate, teaser } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";
import { MAILTO } from "@/lib/contact";
import { Photo } from "@/components/photo";

export const metadata = buildMetadata({
  title: "Value Yonder — Daniel Araújo",
  description: "AI product leader. Former founder. Writing about what I'm learning.",
  path: "/",
});

export default async function HomePage() {
  const latestMeta = getAllEssays()[0];
  const latest = latestMeta ? await getEssay(latestMeta.section, latestMeta.slug) : null;
  const latestSection = ESSAY_SECTIONS.find((s) => s.slug === latest?.section)?.label;

  const galleries = getGalleries();
  const second = galleries[1];

  const quotes = getQuotes().slice(0, 3);
  const reading = getReadingStats();
  const chart = reading.perYear.filter((p) => p.year <= reading.lastFullYear).slice(-7);
  const chartMax = Math.max(1, ...chart.map((c) => c.count));

  return (
    <div className="page">
      <div className="bento stagger">
        {/* Hero — Daniel's own words from the previous site */}
        <section className="tile tile--lg span-2" style={{ gap: 24 }}>
          <div className="flex flex-col gap-2">
            <h1 className="h1">Daniel Araújo</h1>
            <p className="lead">
              <T
                en="Former founder. Group PM at Zendesk. Writing about what I’m learning."
                pt="Ex-fundador. Group PM na Zendesk. A escrever sobre o que vou aprendendo."
              />
            </p>
          </div>
          <p className="m-0 max-w-[560px] text-base leading-normal">
            <T
              en="I’m most interested in the moment AI moves from automating tasks to orchestrating workflows — when it becomes an org design question, not a productivity one."
              pt="O que mais me interessa é o momento em que a IA passa de automatizar tarefas a orquestrar fluxos de trabalho — quando se torna uma questão de desenho organizacional, e não de produtividade."
            />
          </p>
          <div className="flex flex-wrap gap-2">
            {latest && (
              <Link href={`/essays/${latest.section}/${latest.slug}`} className="btn btn--primary">
                <T en="Read the latest essay" pt="Ler o último ensaio" />
              </Link>
            )}
            <a href={MAILTO} className="btn">
              <T en="Get in touch" pt="Fale comigo" />
            </a>
          </div>
        </section>

        {/* Seeing: slow slideshow, one slide per gallery (paused on hover/focus) */}
        {galleries.length > 0 && (
          <div className="tile tile--photo tall-2 xf-group" style={{ minHeight: 496 }}>
            {galleries.map((g, i) => (
              <Link
                key={g.slug}
                href={`/seeing/${g.slug}`}
                className={`absolute inset-0 ${galleries.length > 1 ? "xf" : ""} ${i === 0 ? "xf--keep" : ""}`}
                style={{
                  ["--i" as string]: (galleries.length - i) % galleries.length,
                  animationName: "xf-galleries",
                  animationDuration: `${galleries.length * 6}s`,
                }}
              >
                <Photo src={g.coverImage} alt="" className="kb absolute inset-0 h-full w-full object-cover" priority={i === 0} />
                <span className="photo-caption glass">
                  <span className="label">
                    <T en="Seeing" pt="Ver" /> · {formatDate(g.date, { month: "short", year: "numeric" })}
                  </span>
                  <span className="title title--sm">{g.title}</span>
                </span>
              </Link>
            ))}
            {/* Like `xf` in globals.css, timed for however many galleries there are */}
            <style>{`@keyframes xf-galleries { 0%, ${100 / galleries.length - 5}% { opacity: 1; visibility: visible; } ${100 / galleries.length}%, 95% { opacity: 0; visibility: hidden; } 100% { opacity: 1; visibility: visible; } }`}</style>
          </div>
        )}

        {/* Latest essay */}
        {latest && (
          <Link href={`/essays/${latest.section}/${latest.slug}`} className="tile">
            <span className="label"><T en="Latest essay" pt="Último ensaio" /></span>
            <span className="title title--lg">{latest.title}</span>
            <span className="muted text-[15px] leading-normal">
              {latest.description || teaser(latest.contentHtml, 110)}
            </span>
            <span className="muted small">{formatDate(latest.date)} · {latestSection}</span>
          </Link>
        )}

        {/* Lab */}
        <Link href="/lab/starfield" className="tile tile--inv">
          <span className="label">Lab · 01</span>
          <svg aria-hidden="true" viewBox="0 0 96 48" className="h-12 w-24" fill="currentColor">
            {[[8, 34, 1.5], [22, 12, 2], [36, 28, 1], [50, 8, 1.5], [60, 38, 2], [76, 20, 1], [88, 36, 1.5]].map(([cx, cy, r]) => (
              <circle key={cx} cx={cx} cy={cy} r={r} />
            ))}
            <path d="M58 24 L84 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span className="title">
            <T en="Starfield" pt="Céu estrelado" />
          </span>
        </Link>

        {/* Latest read */}
        {reading.latest && (
          <Link href="/reading" className="tile">
            <span className="label flex items-center gap-2">
              <i className="live" aria-hidden="true" />
              <T en="Latest read" pt="Última leitura" />
            </span>
            <span className="flex items-end gap-4">
              <span aria-hidden="true" className="h-24 w-16 shrink-0 overflow-hidden rounded" style={{ background: bookColor(reading.latest.title) }}>
                {reading.latest.cover && <img src={reading.latest.cover} alt="" className="h-full w-full object-cover" loading="lazy" />}
              </span>
              <span className="flex min-w-0 flex-col gap-1">
                <span className="title title--sm">{reading.latest.title}</span>
                <span className="muted small">{reading.latest.author}</span>
              </span>
            </span>
          </Link>
        )}

        {/* Books per year */}
        <Link href="/reading" className="tile">
          <span className="label">
            <T en={`Books read in ${reading.lastFullYear}`} pt={`Livros lidos em ${reading.lastFullYear}`} />
          </span>
          <span className="h1">{reading.lastFullYearCount}</span>
          <span className="flex flex-col gap-2">
            <span aria-hidden="true" className="flex h-10 items-end gap-1">
              {chart.map((c, i) => (
                <i
                  key={c.year}
                  className="bar flex-1 rounded-sm"
                  style={{
                    height: `${Math.round((c.count / chartMax) * 100)}%`,
                    background: c.year === reading.lastFullYear ? "var(--bar-strong)" : "var(--bar)",
                    animationDelay: `${0.3 + i * 0.05}s`,
                  }}
                />
              ))}
            </span>
            <span className="muted flex justify-between text-[12.8px]">
              <span>{chart[0]?.year}</span>
              <span>{chart[chart.length - 1]?.year}</span>
            </span>
          </span>
        </Link>

        {/* Rotating quotes from the essays (verbatim, data/quotes.json). All quotes share one
            grid cell, so the tile grows to fit the longest (no clipping on phones). */}
        {quotes.length > 0 && (
          <div className="tile tile--lg xf-group relative span-2 overflow-hidden" style={{ minHeight: 200, display: "grid" }}>
            {quotes.map((q, i) => (
              <Link
                key={q.href}
                href={q.href}
                className={`xf ${i === 0 ? "xf--keep" : ""} after:absolute after:inset-0 flex flex-col justify-between gap-6`}
                style={{ ["--i" as string]: i === 0 ? 0 : quotes.length - i, gridArea: "1 / 1" }}
              >
                <span className="label">{q.title}</span>
                <span className="title title--sm" style={{ lineHeight: 1.3 }}>“{q.text}”</span>
              </Link>
            ))}
          </div>
        )}

        {/* Second gallery */}
        {second && (
          <Link href={`/seeing/${second.slug}`} className="tile tile--photo span-2" style={{ minHeight: 200 }}>
            <Photo src={second.coverImage} alt={second.title} className="kb" loading="lazy" />
            <span className="photo-chip glass">
              <T en="Seeing" pt="Ver" /> · {second.title}
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}
