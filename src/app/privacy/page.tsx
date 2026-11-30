import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import LegalDocument from "@/components/public/LegalDocument";
import { PRIVACY } from "./_content";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: "What CounterCircle collects, why, who can see it, and how you stay in control of it.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return <LegalDocument content={PRIVACY} />;
}
