"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useNearViewport } from "@/hooks/useNearViewport";
import PreviewBoundary, { PreviewUnavailable } from "@/components/notifications/PreviewBoundary";
import { EDITOR_CONTEXT } from "@/features/notifications/resolver";
import type {
  ElementAction,
  NotificationDesign,
  RenderContext,
} from "@/features/notifications/types";

// The renderer brings the animation library and the preset catalogue (about 80 KB compressed). Lists draw many
// previews and most are below the fold, so none of that is part of the page's first load: each preview fetches
// the renderer, and measures itself, only once it is about to be seen.
const loadRenderer = () => import("@/components/notifications/NotificationRenderer");
const NotificationRenderer = dynamic(loadRenderer, {
  ssr: false,
  // While the renderer downloads the card shows the same shimmer as before it is measured, never an empty box.
  loading: () => <span aria-hidden className="absolute inset-0 animate-pulse bg-(--color-bg-surface-hover)" />,
});

// A page that shows previews will need the renderer a moment after its data arrives, so it is fetched as soon as the
// browser is idle after this page's own code has run, in parallel with the data, instead of only once the first
// preview is on screen (data, then render, then this code, then the photos would be four steps in a row).
if (typeof window !== "undefined") {
  const whenIdle = window.requestIdleCallback ?? ((callback: () => void) => window.setTimeout(callback, 1));
  whenIdle(() => void loadRenderer());
}

/** How far outside the screen a preview starts loading, so it is ready before it scrolls into view. */
const LOAD_MARGIN = "300px";

/**
 * Live card preview of a design, rendered through the same renderer the Studio
 * canvas uses — never a stored screenshot, so a card can never drift from what
 * the template actually opens as.
 *
 * The card holds the banner's own 2:1 ratio because that IS the notification:
 * Android draws the app row, title and body itself, and only this image is
 * ours. Showing it at any other shape would be showing something that does not
 * exist.
 */
export default function DesignPreview({
  design,
  context = EDITOR_CONTEXT,
  isPlaying,
  onAction,
  onDrawn,
}: {
  design: NotificationDesign;
  context?: RenderContext;
  /** Off by default: a grid of cards animating at once is noisy, not useful. */
  isPlaying?: boolean;
  /** Makes elements with an onClick action tappable (the customer-facing overlay). */
  onAction?: (action: ElementAction) => void;
  /** Called once the banner itself is on screen, so a caller can start timing from then, not from the request. */
  onDrawn?: () => void;
}) {
  const { ref, near: nearScreen } = useNearViewport<HTMLDivElement>(LOAD_MARGIN);
  const [width, setWidth] = useState(0);

  // Cards reflow with the grid, so measure rather than assume a width.
  useEffect(() => {
    const el = ref.current;
    if (!el || !nearScreen) return;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) setWidth(e.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, nearScreen]);

  const scale = useMemo(
    () => (width && design.canvas?.width ? width / design.canvas.width : 0),
    [width, design.canvas?.width],
  );

  return (
    <div ref={ref} className={`relative block w-full overflow-hidden aspect-2/1 ${scale > 0 ? "" : "animate-pulse bg-(--color-bg-surface-hover)"}`}>
      {!design.canvas && <PreviewUnavailable />}
      {scale > 0 && (
        <PreviewBoundary resetKey={design}>
          <NotificationRenderer
            design={design}
            context={context}
            scale={scale}
            isPlaying={isPlaying}
            onAction={onAction}
            onDrawn={onDrawn}
          />
        </PreviewBoundary>
      )}
    </div>
  );
}
