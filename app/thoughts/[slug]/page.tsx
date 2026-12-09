import { notFound } from "next/navigation";
import { getThought, getThoughts, getAllEssays, ESSAY_SECTIONS, stripAndExcerpt } from "@/lib/content";
import { pickBelief } from "@/lib/site";
import { ArticleLayout } from "@/components/article-layout";
import { buildMetadata } from "@/lib/seo";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getThoughts().map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const thought = await getThought(slug);
  if (!thought) return {};
  const description = stripAndExcerpt(thought.contentHtml);
  return buildMetadata({
    title: `${thought.title} — Value Yonder`,
    ogTitle: thought.title,
    description,
    path: `/thoughts/${slug}`,
    ogType: "article",
    publishedTime: thought.date,
  });
}

export default async function ThoughtPage({ params }: Props) {
  const { slug } = await params;
  const thought = await getThought(slug);
  if (!thought) notFound();

  const description = stripAndExcerpt(thought.contentHtml);
  const url = `https://valueyonder.com/thoughts/${slug}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "headline": thought.title,
      "description": description,
      "url": url,
      "datePublished": thought.date,
      "author": { "@type": "Person", "name": "Daniel Araújo", "url": "https://valueyonder.com" },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Thoughts", "item": "https://valueyonder.com/thoughts" },
        { "@type": "ListItem", "position": 2, "name": thought.title, "item": url },
      ],
    },
  ];

  const related = [
    ...getThoughts()
      .filter((t) => t.slug !== slug)
      .map((t) => ({ href: `/thoughts/${t.slug}`, label: "Thought", title: t.title, date: t.date })),
    ...getAllEssays().map((e) => ({
      href: `/essays/${e.section}/${e.slug}`,
      label: ESSAY_SECTIONS.find((s) => s.slug === e.section)?.label || e.section,
      title: e.title,
      date: e.date,
    })),
  ].slice(0, 3);

  return (
    <ArticleLayout
      back={{ href: "/thoughts", en: "All thoughts", pt: "Todos os pensamentos" }}
      kicker="Thought"
      title={thought.title}
      date={thought.date}
      readingTime={thought.readingTime}
      html={thought.contentHtml}
      related={related}
      belief={pickBelief(slug)}
      jsonLd={jsonLd}
    />
  );
}
