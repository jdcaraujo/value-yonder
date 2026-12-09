import { notFound } from "next/navigation";
import { ESSAY_SECTIONS } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { ThinkingIndex } from "@/components/thinking-index";

interface Props {
  params: Promise<{ section: string }>;
}

export function generateStaticParams() {
  return ESSAY_SECTIONS.map(({ slug }) => ({ section: slug }));
}

export async function generateMetadata({ params }: Props) {
  const { section } = await params;
  const label = ESSAY_SECTIONS.find((s) => s.slug === section)?.label;
  if (!label) return {};
  return buildMetadata({
    title: `${label} — Value Yonder`,
    description: `All essays on ${label.replace(/^On /, "").toLowerCase()}.`,
    path: `/essays/${section}`,
  });
}

// Kept for existing links; /thinking with this section pre-selected.
export default async function SectionPage({ params }: Props) {
  const { section } = await params;
  if (!ESSAY_SECTIONS.some((s) => s.slug === section)) notFound();
  return <ThinkingIndex initial={section} />;
}
