"use client";

import { m } from "framer-motion";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import { SPRING, VIEWPORT } from "./motion";
import SectionHeader from "./ui/SectionHeader";
import AnimatedButton from "./ui/AnimatedButton";
import { COMMON_PERKS, PLAN_END_POINTS, PLAN_OFFERS } from "@/features/billing/plans";

type Feature = { text: string; distinct: boolean };

type Plan = {
  name: string;
  price: string;
  period: string;
  tagline: string;
  features: Feature[];
  cta: string;
  href: string;
  popular?: boolean;
};

const CUSTOMER_PLAN: Plan = {
  name: "Customers",
  price: "₹0",
  period: "/forever",
  tagline: "Free for everyone who shops",
  features: ["Discover local shops", "Join as many rooms as you like", "Chat with shopkeepers", "Get notifications from the shops you join"].map((text) => ({ text, distinct: false })),
  cta: "Get Started",
  href: "/customer/signup",
};

// Built from the same catalog checkout uses, so the page can never advertise a price that is not charged.
const PLANS: Plan[] = [
  CUSTOMER_PLAN,
  ...PLAN_OFFERS.map((offer) => ({
    name: offer.label,
    price: `₹${offer.price}`,
    period: "one-time",
    tagline: offer.description,
    features: [
      ...offer.perks.map((text) => ({ text, distinct: true })),
      ...COMMON_PERKS.map((text) => ({ text, distinct: false })),
    ],
    cta: `Choose ${offer.label}`,
    href: "/shopkeeper/signup",
    popular: offer.recommended,
  })),
];

/** `instant` is for the pricing page itself, where this section is the first thing on screen: nothing starts hidden. */
export default function Pricing({ instant = false }: { instant?: boolean }) {
  return (
    <section id="pricing" className="w-full bg-(--color-bg-surface) py-24 px-6">
      <div className="max-w-[1240px] mx-auto">
        <SectionHeader
          title="Simple, transparent pricing"
          subtitle="Free for customers. Shopkeepers pay once for the length of plan they need."
          className="mb-14"
          instant={instant}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {PLANS.map((plan, i) => (
            <m.article
              key={plan.name}
              initial={instant ? false : { opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ ...SPRING, delay: i * 0.08 }}
              whileHover={{ y: -8 }}
              className={`relative flex flex-col p-7 rounded-3xl bg-(--color-bg-surface) transition-shadow duration-200 ${
                plan.popular
                  ? "border-2 border-(--color-brand-primary) shadow-(--shadow-lg) lg:-translate-y-4"
                  : "border border-(--color-border-default) shadow-(--shadow-xs) hover:shadow-(--shadow-md)"
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 h-6 px-3 flex items-center rounded-full bg-(--color-brand-primary) text-[11px] font-bold uppercase tracking-wide text-(--color-text-on-brand)">
                  Most Popular
                </span>
              )}

              <p className="text-[18px] font-bold text-(--color-text-primary)">
                {plan.name}
              </p>
              <p className="text-[13px] text-(--color-text-hint) mt-1">
                {plan.tagline}
              </p>

              <div className="flex items-end gap-1 mt-5 mb-7">
                <span className="text-[36px] font-extrabold text-(--color-brand-primary) leading-none">
                  {plan.price}
                </span>
                <span className="text-[13px] text-(--color-text-hint) mb-1">
                  {plan.period}
                </span>
              </div>

              <ul className="flex flex-col gap-3.5 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature.text} className="flex items-center gap-2.5">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-(--color-brand-primary-light) shrink-0">
                      <CheckRoundedIcon
                        sx={{ fontSize: 13, color: "var(--color-brand-primary)" }}
                      />
                    </span>
                    <span
                      className={`text-[14px] ${
                        feature.distinct
                          ? "font-semibold text-(--color-text-primary)"
                          : "text-(--color-text-secondary)"
                      }`}
                    >
                      {feature.text}
                    </span>
                  </li>
                ))}
              </ul>

              <AnimatedButton
                href={plan.href}
                variant={plan.popular ? "primary" : "outline"}
                className="mt-auto w-full"
              >
                {plan.cta}
              </AnimatedButton>
            </m.article>
          ))}
        </div>

        <p className="text-center text-[13px] text-(--color-text-hint) mt-10">
          One-time payment through Razorpay · No automatic renewal · Renew whenever you like
        </p>

        <div className="mx-auto mt-12 max-w-[860px] rounded-3xl border border-(--color-border-default) bg-(--color-bg-page) p-7 sm:p-8">
          <h3 className="text-[18px] font-bold text-(--color-text-primary)">What happens when your plan ends?</h3>
          <p className="mt-1 text-[14px] text-(--color-text-secondary)">Your customers stay in your room. Here is exactly what pauses and what doesn&apos;t.</p>
          <ul className="mt-5 flex flex-col gap-3.5">
            {PLAN_END_POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-(--color-brand-primary-light)">
                  <CheckRoundedIcon sx={{ fontSize: 13, color: "var(--color-brand-primary)" }} />
                </span>
                <span className="text-[14px] leading-relaxed text-(--color-text-secondary)">{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
