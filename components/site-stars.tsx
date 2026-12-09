"use client";

import { usePathname } from "next/navigation";
import { SpaceBackground } from "@/components/space-background";

/**
 * The starry sky with shooting stars behind every page in dark mode (it
 * draws nothing in light mode). /lab/starfield renders its own copy.
 */
export function SiteStars() {
  const pathname = usePathname() || "/";
  if (pathname.startsWith("/lab/starfield")) return null;
  return <SpaceBackground />;
}
