import { ThinkingIndex } from "@/components/thinking-index";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Thoughts — Value Yonder",
  description: "Random thoughts, clustered by themes instead of dates.",
  path: "/thoughts",
});

// Kept for existing links; /thinking filtered to thoughts.
export default function ThoughtsPage() {
  return <ThinkingIndex initial="thoughts" />;
}
