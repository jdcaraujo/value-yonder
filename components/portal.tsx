"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";

const never = () => () => {};

/**
 * Renders children at the end of <body>. Full-screen dialogs need it: the frosted tiles
 * (backdrop-filter, dark mode) would otherwise trap `position: fixed` inside the tile.
 */
export function Portal({ children }: { children: ReactNode }) {
  const mounted = useSyncExternalStore(never, () => true, () => false);
  return mounted ? createPortal(children, document.body) : null;
}
