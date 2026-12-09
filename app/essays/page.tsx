import { ThinkingIndex } from "@/components/thinking-index";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Essays — Value Yonder",
  description: "Notes organised around a question — on learning, on progress, and on prosperity.",
  path: "/essays",
});

// Kept for existing links; same view as /thinking.
export default function EssaysPage() {
  return <ThinkingIndex />;
}
