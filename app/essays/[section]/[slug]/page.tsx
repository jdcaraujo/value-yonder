import { notFound } from "next/navigation";
import { getEssay, getAllEssaySlugs, getEssaysBySlug, getSectionEssays, EssaySection, ESSAY_SECTIONS, stripAndExcerpt, getBookForEssay } from "@/lib/content";
import { ArticleLayout } from "@/components/article-layout";
import { buildMetadata } from "@/lib/seo";

interface Props {
  params: Promise<{ section: string; slug: string }>;
}

export async function generateStaticParams() {
  return getAllEssaySlugs();
}

export async function generateMetadata({ params }: Props) {
  const { section, slug } = await params;
  const essay = await getEssay(section as EssaySection, slug);
  if (!essay) return {};
  const description = essay.description || stripAndExcerpt(essay.contentHtml);
  return buildMetadata({
    title: `${essay.title} — Value Yonder`,
    ogTitle: essay.title,
    description,
    path: `/essays/${section}/${slug}`,
    ogType: "article",
    images: [`/og/${section}/${slug}.png`],
    publishedTime: essay.date,
  });
}

export default async function EssayPage({ params }: Props) {
  const { section, slug } = await params;
  const essay = await getEssay(section as EssaySection, slug);
  if (!essay) notFound();

  const sectionLabel = ESSAY_SECTIONS.find((s) => s.slug === section)?.label || section;
  const description = essay.description || stripAndExcerpt(essay.contentHtml);
  const url = `https://valueyonder.com/essays/${section}/${slug}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "headline": essay.title,
      "description": description,
      "url": url,
      "datePublished": essay.date,
      "author": { "@type": "Person", "name": "Daniel Araújo", "url": "https://valueyonder.com" },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Essays", "item": "https://valueyonder.com/essays" },
        { "@type": "ListItem", "position": 2, "name": sectionLabel, "item": `https://valueyonder.com/essays/${section}` },
        { "@type": "ListItem", "position": 3, "name": essay.title, "item": url },
      ],
    },
  ];

  const relatedEssays = essay.relatedEssays?.length
    ? getEssaysBySlug(essay.relatedEssays)
    : getSectionEssays(essay.section, essay.slug, 3);
  const related = relatedEssays.map((e) => ({
    href: `/essays/${e.section}/${e.slug}`,
    label: ESSAY_SECTIONS.find((s) => s.slug === e.section)?.label || e.section,
    title: e.title,
    date: e.date,
  }));

  return (
    <ArticleLayout
      back={{ href: "/thinking", en: "All essays", pt: "Todos os ensaios" }}
      kicker={sectionLabel}
      title={essay.title}
      description={essay.description}
      date={essay.date}
      readingTime={essay.readingTime}
      html={essay.contentHtml}
      related={related}
      jsonLd={jsonLd}
      book={getBookForEssay(slug)}
      handwritten
    />
  );
}
