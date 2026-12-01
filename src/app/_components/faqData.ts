import { PLAN_END_POINTS, PLAN_OFFERS } from "@/features/billing/plans";

/** `more` is an optional "read more" link shown under the answer; the structured data uses only question and answer. */
export type QA = { question: string; answer: string; more?: { label: string; href: string } };

const PRICES = PLAN_OFFERS.map((p) => `${p.label} ₹${p.price}`).join(", ");
const CHEAPEST = PLAN_OFFERS[0];

/**
 * Shown in the landing FAQ and published as FAQPage structured data, so every line must stay true.
 * The cost, security and plan-end answers were checked against the API and the published Security
 * and Refund pages; change them together with the behaviour they describe.
 */
export const FAQS: QA[] = [
  {
    question: "What is CounterCircle?",
    answer:
      "CounterCircle lets a local shopkeeper open a room for their shop, invite customers with a link, chat with them, and send animated notifications about new arrivals, offers and restocks.",
  },
  {
    question: "How much does it cost?",
    answer: `Customers use CounterCircle free, always. Shopkeepers pay once for a plan: ${PRICES}. It is a one-time payment through Razorpay with no automatic renewal, so we never charge you again unless you choose to buy another plan.`,
    more: { label: "See the plans", href: "#pricing" },
  },
  {
    question: "Is there a free trial?",
    answer: `No. There is no free trial for shopkeepers, and customers never pay. The ${CHEAPEST.label} plan (₹${CHEAPEST.price}) is the cheapest way to try CounterCircle. Nothing renews, so you pay once and that is all. A payment is not refunded once its plan has started, apart from the cases in our refund policy, so start with the ${CHEAPEST.label} plan if you want to test it first.`,
    more: { label: "Read the refund policy", href: "/refund-policy" },
  },
  {
    question: "What happens when my plan ends?",
    answer: PLAN_END_POINTS.join(" "),
  },
  {
    question: "Is my data secure?",
    answer:
      "Passwords are stored only as salted hashes, chat messages are encrypted at rest, and everything travels over HTTPS. Payments run through Razorpay, so your card, UPI or bank details never reach us. You can turn on two-step sign-in, sign out of every device at once, download a copy of your data, or delete your account at any time.",
    more: { label: "Read how we protect your data", href: "/security" },
  },
  {
    question: "Do my customers need to download an app?",
    answer:
      "No. Customers join your room from a link in their browser. If they allow notifications, they receive your updates there too.",
  },
  {
    question: "How do customers receive updates?",
    answer:
      "As push notifications on their phone or computer, and in the notification bell inside CounterCircle, where they can watch a banner again whenever they like.",
  },
  {
    question: "Can I use CounterCircle for any type of business?",
    answer:
      "Yes. Fashion, groceries, electronics, books, beauty and more: it works for any shop that wants to stay in touch with the people who shop there.",
  },
];
