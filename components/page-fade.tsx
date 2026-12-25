"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, type ReactNode } from "react";

/**
 * Fades each new page in after a link click; the nav, footer and sky stay still. It animates
 * the wrapper instead of remounting it, so scroll restoration and page state are untouched.
 */
export function PageFade({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef(pathname);

  useLayoutEffect(() => {
    if (last.current === pathname) return; // first load: show the page at once
    last.current = pathname;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fade = ref.current?.animate(
      [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }],
      { duration: 320, easing: "cubic-bezier(.2,.7,.2,1)" },
    );
    return () => fade?.cancel();
  }, [pathname]);

  return <div ref={ref}>{children}</div>;
}
