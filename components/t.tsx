import type { ReactNode } from "react";

/**
 * Bilingual UI copy. Both languages are rendered; CSS hides the one that
 * doesn't match <html data-lang> (set pre-paint in the root layout), so the
 * static export needs no per-language routes.
 */
export function T({ en, pt }: { en: ReactNode; pt: ReactNode }) {
  return (
    <>
      <span className="l-en" lang="en">{en}</span>
      <span className="l-pt" lang="pt">{pt}</span>
    </>
  );
}
