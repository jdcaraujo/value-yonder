"use client";

import { useEffect, useState } from "react";

/** Thin bar that fills as the reader scrolls through the page. */
export function ReadingProgress() {
  const [p, setP] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const d = document.documentElement;
      const max = Math.max(1, d.scrollHeight - window.innerHeight);
      setP(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <span
      role="progressbar"
      aria-label="Reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(p * 100)}
      className="mt-2 block h-1 overflow-hidden rounded-full"
      style={{ background: "var(--color-border)" }}
    >
      <i className="block h-1 rounded-full" style={{ width: `${Math.max(4, p * 100)}%`, background: "var(--bar-strong)", transition: "width .2s linear" }} />
    </span>
  );
}
