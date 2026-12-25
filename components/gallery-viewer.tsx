"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, animate, AnimatePresence, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { FadeIn } from "@/components/fade-in";
import { Portal } from "@/components/portal";
import { useDialogFocus } from "@/components/use-dialog-focus";

interface ImageData {
  src: string;
  thumbSrc: string;
  fullSrc: string;
  alt: string;
  caption: string;
  /** Size of the full version, in pixels */
  width: number;
  height: number;
}

type PhotoSegment = { type: "photos"; indices: number[]; layout: "single" | "pair" | "grid" | "trio" };
type TextSegment  = { type: "text"; paragraphs: string[] };
type Segment = TextSegment | PhotoSegment;

interface Props {
  segments: Segment[];
  images: ImageData[];
}

function Photo({
  img,
  large = false,
  onClick,
}: {
  img: ImageData;
  large?: boolean;
  onClick: () => void;
}) {
  return (
    <figure
      className="rounded-2xl overflow-hidden"
      style={{ background: "var(--color-card)" }}
    >
      <button type="button" onClick={onClick} aria-label={`Open photo: ${img.alt}`} className="block w-full cursor-zoom-in p-0 focus-visible:-outline-offset-2">
      <picture>
        <source media="(max-width: 767px)" srcSet={img.thumbSrc.replace("/thumb/", "/small/")} type="image/webp" />
        {large && <source media="(min-width: 1280px)" srcSet={img.fullSrc} type="image/webp" />}
        <source srcSet={img.thumbSrc} type="image/webp" />
        <img
          src={img.src}
          alt={img.alt}
          width={img.width}
          height={img.height}
          className="h-auto w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
          loading="lazy"
        />
      </picture>
      </button>
      {img.caption && (
        <figcaption className="px-4 py-3 text-xs text-neutral-500 leading-relaxed italic">
          {img.caption}
        </figcaption>
      )}
    </figure>
  );
}

function PhotoBlock({
  segment,
  images,
  onOpen,
}: {
  segment: PhotoSegment;
  images: ImageData[];
  onOpen: (index: number) => void;
}) {
  const entries = segment.indices
    .map((idx) => ({ idx, img: images[idx] }))
    .filter((e) => Boolean(e.img));

  // Grids are split into rows of two; an odd photo joins the last row.
  const rows: (typeof entries)[] = [];
  if (segment.layout === "grid") {
    for (let i = 0; i < entries.length; i += 2) rows.push(entries.slice(i, i + 2));
    if (rows.length > 1 && rows[rows.length - 1].length === 1) rows[rows.length - 2].push(...rows.pop()!);
  } else {
    rows.push(entries);
  }
  const cols = segment.layout === "single" ? "grid-cols-1" : segment.layout === "trio" ? "grid-cols-3" : "grid-cols-2";

  return (
    <div className="space-y-3">
      {rows.map((row) => {
        // From tablets up, widths follow each photo's shape so a row shares one height. The row is
        // as wide as the page allows, but never taller than the window or bigger than the files.
        const ratio = row.reduce((sum, { img }) => sum + img.width / img.height, 0);
        const fileHeight = Math.min(...row.map(({ img }) => img.height));
        return (
          <div
            key={row[0].idx}
            className={`mx-auto grid items-start gap-3 md:flex ${cols}`}
            style={{ maxWidth: `min(100%, ${Math.round(ratio * fileHeight)}px, ${(ratio * 80).toFixed(1)}vh)` }}
          >
            {row.map(({ idx, img }) => (
              <div key={idx} className="min-w-0" style={{ flex: `${(img.width / img.height).toFixed(4)} 1 0%` }}>
                <Photo large={row.length === 1} img={img} onClick={() => onOpen(idx)} />
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

export function GalleryViewer({ segments, images }: Props) {
  // The open photo's place on an endless strip (it can run past either end, and wraps around).
  const [pos, setPos] = useState<number | null>(null);
  const at = (p: number) => ((p % images.length) + images.length) % images.length;
  const lightbox = pos !== null ? images[at(pos)] : null;

  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogFocus(lightbox !== null, dialogRef);

  // Where the strip is now, counted in photos: 2.5 is halfway between the third and the fourth.
  const strip = useMotionValue(0);
  const stripX = useTransform(strip, (v) => `${-v * 100}%`);
  const reduceMotion = useReducedMotion();

  const open = (idx: number) => { strip.jump(idx); setPos(idx); };
  const close = useCallback(() => setPos(null), []);
  const goTo = useCallback(
    (target: number, velocity = 0) => {
      setPos(target);
      if (reduceMotion) strip.jump(target);
      else animate(strip, target, { type: "spring", stiffness: 320, damping: 36, velocity });
    },
    [reduceMotion, strip]
  );
  const step = useCallback((delta: number) => { if (pos !== null) goTo(pos + delta); }, [pos, goTo]);

  // Once pinch-zoomed, one finger moves around the photo, so the browser gets the touches back.
  const [zoomed, setZoomed] = useState(false);
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const update = () => setZoomed(viewport.scale > 1.01);
    viewport.addEventListener("resize", update);
    return () => viewport.removeEventListener("resize", update);
  }, []);

  // Swipe: the strip follows the finger, then settles on the next photo or springs back.
  const swipe = useRef<{ id: number; x: number; y: number; from: number; on: boolean; lastX: number; lastT: number; speed: number } | null>(null);
  const swiped = useRef(false); // a swipe must not also count as the tap that closes the photo
  const onPointerDown = (e: React.PointerEvent) => {
    swiped.current = false;
    if (swipe.current) {
      // A second finger is a pinch, not a swipe.
      if (swipe.current.on && pos !== null) goTo(pos);
      swipe.current = null;
      return;
    }
    // Mouse users have the arrows.
    if (e.pointerType === "mouse" || !e.isPrimary || zoomed) return;
    swipe.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: strip.get(), on: false, lastX: e.clientX, lastT: e.timeStamp, speed: 0 };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = swipe.current;
    if (!s || s.id !== e.pointerId) return;
    const dx = e.clientX - s.x;
    if (!s.on) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - s.y)) return;
      s.on = true;
      swiped.current = true;
      strip.stop();
      s.from = strip.get();
      s.x = e.clientX; // start from here, so the photo doesn't jump
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const dt = e.timeStamp - s.lastT;
    if (dt > 0) { s.speed = (e.clientX - s.lastX) / dt; s.lastX = e.clientX; s.lastT = e.timeStamp; }
    strip.set(s.from - (e.clientX - s.x) / e.currentTarget.clientWidth);
  };
  const onPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = swipe.current;
    if (!s || s.id !== e.pointerId) return;
    swipe.current = null;
    if (!s.on || pos === null) return;
    const speed = e.timeStamp - s.lastT > 80 ? 0 : s.speed; // px per ms; a finger that rested has none
    const moved = strip.get() - pos;
    let delta = 0;
    if (e.type !== "pointercancel") {
      if (Math.abs(speed) > 0.3) delta = -Math.sign(speed);
      else if (Math.abs(moved) > 0.3) delta = Math.sign(moved);
      if (delta * moved < 0) delta = 0; // flicked back towards the photo they started on
    }
    goTo(pos + delta, (-speed * 1000) / e.currentTarget.clientWidth);
  };

  // Keyboard: Escape closes, arrows navigate
  useEffect(() => {
    if (pos === null) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [pos, close, step]);

  // Prevent body scroll when open
  useEffect(() => {
    document.body.style.overflow = lightbox ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [lightbox]);

  return (
    <>
      <div className="space-y-14">
        {segments.map((seg, i) => (
          <FadeIn key={i} delay={0.05}>
            {seg.type === "text" ? (
              <div className="mx-auto max-w-3xl space-y-4">
                {seg.paragraphs.map((para, j) => (
                  <p key={j} className="text-neutral-300 leading-relaxed text-base md:text-lg">
                    {para}
                  </p>
                ))}
              </div>
            ) : (
              <PhotoBlock segment={seg} images={images} onOpen={open} />
            )}
          </FadeIn>
        ))}
      </div>

      {/* Lightbox */}
      <Portal>
      <AnimatePresence>
        {lightbox && (
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-label={lightbox.alt}
            aria-modal="true"
            className="fixed inset-0 z-[100] overflow-hidden cursor-zoom-out"
            style={{ background: "rgba(5, 6, 12, 0.96)", touchAction: zoomed ? "auto" : "pinch-zoom" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => { if (!swiped.current) close(); }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
          >
            <motion.div
              className="h-full"
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* The open photo and its two neighbours, side by side */}
              <motion.div className="relative h-full" style={{ x: stripX }}>
                {[pos! - 1, pos!, pos! + 1].map((p) => {
                  const img = images[at(p)];
                  return (
                    <div
                      key={p}
                      className="absolute inset-y-0 flex w-full flex-col items-center justify-center"
                      style={{ left: `${p * 100}%` }}
                      aria-hidden={p !== pos}
                    >
                      <picture>
                        <source srcSet={img.fullSrc} type="image/webp" />
                        <img
                          src={img.src}
                          alt={img.alt}
                          draggable={false}
                          className="max-w-[92vw] max-h-[85vh] object-contain rounded-xl"
                          style={{ boxShadow: "0 24px 80px rgba(0,0,0,0.7)" }}
                        />
                      </picture>
                      {img.caption && (
                        <p className="mt-4 text-sm text-neutral-400 text-center max-w-lg px-4 italic leading-relaxed" onClick={(e) => e.stopPropagation()}>
                          {img.caption}
                        </p>
                      )}
                    </div>
                  );
                })}
              </motion.div>
            </motion.div>

            {/* Prev / next */}
            <button
              className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 flex size-11 items-center justify-center text-3xl text-[#e4e4e7] hover:text-[#ffffff] transition-colors cursor-pointer"
              onClick={(e) => { e.stopPropagation(); step(-1); }}
              aria-label="Previous photo"
            >
              ‹
            </button>
            <button
              className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 flex size-11 items-center justify-center text-3xl text-[#e4e4e7] hover:text-[#ffffff] transition-colors cursor-pointer"
              onClick={(e) => { e.stopPropagation(); step(1); }}
              aria-label="Next photo"
            >
              ›
            </button>

            {/* Close hint */}
            <button
              className="absolute top-3 right-3 flex size-11 items-center justify-center cursor-pointer text-[#e4e4e7] hover:text-[#ffffff] transition-colors text-xl"
              onClick={close}
              data-autofocus
              aria-label="Close"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      </Portal>
    </>
  );
}
