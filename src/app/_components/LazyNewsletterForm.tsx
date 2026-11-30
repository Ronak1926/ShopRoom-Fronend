"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

function NewsletterFormSkeleton() {
  return <div aria-hidden className="h-11 w-full animate-pulse rounded-full bg-(--color-bg-surface-hover)" />;
}

// The form brings its validation library and the API client with it. Nobody sees it until they scroll to the
// footer, so none of that is downloaded with the page: it is fetched when the footer is about to come into view.
const NewsletterForm = dynamic(() => import("./NewsletterForm"), { ssr: false, loading: () => <NewsletterFormSkeleton /> });

export default function LazyNewsletterForm() {
  const holder = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);

  useEffect(() => {
    const element = holder.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <div ref={holder}>{nearViewport ? <NewsletterForm /> : <NewsletterFormSkeleton />}</div>;
}
