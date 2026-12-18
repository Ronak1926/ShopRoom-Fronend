"use client";

import type { ReactNode } from "react";
import { useNearViewport } from "@/hooks/useNearViewport";

/**
 * Renders `fallback` (a skeleton) until the spot is about to scroll into view, then renders the children. The
 * children's code and any request they make are therefore left out of the page's first load for everything
 * below the fold. Give the fallback the same size as the children so nothing moves when they arrive.
 */
export default function WhenVisible({ fallback, children, margin }: { fallback: ReactNode; children: ReactNode; margin?: string }) {
  const { ref, near } = useNearViewport<HTMLDivElement>(margin);
  return (
    <div ref={ref} className="h-full">
      {near ? children : fallback}
    </div>
  );
}
