"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Turns true once the element behind `ref` is within `margin` of the screen, and stays true. Used to hold back
 * work (a chart's code, a design preview, a table's request) until the person is about to see it. Browsers
 * without IntersectionObserver get true at once, so nothing is ever left waiting.
 */
export function useNearViewport<T extends Element>(margin = "300px") {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      const timer = setTimeout(() => setNear(true), 0);
      return () => clearTimeout(timer);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: margin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [margin]);

  return { ref, near };
}
