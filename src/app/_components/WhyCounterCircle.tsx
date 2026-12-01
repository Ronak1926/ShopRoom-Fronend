"use client";

import { m } from "framer-motion";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import { fadeUp, staggerContainer, VIEWPORT } from "./motion";
import type { StatItem } from "@/features/public/stats";

const CHECKLIST = [
  "Stronger relationships",
  "Repeat customers",
  "Better engagement",
  "Smart notifications",
] as const;

/**
 * `stats` are real counts from the database (see features/public/stats.ts) and may be empty, in
 * which case the numbers are left out entirely. Nothing on this page is a made-up figure.
 */
export default function WhyCounterCircle({ stats }: { stats: StatItem[] }) {
  return (
    <section className="w-full bg-(--color-bg-page) py-24 px-6">
      <m.div
        variants={staggerContainer(0.12)}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT}
        className="mx-auto flex max-w-[880px] flex-col items-center gap-6 text-center"
      >
        <m.h2
          variants={fadeUp}
          className="text-[clamp(28px,3.8vw,42px)] font-extrabold text-(--color-text-primary) leading-[1.12] tracking-tight text-balance"
        >
          Built for Shopkeepers.
          <br />
          Simple for Customers.
        </m.h2>
        <m.p
          variants={fadeUp}
          className="max-w-[560px] text-[16px] text-(--color-text-secondary) leading-relaxed text-pretty"
        >
          CounterCircle is more than a chat platform — it&apos;s a complete growth
          engine that keeps your customers coming back.
        </m.p>

        <m.ul
          variants={staggerContainer(0.1)}
          className="grid gap-x-10 gap-y-4 text-left sm:grid-cols-2"
        >
          {CHECKLIST.map((item) => (
            <m.li key={item} variants={fadeUp} className="flex items-center gap-3">
              <CheckCircleRoundedIcon sx={{ fontSize: 20, color: "var(--color-brand-primary)" }} />
              <span className="text-[15px] font-medium text-(--color-text-primary)">{item}</span>
            </m.li>
          ))}
        </m.ul>

        {stats.length > 0 && (
          <m.div
            variants={fadeUp}
            className="mt-6 w-full rounded-3xl border border-(--color-border-default) bg-(--color-bg-surface) p-8 shadow-(--shadow-sm)"
          >
            <dl className="flex flex-wrap items-start justify-center gap-x-16 gap-y-8">
              {stats.map(({ label, value }) => (
                <div key={label} className="flex flex-col-reverse items-center gap-1.5">
                  <dt className="text-[13px] text-(--color-text-secondary)">{label}</dt>
                  <dd className="m-0 text-[clamp(28px,3.4vw,38px)] leading-none font-extrabold text-(--color-brand-primary)">
                    {value.toLocaleString("en-IN")}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-[12px] text-(--color-text-hint)">Live numbers from CounterCircle, updated hourly.</p>
          </m.div>
        )}
      </m.div>
    </section>
  );
}
