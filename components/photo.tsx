import type { CSSProperties } from "react";

/**
 * A gallery photo at a sensible size. `src` is the 1200px `/thumb/` file; phones get the
 * 800px `/small/` one, and `mini` always uses the 320px `/mini/` one (small grids).
 * The files come from scripts/make-photo-sizes.mjs.
 */
export function Photo({
  src,
  alt,
  className,
  style,
  mini = false,
  priority = false,
  loading,
}: {
  src: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
  mini?: boolean;
  priority?: boolean;
  loading?: "lazy";
}) {
  const at = (tier: string) => src.replace("/thumb/", `/${tier}/`);
  return (
    <picture className="contents">
      {!mini && <source media="(max-width: 767px)" srcSet={at("small")} type="image/webp" />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={mini ? at("mini") : src} alt={alt} className={className} style={style} loading={loading} fetchPriority={priority ? "high" : undefined} />
    </picture>
  );
}
