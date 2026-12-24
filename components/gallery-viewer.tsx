"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const lightbox = lightboxIdx !== null ? images[lightboxIdx] : null;

  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogFocus(lightbox !== null, dialogRef);

  const close = useCallback(() => setLightboxIdx(null), []);
  const step = useCallback(
    (delta: number) =>
      setLightboxIdx((idx) =>
        idx === null ? idx : (idx + delta + images.length) % images.length
      ),
    [images.length]
  );

  // Keyboard: Escape closes, arrows navigate
  useEffect(() => {
    if (lightboxIdx === null) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [lightboxIdx, close, step]);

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
              <PhotoBlock segment={seg} images={images} onOpen={setLightboxIdx} />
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
            className="fixed inset-0 z-[100] flex items-center justify-center cursor-zoom-out"
            style={{ background: "rgba(5, 6, 12, 0.96)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={close}
          >
            <motion.div
              className="relative max-w-[92vw] max-h-[92vh] flex flex-col items-center"
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <picture>
                <source srcSet={lightbox.fullSrc} type="image/webp" />
                <img
                  src={lightbox.src}
                  alt={lightbox.alt}
                  className="max-w-[92vw] max-h-[85vh] object-contain rounded-xl"
                  style={{ boxShadow: "0 24px 80px rgba(0,0,0,0.7)" }}
                  onClick={close}
                />
              </picture>
              {lightbox.caption && (
                <p className="mt-4 text-sm text-neutral-400 text-center max-w-lg px-4 italic leading-relaxed">
                  {lightbox.caption}
                </p>
              )}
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
