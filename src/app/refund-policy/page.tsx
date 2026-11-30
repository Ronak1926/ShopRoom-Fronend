import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import LegalDocument from "@/components/public/LegalDocument";
import { REFUND_POLICY } from "./_content";

export const metadata: Metadata = pageMetadata({
  title: "Cancellation and Refund Policy",
  description: "How CounterCircle plans are paid for, what happens if you stop, and when payments are refunded.",
  path: "/refund-policy",
});

export default function RefundPolicyPage() {
  return <LegalDocument content={REFUND_POLICY} />;
}
