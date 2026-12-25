"use client";

import { useEffect, useId, useRef, useState } from "react";

type Lens = { w: number; h: number; map: string };

const RIM = 22; // how far in from the edge the glass bends the photo, in px

/** Which way, and how far, each pixel of a rounded pane bends what is behind it (red = x, green = y). */
function lensMap(w: number, h: number, radius: number): string | null {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const img = ctx.createImageData(w, h);
  const r = Math.min(radius, h / 2);
  const rim = Math.min(RIM, h * 0.42);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - w / 2;
      const py = y + 0.5 - h / 2;
      const qx = Math.abs(px) - (w / 2 - r);
      const qy = Math.abs(py) - (h / 2 - r);
      // Direction to, and distance from, the nearest edge.
      let nx = 0, ny = 0, d: number;
      if (qx > 0 && qy > 0) {
        const l = Math.hypot(qx, qy);
        nx = qx / l; ny = qy / l; d = r - l;
      } else if (qx > qy) { nx = 1; d = r - qx; }
      else { ny = 1; d = r - qy; }
      const u = Math.min(1, Math.max(0, 1 - d / rim));
      const bend = 1 - Math.sqrt(1 - u * u); // a rounded edge: flat in the middle, steep at the rim
      const i = (y * w + x) * 4;
      img.data[i] = 128 - Math.sign(px) * nx * bend * 127;
      img.data[i + 1] = 128 - Math.sign(py) * ny * bend * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL();
}

/**
 * A photo caption on smoked glass (`.photo-caption` in globals.css). In Chromium browsers the edges
 * also bend the photo; Safari and Firefox can't run an SVG filter on a backdrop (and Safari wrongly
 * says it can, hence the browser check), so they keep the plain blur.
 */
export function LensCaption({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const id = `lens-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const [lens, setLens] = useState<Lens | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !/Chrome\//.test(navigator.userAgent)) return;
    let live = true;
    let size = "";
    const observer = new ResizeObserver(async () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (!w || !h || size === `${w}x${h}`) return;
      size = `${w}x${h}`;
      const map = lensMap(w, h, parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0);
      if (!map) return;
      // Decode first, so the glass never flashes without its map.
      const img = new Image();
      img.src = map;
      await img.decode().catch(() => {});
      if (live && size === `${w}x${h}`) setLens({ w, h, map });
    });
    observer.observe(el);
    return () => { live = false; observer.disconnect(); };
  }, []);

  return (
    <span
      ref={ref}
      className={`photo-caption ${className}`}
      data-lens={lens ? "" : undefined}
      style={lens ? ({ "--lens": `url(#${id})` } as React.CSSProperties) : undefined}
    >
      {children}
      {lens && (
        <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
          <filter id={id} filterUnits="userSpaceOnUse" x="0" y="0" width={lens.w} height={lens.h} colorInterpolationFilters="sRGB">
            <feImage href={lens.map} x="0" y="0" width={lens.w} height={lens.h} preserveAspectRatio="none" result="map" />
            <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="soft" />
            <feDisplacementMap in="soft" in2="map" scale="150" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}
    </span>
  );
}
