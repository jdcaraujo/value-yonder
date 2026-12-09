import Link from "next/link";
import { T } from "@/components/t";
import { getAllEssays, getEssay, getGalleries, getGallery, ESSAY_SECTIONS } from "@/lib/content";
import { getBeliefSampler, getReadingStats, bookColor, formatDate, teaser } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";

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

  const beliefs = getBeliefSampler(3);
  const reading = getReadingStats();
  const chart = reading.perYear.filter((p) => p.year <= reading.lastFullYear).slice(-7);
  const chartMax = Math.max(1, ...chart.map((c) => c.count));

  return (
    <div className="page">
      <div className="bento bento--tall stagger">
        {/* Hero */}
        <section className="tile tile--lg span-2" style={{ gap: 32 }}>
          <h1 className="h1">
            <T
              en="Hi, I’m Daniel. I think, read and look around — then build with AI."
              pt="Olá, sou o Daniel. Penso, leio e observo — e depois construo com IA."
            />
          </h1>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="muted text-[15px]">
              <T en="Product manager, ex-founder · Portugal" pt="Product manager, ex-fundador · Portugal" />
            </span>
            <div className="flex flex-wrap gap-2">
              {latest && (
                <Link href={`/essays/${latest.section}/${latest.slug}`} className="btn btn--primary">
                  <T en="Read the latest essay" pt="Ler o último ensaio" />
                </Link>
              )}
              <Link href="/about" className="btn">
                <T en="About me" pt="Sobre mim" />
              </Link>
            </div>
          </div>
        </section>

        {/* Seeing: slow slideshow of the latest gallery */}
        {featured && (
          <Link href={`/seeing/${featured.slug}`} className="tile tile--photo tall-2" style={{ minHeight: 496 }}>
            {slides.map((img, i) => (
              <img
                key={img.thumbSrc}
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
          <span aria-hidden="true" className="flex h-16 items-end gap-1">
            {[56, 48, 64, 52, 60].map((h, i) => (
              <i
                key={i}
                className="bar rounded-sm"
                style={{ width: [14, 10, 18, 12, 14][i], height: h, background: ["#7a2e22", "#c9a24a", "#24324a", "#e6dcc6", "#5c6b4a"][i], animationDelay: `${0.3 + i * 0.06}s` }}
              />
            ))}
          </span>
          <span className="title">
            <T en="A 3D bookshelf of everything I’ve read" pt="Uma estante 3D com tudo o que li" />
          </span>
          <span className="small muted">
            <T en="Built with Claude · Open ▸" pt="Feito com o Claude · Abrir ▸" />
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
          <span className="display">{reading.lastFullYearCount}</span>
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

        {/* Rotating beliefs */}
        {beliefs.length > 0 && (
          <Link href="/thinking" className="tile tile--lg span-2 relative overflow-hidden" style={{ minHeight: 240, display: "block" }}>
            {beliefs.map((b, i) => (
              <span
                key={b.id}
                className={`xf ${i === 0 ? "xf--keep" : ""} absolute flex flex-col justify-between gap-6`}
                style={{ ["--i" as string]: i === 0 ? 0 : beliefs.length - i, inset: 32, background: "var(--color-card)" }}
              >
                <span className="label">
                  <T en="Something I believe" pt="Algo em que acredito" /> · {b.domain}
                </span>
                <span className="title title--lg" style={{ lineHeight: 1.15 }}>{b.thesis}</span>
              </span>
            ))}
          </Link>
        )}

        {/* Second gallery */}
        {second && (
          <Link href={`/seeing/${second.slug}`} className="tile tile--photo span-2">
            <img src={second.coverImage} alt={second.title} className="kb" loading="lazy" />
            <span className="photo-chip glass">
              <T en="Seeing" pt="Ver" /> · {second.title}
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}
