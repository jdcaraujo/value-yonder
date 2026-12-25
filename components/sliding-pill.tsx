"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

// Stretchy tab pill (after DesignBookmark's "Tab Pill" motion study).
// Two springs per pill, one per edge. The edge facing the move is stiff and the
// other is soft, so the pill stretches toward the new tab, then pulls its tail in.

type Spring = { x: number; v: number; t: number; k: number; c: number };
const LEAD = [620, 40] as const;
const TRAIL = [170, 19] as const;

const spring = (x: number): Spring => ({ x, v: 0, t: x, k: LEAD[0], c: LEAD[1] });
const step = (s: Spring, dt: number) => {
  const a = -s.k * (s.x - s.t) - s.c * s.v;
  s.v += a * dt;
  s.x += s.v * dt;
};
const settled = (s: Spring) => Math.abs(s.x - s.t) < 0.3 && Math.abs(s.v) < 0.3;

/**
 * Moves `pillRef` under the `index`-th `[data-tab]` child of `containerRef`.
 * `rows`: the tabs can wrap, so the pill also follows the tab's row and height.
 * index -1 hides the pill (a page that isn't in the menu, e.g. /about).
 */
export function useSlidingPill(containerRef: RefObject<HTMLElement | null>, pillRef: RefObject<HTMLElement | null>, index: number, rows = false) {
  const st = useRef({ a: spring(0), b: spring(0), cur: -1, idx: index, raf: 0, last: 0, ready: false });
  st.current.idx = index;

  // Where the active tab is, relative to the container.
  const target = () => {
    const tabs = containerRef.current?.querySelectorAll<HTMLElement>("[data-tab]");
    const el = tabs?.[st.current.idx];
    if (rows && el && pillRef.current) {
      pillRef.current.style.top = `${el.offsetTop}px`;
      pillRef.current.style.height = `${el.offsetHeight}px`;
    }
    return el ? { left: el.offsetLeft, right: el.offsetLeft + el.offsetWidth } : null;
  };

  const render = () => {
    const pill = pillRef.current;
    const { a, b } = st.current;
    if (!pill) return;
    pill.style.transform = `translateX(${a.x.toFixed(2)}px)`;
    pill.style.width = `${Math.max(0, b.x - a.x).toFixed(2)}px`;
  };

  const snap = () => {
    const t = target();
    const s = st.current;
    if (!t) return;
    s.a.x = s.a.t = t.left;
    s.b.x = s.b.t = t.right;
    s.a.v = s.b.v = 0;
    render();
    // Until now the active tab paints its own highlight (see .nav-pill in globals.css).
    if (containerRef.current) containerRef.current.dataset.pill = "ready";
  };

  const run = () => {
    const s = st.current;
    cancelAnimationFrame(s.raf);
    s.last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min((now - s.last) / 1000, 1 / 30);
      s.last = now;
      for (let i = 0; i < 4; i++) {
        step(s.a, dt / 4);
        step(s.b, dt / 4);
      }
      render();
      if (settled(s.a) && settled(s.b)) {
        s.a.x = s.a.t;
        s.b.x = s.b.t;
        render();
        return;
      }
      s.raf = requestAnimationFrame(frame);
    };
    s.raf = requestAnimationFrame(frame);
  };

  // Before paint, so the first frame already has the pill in place.
  useLayoutEffect(() => {
    const s = st.current;
    const pill = pillRef.current;
    if (pill) pill.style.opacity = index < 0 ? "0" : "1";
    if (index < 0) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // First placement, coming back from a hidden pill, or reduced motion: no slide.
    if (!s.ready || s.cur < 0 || reduce) {
      snap();
      s.ready = true;
      s.cur = index;
      return;
    }
    const t = target();
    if (!t) return;
    const dir = index > s.cur ? 1 : -1;
    s.cur = index;
    s.a.t = t.left;
    s.b.t = t.right;
    const [lead, trail] = dir > 0 ? [s.b, s.a] : [s.a, s.b];
    [lead.k, lead.c] = LEAD;
    [trail.k, trail.c] = TRAIL;
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  // Tab widths change with the language toggle, fonts loading and resizes.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      if (st.current.cur >= 0) snap();
    });
    ro.observe(el);
    el.querySelectorAll("[data-tab]").forEach((t) => ro.observe(t));
    const s = st.current;
    return () => {
      ro.disconnect();
      cancelAnimationFrame(s.raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
