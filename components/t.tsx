import type { ReactNode } from "react";

/** UI copy. The site is all English: `pt` holds old translations and is never rendered. */
export function T({ en }: { en: ReactNode; pt?: ReactNode }) {
  return <span>{en}</span>;
}
