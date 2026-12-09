import Link from "next/link";
import { T } from "@/components/t";
import { getGalleries, getGallery } from "@/lib/content";
import { formatDate } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Seeing — Value Yonder",
  description: "Photography from around the world.",
  path: "/seeing",
});

export default async function SeeingPage() {
  const galleries = getGalleries();
  const totalPhotos = galleries.reduce((n, g) => n + g.imageCount, 0);
  const [first, ...others] = galleries;

  // A strip of photos from every gallery, a few each, newest first.
  const strip = (
    await Promise.all(
      galleries.map(async (g) => {
        const full = await getGallery(g.slug);
        return (full?.images ?? []).slice(1, 5).map((img) => ({ ...img, gallery: g.slug }));
      }),
    )
  ).flat().slice(0, 12);

  return (
    <div className="page">
      <div className="bento bento--tall stagger">
        <section className="tile tile--lg">
          <h1 className="h1">
            <T en="Seeing" pt="Ver" />
          </h1>
          <p className="muted m-0 text-base leading-normal">
            <T
              en={`Cities through glass: windows, reflections and vitrines. ${totalPhotos} photographs from ${galleries.length} places.`}
              pt={`Cidades através do vidro: janelas, reflexos e montras. ${totalPhotos} fotografias de ${galleries.length} lugares.`}
            />
          </p>
        </section>

        {first && (
          <Link href={`/seeing/${first.slug}`} className="tile tile--photo span-2 span-3 tall-2" style={{ minHeight: 496 }}>
            <img src={first.coverImage} alt={first.title} className="kb" />
            <span className="photo-caption glass" style={{ right: "auto", left: 24, bottom: 24, padding: "16px 24px" }}>
              <span className="label">
                {formatDate(first.date, { month: "short", year: "numeric" })} · <T en={`${first.imageCount} photos`} pt={`${first.imageCount} fotografias`} />
              </span>
              <span className="title title--lg">{first.title}</span>
            </span>
          </Link>
        )}

        <Link href="/lab" className="tile tile--inv">
          <span className="label">
            <T en="Lab idea" pt="Ideia do Lab" />
          </span>
          <span className="title">
            <T en="A map of every place, pinned where the photo was taken." pt="Um mapa de cada lugar, marcado onde a fotografia foi tirada." />
          </span>
          <span className="small muted">
            <T en="See the Lab ▸" pt="Ver o Lab ▸" />
          </span>
        </Link>

        {others.map((g, i) => (
          <Link
            key={g.slug}
            href={`/seeing/${g.slug}`}
            // Pairs of galleries fill a row; an odd one out takes the whole row.
            className={`tile tile--photo ${others.length % 2 && i === others.length - 1 ? "span-all" : "span-2"}`}
            style={{ minHeight: 320 }}
          >
            <img src={g.coverImage} alt={g.title} className="kb" loading="lazy" />
            <span className="photo-caption glass" style={{ right: "auto", left: 24, bottom: 24, padding: "16px 24px" }}>
              <span className="label">
                {formatDate(g.date, { month: "short", year: "numeric" })} · <T en={`${g.imageCount} photos`} pt={`${g.imageCount} fotografias`} />
              </span>
              <span className="title title--lg">{g.title}</span>
            </span>
          </Link>
        ))}

        {strip.length > 0 && (
          <section className="tile span-all" style={{ justifyContent: "flex-start" }}>
            <h2 className="title m-0">
              <T en="From the galleries" pt="Das galerias" />
            </h2>
            <div className="grid grid-cols-3 gap-2 md:grid-cols-6">
              {strip.map((img) => (
                <Link key={img.thumbSrc} href={`/seeing/${img.gallery}`} className="block overflow-hidden rounded-xl">
                  <img src={img.thumbSrc} alt={img.alt} loading="lazy" className="aspect-square w-full object-cover transition-transform duration-300 hover:scale-105" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
