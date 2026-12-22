import Link from "next/link";
import { T } from "@/components/t";
import { getAllEssays, getEssay, getGalleries, getGallery, ESSAY_SECTIONS } from "@/lib/content";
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
  const featured = galleries[0] ? await getGallery(galleries[0].slug) : null;
  const slides = featured?.images.slice(0, 3) ?? [];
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
                en="Former founder. Principal PM at Zendesk. Writing about what I’m learning."
                pt="Ex-fundador. Principal PM na Zendesk. A escrever sobre o que vou aprendendo."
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

        {/* Seeing: slow slideshow of the latest gallery */}
        {featured && (
          <Link href={`/seeing/${featured.slug}`} className="tile tile--photo tall-2" style={{ minHeight: 496 }}>
            {slides.map((img, i) => (
              <Photo
                key={img.thumbSrc}
                priority={i === 0}
                src={img.thumbSrc}
                alt={i === 0 ? featured.title : ""}
                className={`xf kb ${i === 0 ? "xf--keep" : ""}`}
                style={{ ["--i" as string]: slides.length - 1 - i, position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
              />
            ))}
            <span className="photo-caption glass">
              <span className="label">
                <T en="Seeing" pt="Ver" /> · {formatDate(featured.date, { month: "short", year: "numeric" })}
              </span>
              <span className="title title--sm">{featured.title}</span>
            </span>
          </Link>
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
        <Link href="/reading#shelf" className="tile tile--inv">
          <span className="label">Lab · 01</span>
          <span aria-hidden="true" className="flex h-12 items-end gap-1">
            {[42, 36, 48, 39, 45].map((h, i) => (
              <i
                key={i}
                className="bar rounded-sm"
                style={{ width: [14, 10, 18, 12, 14][i], height: h, background: ["#7a2e22", "#c9a24a", "#24324a", "#e6dcc6", "#5c6b4a"][i], animationDelay: `${0.3 + i * 0.06}s` }}
              />
            ))}
          </span>
          <span className="title">
            <T en="3D Bookshelf" pt="Estante 3D" />
          </span>
          <span className="small muted">
            <T en={`${reading.total} books ▸`} pt={`${reading.total} livros ▸`} />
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
