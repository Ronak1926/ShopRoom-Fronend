import Link from "next/link";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import SectionHeader from "./ui/SectionHeader";
import { FAQS } from "./faqData";

/**
 * Every answer is in the page itself: each question is a native <details> that starts open, so the
 * answers are visible without a click, readable without JavaScript and by search engines, and
 * still collapsible. (They used to mount only when opened, so most were not in the page at all.)
 */
export default function FAQ() {
  return (
    <section id="faq" className="w-full bg-(--color-bg-page) py-24 px-6">
      <div className="max-w-[760px] mx-auto">
        <SectionHeader
          eyebrow="FAQ"
          title="Frequently asked questions"
          subtitle="Straight answers on cost, your data, and what happens when a plan ends."
          className="mb-12"
        />

        <ul className="flex flex-col gap-3">
          {FAQS.map(({ question, answer, more }) => (
            <li key={question}>
              <details open className="group rounded-2xl bg-(--color-bg-surface) border border-(--color-border-default) overflow-hidden">
                <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-left [&::-webkit-details-marker]:hidden">
                  <h3 className="text-[15px] font-semibold text-(--color-text-primary)">{question}</h3>
                  <span className="shrink-0 text-(--color-brand-primary) transition-transform duration-200 group-open:rotate-180">
                    <ExpandMoreRoundedIcon />
                  </span>
                </summary>
                <div className="px-6 pb-5">
                  <p className="text-[14px] text-(--color-text-secondary) leading-relaxed">{answer}</p>
                  {more && (
                    <Link href={more.href} className="mt-3 inline-block text-[13px] font-semibold text-(--color-text-link) hover:underline">
                      {more.label}
                    </Link>
                  )}
                </div>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
