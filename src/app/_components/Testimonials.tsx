import Image from "next/image";
import Avatar from "@/components/ui/Avatar";
import SectionHeader from "./ui/SectionHeader";
import { TESTIMONIALS, type Testimonial } from "./socialProof";

/** Real shopkeepers in their own words. Renders nothing until socialProof.ts has real entries. */
export default function Testimonials({ items = TESTIMONIALS }: { items?: Testimonial[] }) {
  if (items.length === 0) return null;

  return (
    <section id="shops" className="w-full bg-(--color-bg-page) py-24 px-6">
      <div className="mx-auto max-w-[1100px]">
        <SectionHeader
          eyebrow="Shops using CounterCircle"
          title="In shopkeepers' own words"
          subtitle="Real shops, real rooms."
          className="mb-14"
        />

        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map(({ id, quote, name, role, shop, city, screenshot }) => (
            <li key={id}>
              <figure className="m-0 flex h-full flex-col overflow-hidden rounded-3xl border border-(--color-border-default) bg-(--color-bg-surface) shadow-(--shadow-xs)">
                {screenshot && (
                  <Image
                    src={screenshot.src}
                    alt={screenshot.alt}
                    width={screenshot.width}
                    height={screenshot.height}
                    sizes="(max-width: 768px) 92vw, 340px"
                    className="h-auto w-full border-b border-(--color-border-default)"
                  />
                )}
                <blockquote className="m-0 flex-1 p-7 text-[15px] leading-relaxed text-(--color-text-primary)">
                  &ldquo;{quote}&rdquo;
                </blockquote>
                <figcaption className="flex items-center gap-3 border-t border-(--color-border-default) px-7 py-5">
                  <Avatar name={shop} size="md" />
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-bold text-(--color-text-primary)">
                      {name}
                      {role ? `, ${role}` : ""}
                    </span>
                    <span className="block truncate text-[12px] text-(--color-text-secondary)">
                      {shop} · {city}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
