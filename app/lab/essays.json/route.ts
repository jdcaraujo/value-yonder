import { buildAskIndex } from "@/lib/ask-index";

export const dynamic = "force-static";

/** What "Ask my essays" searches: every passage with its vector. */
export function GET() {
  return Response.json(buildAskIndex());
}
