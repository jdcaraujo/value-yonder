import { ThinkingIndex } from "@/components/thinking-index";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Thinking — Value Yonder",
  description: "Essays and thoughts on learning, progress and prosperity.",
  path: "/thinking",
});

export default function ThinkingPage() {
  return <ThinkingIndex />;
}
